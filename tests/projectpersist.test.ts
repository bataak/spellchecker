import "fake-indexeddb/auto";
import test from "node:test";
import assert from "node:assert/strict";

import { createPersist, storedEdits } from "../src/project/projectpersist.ts";
import { markDirty, newState } from "../src/project/projectstate.ts";

test("бичилт бүтэлгүйтсэн засварыг дараагийн хадгалалтаар дахин бичнэ", async () => {
  const bytes = new TextEncoder().encode("zero");
  const state = newState(1, "memory", "p", null, [["a.tex", bytes]], []);
  const persist = createPersist(() => state);
  const edit = (text: string): void => {
    state.texts.set("a.tex", text);
    markDirty(state, "a.tex");
  };

  edit("one");
  await persist.save();
  assert.deepEqual({ ...(await storedEdits()) }, { "a.tex": "one" });

  const put = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = () => {
    throw new Error("quota");
  };
  edit("two");
  try {
    await persist.save();
  } finally {
    IDBObjectStore.prototype.put = put;
  }
  assert.deepEqual({ ...(await storedEdits()) }, { "a.tex": "one" });
  assert.deepEqual({ ...state.persisted }, { "a.tex": "one" });

  await persist.save();
  assert.deepEqual({ ...(await storedEdits()) }, { "a.tex": "two" });
  assert.deepEqual({ ...state.persisted }, { "a.tex": "two" });
});

test("хоёр таб зэрэг хадгалахад бие биеийн засварыг дарж бичихгүй", async () => {
  const bytes = new TextEncoder().encode("zero");
  const files: [string, Uint8Array][] = [
    ["a.tex", bytes],
    ["b.tex", bytes],
  ];
  const first = newState(1, "memory", "p", null, files, []);
  const second = newState(2, "memory", "p", null, files, []);
  second.uid = first.uid;
  await createPersist(() => first).save();
  first.texts.set("a.tex", "A");
  markDirty(first, "a.tex");
  second.texts.set("b.tex", "B");
  markDirty(second, "b.tex");
  await Promise.all([
    createPersist(() => first).save(),
    createPersist(() => second).save(),
  ]);
  assert.deepEqual(
    { ...(await storedEdits()) },
    { "a.tex": "A", "b.tex": "B" },
  );
});

test("дахин ачаалахад нэмсэн файлын хадгалаагүй төлөв хэвээр үлдэнэ", async () => {
  const { applyEdits } = await import("../src/project/projectedit.ts");
  const { metaOf } = await import("../src/project/projectstate.ts");
  const png = new Uint8Array([137, 80]);
  const files: [string, Uint8Array][] = [
    ["main.tex", new TextEncoder().encode("x")],
    ["figure.png", png],
  ];
  const before = newState(1, "folder", "p", null, files, []);
  before.fresh.add("figure.png");
  before.unsynced = true;
  const after = newState(2, "folder", "p", null, files, []);
  applyEdits(after, metaOf(before), {});
  assert.deepEqual([...after.fresh], ["figure.png"]);
  assert.equal(after.unsynced, true);
});
