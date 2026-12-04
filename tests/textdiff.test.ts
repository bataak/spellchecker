import { strict as assert } from "node:assert";
import { test } from "node:test";

import { minimalDiff } from "../src/core/textdiff.ts";

const apply = (before: string, after: string): string => {
  const patch = minimalDiff(before, after)!;
  return before.slice(0, patch.from) + patch.insert + before.slice(patch.to);
};

const whole = (text: string): boolean =>
  !/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(
    text,
  );

test("minimalDiff: ижил бичвэрт null буцаана", () => {
  assert.equal(minimalDiff("абв", "абв"), null);
});

test("minimalDiff: emoji-ийн surrogate хосыг таслахгүй", () => {
  for (const [before, after] of [
    ["a😀b", "a😃b"],
    ["😀", "😃"],
    ["x😀", "x😃"],
    ["😀y", "😃y"],
    ["a😀b", "ab"],
    ["ab", "a😀b"],
  ] as const) {
    const patch = minimalDiff(before, after)!;
    assert.ok(whole(patch.insert), before + " → " + after);
    assert.ok(
      whole(before.slice(patch.from, patch.to)),
      before + " → " + after,
    );
    assert.equal(apply(before, after), after);
  }
});
