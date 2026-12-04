import { test } from "node:test";
import assert from "node:assert/strict";
import { githubHost } from "../src/project/git/github.ts";
import { commitChanges, loadRepo } from "../src/project/git/gitsync.ts";
import { FakeRepo } from "./helpers/fakerepo.ts";
import { newState } from "../src/project/projectstate.ts";
import { workingCopy } from "../src/project/workingcopy.ts";

const MAIN =
  "\\documentclass{article}\n\\begin{document}\nСайн\n\\end{document}\n";

const open = async (repo: FakeRepo) => {
  const loaded = await loadRepo(githubHost(repo), {
    provider: "github",
    host: "https://github.com",
    project: "o/r",
    branch: null,
    dir: "",
  });
  const s = newState(1, "git", loaded.name, null, loaded.files, loaded.dirs);
  return { s, remote: loaded.remote };
};

test("commitChanges: алсаас устгасан файлд шийдвэрлэх үеэр бичсэн засварыг хадгална", async () => {
  const repo = await FakeRepo.create({
    "main.tex": MAIN,
    "a.tex": "А",
    "b.tex": "Б",
  });
  const { s, remote } = await open(repo);
  await repo.push({ "a.tex": "А бусдын", "b.tex": null });
  s.texts.set("a.tex", "А миний");
  const done = await commitChanges(
    githubHost(repo),
    workingCopy(s),
    remote,
    "м",
    (items) => {
      assert.deepEqual(
        items.map((item) => item.path),
        ["a.tex"],
      );
      s.texts.set("b.tex", "Б шинэ");
      return Promise.resolve(new Map([["a.tex", "theirs" as const]]));
    },
  );
  assert.ok(done);
  assert.equal(s.texts.get("b.tex"), "Б шинэ");
  assert.equal(repo.text("b.tex"), "Б шинэ");
});
