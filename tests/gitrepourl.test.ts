import { test } from "node:test";
import assert from "node:assert/strict";
import { githubHost } from "../src/project/git/github.ts";
import { parseRepo, type GitHost } from "../src/project/git/githost.ts";
import { loadRepo } from "../src/project/git/gitsync.ts";
import { FakeRepo } from "./helpers/fakerepo.ts";

test("parseRepo: tree нэртэй repo болон README табын холбоосыг задална", () => {
  assert.deepEqual(
    parseRepo("github", "https://github.com/team/tree/tree/main/paper"),
    {
      provider: "github",
      host: "https://github.com",
      project: "team/tree",
      branch: "main",
      dir: "paper",
    },
  );
  assert.deepEqual(
    parseRepo(
      "github",
      "https://github.com/team/paper?tab=readme-ov-file#readme",
    ),
    {
      provider: "github",
      host: "https://github.com",
      project: "team/paper",
      branch: null,
      dir: "",
    },
  );
});

test("loadRepo: налуу зураастай branch-ийг URL-ын хэсгүүдээс олно", async () => {
  const repo = await FakeRepo.create({ "paper/main.tex": "x" });
  repo.branches.set("topic/layout", repo.branches.get("main")!);
  const host = githubHost(repo);
  const api: GitHost = {
    ...host,
    head: (branch) =>
      repo.branches.has(branch)
        ? host.head(branch)
        : Promise.reject(new Error("404")),
  };
  const spec = parseRepo(
    "gitlab",
    "https://gitlab.com/g/p/-/tree/topic/layout/paper",
  );
  assert.equal(spec.branch, "topic");
  const loaded = await loadRepo(api, spec);
  assert.equal(loaded.remote.branch, "topic/layout");
  assert.equal(loaded.remote.dir, "paper");
  assert.deepEqual(
    loaded.files.map(([path]) => path),
    ["main.tex"],
  );
});
