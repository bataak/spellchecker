import { rawGet, rawSet, resetStorage } from "./helpers/mock-storage.ts";
import test from "node:test";
import assert from "node:assert/strict";

const click = await import("../src/spellui/suggestclick.ts");

const KEY = "mn-spell:suggest-click";

test("storage from a different application preserves first-use spelling hints", () => {
  resetStorage();
  rawSet("another-editor:recent", "welcome");
  rawSet("theme", "dark");
  click.settleSuggestClick();
  assert.equal(click.takeClickHint(), true);
  assert.equal(click.takeClickAsk(), false);
});

test("suggestClick: шинэ хэрэглэгчид баруун товч, гурван удаа сануулна", () => {
  resetStorage();
  click.settleSuggestClick();
  assert.equal(click.leftClickOpens(), false);
  assert.equal(click.takeClickAsk(), false);
  assert.deepEqual(
    [1, 2, 3, 4].map(() => click.takeClickHint()),
    [true, true, true, false],
  );
});

test("suggestClick: хуучин хэрэглэгчээс гурван удаа асууна", () => {
  resetStorage();
  rawSet("mn-spell:theme", "dark");
  click.settleSuggestClick();
  assert.equal(click.leftClickOpens(), false);
  assert.equal(click.takeClickHint(), false);
  assert.deepEqual(
    [1, 2, 3, 4].map(() => click.takeClickAsk()),
    [true, true, true, false],
  );
});

test("suggestClick: сонголт хийвэл асуулт, сануулга зогсоно", () => {
  resetStorage();
  rawSet("mn-spell:theme", "dark");
  click.settleSuggestClick();
  click.chooseClickMode("left");
  assert.equal(click.leftClickOpens(), true);
  assert.equal(click.takeClickAsk(), false);
  click.settleSuggestClick();
  assert.equal(click.leftClickOpens(), true);
});

test("suggestClick: баруун товч ашигласны дараа сануулахгүй", () => {
  resetStorage();
  click.settleSuggestClick();
  click.rightClickUsed();
  assert.equal(click.takeClickHint(), false);
  assert.equal(rawGet(KEY), '{"ask":0,"hint":0}');
});

test("suggestClick: эвдэрсэн утгыг дахин тооцно", () => {
  resetStorage();
  rawSet(KEY, "{bad");
  click.settleSuggestClick();
  assert.equal(click.leftClickOpens(), false);
  assert.equal(click.takeClickAsk(), true);
});

test("suggestClick: хуучин хадгалсан горимыг тохиргоо уруу шилжүүлнэ", () => {
  resetStorage();
  rawSet(KEY, '{"mode":"left","ask":2,"hint":0}');
  click.settleSuggestClick();
  assert.equal(click.leftClickOpens(), true);
  assert.equal(rawGet(KEY), '{"ask":2,"hint":0}');
  assert.match(rawGet("mn-spell:prefs") ?? "", /"leftClick":true/);
});
