import test from "node:test";
import assert from "node:assert/strict";
import { strFromU8, unzipSync } from "fflate";

import { zipOf } from "../src/project/projectsave.ts";
import { newState } from "../src/project/projectstate.ts";
import { createProjectStore } from "../src/project/projectstore.ts";
import { FakeDir } from "./helpers/fake-fs.ts";

(globalThis as { window?: unknown }).window ??= globalThis;

const encode = (text: string): Uint8Array => new TextEncoder().encode(text);

test("ZIP хүсэлтийн дараах засвар архивт орохгүй", async () => {
  const s = newState(
    1,
    "memory",
    "p",
    null,
    [["a.tex", encode("approved")]],
    [],
  );
  const pending = zipOf(s);
  s.texts.set("a.tex", "next revision");
  const files = unzipSync(new Uint8Array(await (await pending).arrayBuffer()));
  assert.equal(strFromU8(files["a.tex"]!), "approved");
});

test("PDF build хүсэлтийн үеийн бичвэрээр хийгдэнэ", async () => {
  const store = createProjectStore();
  const root = new FakeDir("p");
  root.put(
    "main.tex",
    "\\documentclass{article}\n\\begin{document}\nCaptured\n\\end{document}\n",
  );
  await store.openDirHandle(root.asHandle());
  assert.ok(store.hasProject());
  const build = store.projectBuild();
  const digest = store.projectDigest();
  store.setProjectText("main.tex", "Later revision");
  const built = await build();
  assert.match(built.mainText, /Captured/);
  assert.notEqual(await digest(), await store.projectDigest()());
});

test("ZIP-ээр нээж дахин архивлахад тохиргооны далд файлыг хадгална", async () => {
  const { zipSync } = await import("fflate");
  const store = createProjectStore();
  const zip = zipSync({
    "p/main.tex": encode(
      "\\documentclass{article}\n\\begin{document}\nx\n\\end{document}\n",
    ),
    "p/.latexmkrc": encode("$pdf_mode = 1;"),
    "p/.editorconfig": encode("root = true"),
    "p/.DS_Store": encode("x"),
  });
  await store.openZip(new File([zip as Uint8Array<ArrayBuffer>], "p.zip"));
  const files = unzipSync(
    new Uint8Array(await (await store.projectZip()).arrayBuffer()),
  );
  assert.deepEqual(Object.keys(files).sort(), [
    ".editorconfig",
    ".latexmkrc",
    "main.tex",
  ]);
});
