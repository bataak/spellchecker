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
  assert.deepEqual([...prefs.hiddenTools()], ["font", "theme", "paste"]);
  prefs.setToolHidden("print", true);
  prefs.setToolHidden("paste", false);
  prefs.setToolHidden("print", false);
  assert.deepEqual([...prefs.hiddenTools()], ["font", "theme"]);
  assert.equal(prefs.toolbarMode(), "custom");
  assert.equal(changes, 4);
  off();
});

test("prefs: эвдэрсэн утгыг анхдагчаар орлуулна", () => {
  resetStorage();
  rawSet("mn-spell:prefs", '{"flags":{"clean":"no"},"hidden":[1,"copy"]}');
  assert.equal(prefs.prefOn("clean"), true);
  assert.deepEqual([...prefs.hiddenTools()], ["copy"]);
});

test("prefs: доод цэсийн горим хураангуй, дэлгэрэнгүй, бусад", () => {
  resetStorage();
  assert.equal(prefs.toolbarMode(), "compact");
  prefs.setToolbarMode("full");
  assert.deepEqual([...prefs.hiddenTools()], []);
  prefs.setToolbarMode("custom");
  assert.deepEqual([...prefs.hiddenTools()], []);
  prefs.setToolHidden("print", true);
  prefs.setToolbarMode("compact");
  assert.deepEqual([...prefs.hiddenTools()], ["font", "theme", "paste"]);
  prefs.setToolbarMode("custom");
  assert.deepEqual([...prefs.hiddenTools()], ["font", "theme", "paste"]);
  prefs.setPref("clean", false);
  assert.equal(prefs.toolbarMode(), "custom");
});
