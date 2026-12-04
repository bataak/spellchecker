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

test("concurrent project saves merge independent file edits", async () => {
  const state = () => newState(1, "memory", "synthetic", null, [], []);
  const a = state();
  const b = state();
  b.uid = a.uid;
  const first = createPersist(() => a);
  const second = createPersist(() => b);
  await first.save(true);
  a.texts.set("a.tex", "first");
  b.texts.set("b.tex", "second");
  markDirty(a, "a.tex");
  markDirty(b, "b.tex");
  await Promise.all([first.save(), second.save()]);
  assert.deepEqual(
    { ...(await storedEdits()) },
    { "a.tex": "first", "b.tex": "second" },
  );
});

test("read-only folder additions stay pending through project restoration", async () => {
  const { applyEdits, putFile } = await import("../src/project/projectedit.ts");
  const { metaOf, savedFilesOf } =
    await import("../src/project/projectstate.ts");
  const initial = newState(1, "folder", "sample", null, [], []);
  putFile(initial, "figure.png", new Uint8Array([7, 8]));
  const reopened = newState(
    2,
    "folder",
    "sample",
    null,
    Object.entries(savedFilesOf(initial)),
    [],
  );
  applyEdits(reopened, metaOf(initial), {});
  assert.deepEqual(reopened.binaries.get("figure.png"), new Uint8Array([7, 8]));
  assert.deepEqual([...reopened.fresh], ["figure.png"]);
  assert.ok(reopened.unsynced);
});
