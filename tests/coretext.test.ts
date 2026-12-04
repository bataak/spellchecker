import { strict as assert } from "node:assert";
import { test } from "node:test";

import {
  charCount,
  escapedAt,
  lineAt,
  lineEndAt,
  lineStartAt,
} from "../src/core/text.ts";

test("escapedAt: сондгой тооны \\ өмнө байвал escape гэж үзнэ", () => {
  assert.equal(escapedAt("\\$", 1), true);
  assert.equal(escapedAt("\\\\$", 2), false);
  assert.equal(escapedAt("$", 0), false);
  assert.equal(escapedAt("$", -2), false);
});

test("lineAt: байрлалын мөрийг хил хязгаартай нь буцаана", () => {
  const text = "нэг\nхоёр\nгурав";
  assert.equal(lineStartAt(text, 6), 4);
  assert.equal(lineEndAt(text, 6), 8);
  assert.equal(lineAt(text, 6), "хоёр");
  assert.equal(lineAt(text, text.length), "гурав");
  assert.equal(lineAt(text, text.length + 1), "");
});

test("charCount: эможи, нийлмэл эможиг нэг тэмдэгт гэж тоолно (#348)", () => {
  assert.equal(charCount("😀👍"), 2);
  assert.equal(charCount("👨‍👩‍👧"), 1);
  assert.equal(charCount("🇲🇳"), 1);
  assert.equal(charCount("ном дэвтэр"), 10);
  assert.equal(charCount(""), 0);
});

test("the first empty line starts at offset zero", () => {
  assert.equal(lineStartAt("\nBody", 0), 0);
});
