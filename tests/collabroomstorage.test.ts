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
