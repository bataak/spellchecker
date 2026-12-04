import assert from "node:assert/strict";
import test from "node:test";
import * as Y from "yjs";
import { minimalDiff } from "../src/core/textdiff.ts";

test("shared edits preserve complete Unicode characters at both patch boundaries", () => {
  for (const [before, after] of [
    ["A😀Z", "A😁Z"],
    ["A😀Z", "A🨀Z"],
    ["A😀😁Z", "A😁😀Z"],
  ] as const) {
    const doc = new Y.Doc();
    const text = doc.getText("body");
    text.insert(0, before);
    const patch = minimalDiff(before, after)!;
    text.delete(patch.from, patch.to - patch.from);
    text.insert(patch.from, patch.insert);
    const peer = new Y.Doc();
    Y.applyUpdate(peer, Y.encodeStateAsUpdate(doc));
    assert.equal(peer.getText("body").toString(), after);
    doc.destroy();
    peer.destroy();
  }
});
