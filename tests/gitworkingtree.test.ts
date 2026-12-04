import { test } from "node:test";
import assert from "node:assert/strict";
import { githubHost } from "../src/project/git/github.ts";
import { parseRepo } from "../src/project/git/githost.ts";
import {
  commitChanges,
  loadRepo,
  type MergeItem,
} from "../src/project/git/gitsync.ts";
import {
  dropEntries,
  moveEntries,
  putFile,
} from "../src/project/projectedit.ts";
import { newState } from "../src/project/projectstate.ts";
import { workingCopy } from "../src/project/workingcopy.ts";
import { FakeRepo } from "./helpers/fakerepo.ts";

const encode = (text: string): Uint8Array => new TextEncoder().encode(text);
const MAIN = "Paper";

async function open(repo: FakeRepo) {
  const { files, dirs, name, remote } = await loadRepo(
    githubHost(repo),
    parseRepo("github", "team/paper"),
  );
  const s = newState(1, "git", name, null, files, dirs);
  s.remote = remote;
  return { s, remote };
}

test("a remote deletion of a file keeps new local children at its former path", async () => {
  const repo = await FakeRepo.create({ "main.tex": MAIN, notes: "old notes" });
  const { s, remote } = await open(repo);
  dropEntries(s, "notes");
  putFile(s, "notes/intro.md", encode("new notes"));
  await repo.push({ notes: null });

  const result = await commitChanges(
    githubHost(repo),
    workingCopy(s),
    remote,
    "Organize notes",
  );
  assert.equal(s.texts.get("notes/intro.md"), "new notes");
  assert.equal(repo.text("notes/intro.md"), "new notes");
  assert.ok(result?.committed);
});

test("GitHub tree URLs can select a folder in a repository named tree", async () => {
  const repo = await FakeRepo.create({ "paper/main.tex": MAIN });
  const spec = parseRepo(
    "github",
    "https://github.com/team/tree/tree/main/paper",
  );
  assert.equal(spec.project, "team/tree");
  const loaded = await loadRepo(githubHost(repo), spec);
  assert.deepEqual(
    loaded.files.map(([name]) => name),
    ["main.tex"],
  );
});

test("a folder ending in .git keeps its name when opening a tree URL", async () => {
  const repo = await FakeRepo.create({
    "notes.git/main.tex": "intended folder",
    "notes/main.tex": "other folder",
  });
  const spec = parseRepo(
    "github",
    "https://github.com/team/paper/tree/main/notes.git",
  );
  const loaded = await loadRepo(githubHost(repo), spec);
  const s = newState(1, "git", loaded.name, null, loaded.files, loaded.dirs);
  s.texts.set("main.tex", "revised");
  await commitChanges(
    githubHost(repo),
    workingCopy(s),
    loaded.remote,
    "Revise notes",
  );
  assert.deepEqual(
    [repo.text("notes.git/main.tex"), repo.text("notes/main.tex")],
    ["revised", "other folder"],
  );
});

test("a repository root URL with GitHub's README tab and fragment opens the default branch", async () => {
  const repo = await FakeRepo.create({ "main.tex": MAIN });
  const spec = parseRepo(
    "github",
    "https://github.com/team/paper?tab=readme-ov-file#readme",
  );
  assert.equal(spec.project, "team/paper");
  const loaded = await loadRepo(githubHost(repo), spec);
  assert.deepEqual(
    loaded.files.map(([name]) => name),
    ["main.tex"],
  );
});

test("committing a rename onto a deleted tracked path publishes the source text", async () => {
  const repo = await FakeRepo.create({
    "draft.md": "finished draft",
    "paper.md": "old paper",
  });
  const { s, remote } = await open(repo);
  dropEntries(s, "paper.md");
  moveEntries(s, "draft.md", "paper.md");
  const result = await commitChanges(
    githubHost(repo),
    workingCopy(s),
    remote,
    "Publish draft",
  );
  assert.ok(result?.committed);
  assert.equal(repo.text("paper.md"), "finished draft");
  assert.equal(repo.text("draft.md"), undefined);
});

test("a remote edit at the destination of a local rename asks whose file to keep", async () => {
  const repo = await FakeRepo.create({
    "draft.md": "finished draft",
    "paper.md": "old paper",
  });
  const { s, remote } = await open(repo);
  dropEntries(s, "paper.md");
  moveEntries(s, "draft.md", "paper.md");
  await repo.push({ "paper.md": "remote revision" });
  const requested: MergeItem[] = [];
  await commitChanges(
    githubHost(repo),
    workingCopy(s),
    remote,
    "Publish draft",
    async (items) => {
      requested.push(...items);
      return new Map([["paper.md", "ours" as const]]);
    },
  );
  assert.deepEqual(requested, [
    { path: "paper.md", kind: "file", ours: "changed", theirs: "changed" },
  ]);
  assert.equal(repo.text("paper.md"), "finished draft");
});

test("accepting a remotely added file clears its local added status without another commit", async () => {
  const repo = await FakeRepo.create({ "main.tex": MAIN });
  const { s, remote } = await open(repo);
  putFile(s, "summary.md", encode("local version"));
  await repo.push({ "summary.md": "remote version" });
  const head = await repo.head("main");
  const outcome = await commitChanges(
    githubHost(repo),
    workingCopy(s),
    remote,
    "Sync summary",
    async () => new Map([["summary.md", "theirs" as const]]),
  );
  assert.equal(s.texts.get("summary.md"), "remote version");
  assert.equal(outcome?.committed, false);
  assert.equal(await repo.head("main"), head);
  assert.ok(!s.added.has("summary.md"));
});

test("renaming a tracked file away and back does not create a commit", async () => {
  const repo = await FakeRepo.create({ "draft.md": "draft" });
  const { s, remote } = await open(repo);
  moveEntries(s, "draft.md", "temporary.md");
  moveEntries(s, "temporary.md", "draft.md");
  const head = await repo.head("main");
  assert.equal(
    await commitChanges(githubHost(repo), workingCopy(s), remote, "Rename"),
    null,
  );
  assert.equal(await repo.head("main"), head);
  assert.equal(s.dirty.size, 0);
  assert.equal(s.unsynced, false);
});
