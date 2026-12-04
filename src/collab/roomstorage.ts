import { attempt } from "../core/attempt.ts";
import { at, KEYS, read, readJson, remove, writeJson } from "../core/store.ts";
import { parseRooms, type RoomEntry } from "./collabrooms.ts";

const slotKey = (slot: string) => at(KEYS.collabSlot, slot);

export function readRooms(): RoomEntry[] {
  const legacy = parseRooms(readJson(KEYS.collabRooms));
  if (
    legacy.length &&
    legacy.every((entry) => {
      const key = slotKey(entry.slot);
      return read(key) !== null || writeJson(key, entry);
    })
  )
    remove(KEYS.collabRooms);
  const records = new Map<string, unknown>(legacy.map((r) => [r.slot, r]));
  attempt(() => {
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);
      if (key?.startsWith(KEYS.collabSlot.name)) {
        const slot = key.slice(KEYS.collabSlot.name.length);
        records.set(slot, readJson(slotKey(slot)));
      }
    }
  }, undefined);
  return parseRooms([...records.values()]);
}

export function saveRooms(
  previous: readonly RoomEntry[],
  next: readonly RoomEntry[],
): void {
  const current = new Map(next.map((entry) => [entry.slot, entry]));
  for (const entry of previous) {
    const key = slotKey(entry.slot);
    if (
      !current.has(entry.slot) &&
      parseRooms([readJson(key)])[0]?.room === entry.room
    )
      remove(key);
  }
  for (const entry of next)
    if (!previous.includes(entry)) writeJson(slotKey(entry.slot), entry);
}
