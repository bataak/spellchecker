import { resetStorage, rawSet } from "./helpers/mock-storage.ts";
import test from "node:test";
import assert from "node:assert/strict";

const prefs = await import("../src/core/prefs.ts");

test("prefs: анхдагчаар бүгд идэвхтэй, сольж хадгалаад мэдэгдэнэ", () => {
  resetStorage();
  let changes = 0;
  const off = prefs.onPrefsChange(() => changes++);
  assert.equal(prefs.prefOn("comments"), true);
  prefs.setPref("comments", false);
  assert.equal(prefs.prefOn("comments"), false);
  assert.equal(prefs.prefOn("decode"), true);
  prefs.setToolHidden("print", true);
  prefs.setToolHidden("save", true);
  prefs.setToolHidden("print", false);
  assert.deepEqual([...prefs.hiddenTools()], ["save"]);
  assert.equal(changes, 4);
  off();
});

test("prefs: эвдэрсэн утгыг анхдагчаар орлуулна", () => {
  resetStorage();
  rawSet("mn-spell:prefs", '{"flags":{"clean":"no"},"hidden":[1,"copy"]}');
  assert.equal(prefs.prefOn("clean"), true);
  assert.deepEqual([...prefs.hiddenTools()], ["copy"]);
});
