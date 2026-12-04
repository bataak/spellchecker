import "./helpers/mock-storage.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { KEYS, writeJson } from "../src/core/store.ts";
import type { RoomEntry } from "../src/collab/collabrooms.ts";
import { readRooms, saveRooms } from "../src/collab/roomstorage.ts";

const entry = (slot: string): RoomEntry => ({
  slot,
  room: "room-" + slot,
  key: "abc",
  access: { kind: "o", token: "a".repeat(22) },
});

test("independent room updates from stale tabs retain the other slot and migrate legacy records", () => {
  const legacy = entry("first");
  writeJson(KEYS.collabRooms, [legacy]);
  const firstTab = readRooms();
  const secondTab = readRooms();
  assert.deepEqual(firstTab, [legacy]);
  saveRooms(firstTab, [...firstTab, entry("second")]);
  saveRooms(secondTab, [...secondTab, entry("third")]);
  assert.deepEqual(
    readRooms()
      .map((r) => r.slot)
      .sort(),
    ["first", "second", "third"],
  );
  saveRooms(firstTab, []);
  assert.deepEqual(
    readRooms()
      .map((r) => r.slot)
      .sort(),
    ["second", "third"],
  );
});

test("a delayed room grant cannot restore a removed registration or replace its successor", () => {
  const original = entry("grant");
  saveRooms([], [original]);
  const stale = readRooms();
  const changed = stale.map((r) =>
    r.slot === original.slot
      ? { ...r, access: { kind: "m" as const, token: "b".repeat(22) } }
      : r,
  );
  saveRooms(
    stale,
    stale.filter((r) => r.slot !== original.slot),
  );
  const afterRemoval = saveRooms(stale, changed);
  assert.equal(
    readRooms().some((r) => r.slot === original.slot),
    false,
  );
  assert.deepEqual(afterRemoval, readRooms());
  const successor = { ...original, room: "successor" };
  saveRooms(readRooms(), [...readRooms(), successor]);
  const afterReplacement = saveRooms(stale, changed);
  assert.deepEqual(
    readRooms().find((r) => r.slot === original.slot),
    successor,
  );
  assert.deepEqual(afterReplacement, readRooms());
});

test("room changes work in memory when local storage cannot write", (t) => {
  const set = t.mock.method(localStorage, "setItem", () => {
    throw new Error("storage unavailable");
  });
  const original = entry("memory-only");
  const added = saveRooms([], [original]);
  assert.ok(
    Array.isArray(added) && added.some((r) => r.slot === original.slot),
  );
  const granted = {
    ...original,
    access: { kind: "m" as const, token: "b".repeat(22) },
  };
  const updated = saveRooms(
    added,
    added.map((r) => (r.slot === original.slot ? granted : r)),
  );
  assert.deepEqual(
    updated.find((r) => r.slot === original.slot),
    granted,
  );
  const remaining = saveRooms(
    updated,
    updated.filter((r) => r.slot !== original.slot),
  );
  assert.ok(!remaining.some((r) => r.slot === original.slot));
  set.mock.restore();
});
