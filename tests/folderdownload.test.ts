import "./helpers/mock-storage.ts";
import test from "node:test";
import assert from "node:assert/strict";

import { installDom } from "./helpers/dom.ts";

const dom = installDom("");
const { downloadChanged } = await import("../src/project/projectsave.ts");
const { moveEntries } = await import("../src/project/projectedit.ts");
const { markDirty, newState } = await import("../src/project/projectstate.ts");

test.after(() => dom.close());

const encode = (text: string): Uint8Array => new TextEncoder().encode(text);

function capture(): { names: string[]; restore: () => void } {
  const names: string[] = [];
  const proto = dom.window.HTMLAnchorElement.prototype;
  const original = proto.click;
  proto.click = function (this: HTMLAnchorElement) {
    names.push(this.download);
  };
  return { names, restore: () => (proto.click = original) };
}

test("read-only хавтсанд нэр солиход хадгалах шаардлагатай гэж тооцно", async () => {
  const s = newState(1, "folder", "p", null, [["old.txt", encode("a")]], []);
  moveEntries(s, "old.txt", "new.txt");
  assert.deepEqual([...s.fresh], ["new.txt"]);
  const { names, restore } = capture();
  try {
    assert.equal(await downloadChanged(s), true);
  } finally {
    restore();
  }
  assert.deepEqual(names, ["new.txt"]);
});

test("ижил нэртэй хоёр файлыг хавтасны замаар ялгаж татна", async () => {
  const s = newState(
    1,
    "folder",
    "p",
    null,
    [
      ["north/intro.tex", encode("n")],
      ["south/intro.tex", encode("s")],
    ],
    [],
  );
  for (const path of ["north/intro.tex", "south/intro.tex"]) {
    s.texts.set(path, "засвар");
    markDirty(s, path);
  }
  const { names, restore } = capture();
  try {
    await downloadChanged(s);
  } finally {
    restore();
  }
  assert.deepEqual(names.sort(), ["north_intro.tex", "south_intro.tex"]);
});
