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

test("commitChanges: устгасан файлын нэрээр өөр файлыг нэрлэхэд шинэ агуулгыг илгээнэ", async () => {
  const { dropEntries, moveEntries } =
    await import("../src/project/projectedit.ts");
  const repo = await FakeRepo.create({
    "main.tex": MAIN,
    "paper.md": "old paper",
    "draft.md": "finished draft",
  });
  const { s, remote } = await open(repo);
  dropEntries(s, "paper.md");
  moveEntries(s, "draft.md", "paper.md");
  const done = await commitChanges(
    githubHost(repo),
    workingCopy(s),
    remote,
    "м",
  );
  assert.ok(done?.committed);
  assert.equal(repo.text("paper.md"), "finished draft");
  assert.equal(repo.text("draft.md"), undefined);
});

test("commitChanges: алсаас устгасан файлын оронд үүсгэсэн хавтсыг хадгална", async () => {
  const { dropEntries, putFile } =
    await import("../src/project/projectedit.ts");
  const repo = await FakeRepo.create({ "main.tex": MAIN, notes: "хуучин" });
  const { s, remote } = await open(repo);
  dropEntries(s, "notes");
  putFile(s, "notes/intro.md", new TextEncoder().encode("шинэ"));
  await repo.push({ notes: null });
  const done = await commitChanges(
    githubHost(repo),
    workingCopy(s),
    remote,
    "м",
  );
  assert.ok(done);
  assert.equal(s.texts.get("notes/intro.md"), "шинэ");
  assert.equal(repo.text("notes/intro.md"), "шинэ");
});

test("commitChanges: шинэ файлын алсын хувилбарыг сонгоход дахин commit хийхгүй", async () => {
  const { putFile } = await import("../src/project/projectedit.ts");
  const repo = await FakeRepo.create({ "main.tex": MAIN });
  const { s, remote } = await open(repo);
  putFile(s, "summary.md", new TextEncoder().encode("миний"));
  s.added.add("summary.md");
  await repo.push({ "summary.md": "бусдын" });
  const done = await commitChanges(
    githubHost(repo),
    workingCopy(s),
    remote,
    "м",
    () => Promise.resolve(new Map([["summary.md", "theirs" as const]])),
  );
  assert.equal(done?.committed, false);
  assert.equal(s.texts.get("summary.md"), "бусдын");
  assert.equal(s.added.has("summary.md"), false);
});
