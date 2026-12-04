import { attempt } from "../core/attempt.ts";
import { at, KEYS, read, readJson, remove, writeJson } from "../core/store.ts";
import { parseRooms, type RoomEntry } from "./collabrooms.ts";

const slotKey = (slot: string) => at(KEYS.collabSlot, slot);
const unpersisted = new Map<
  string,
  { before: string | null; entry: RoomEntry | null }
>();

export function readRooms(fallback: readonly RoomEntry[] = []): RoomEntry[] {
  if (!attempt(() => localStorage.length >= 0, false)) return [...fallback];
  const legacy = parseRooms(readJson(KEYS.collabRooms));
  if (
    legacy.length &&
    legacy.every((entry) => {
      const key = slotKey(entry.slot);
      return (
        read(key) !== null ||
        (!unpersisted.has(entry.slot) && writeJson(key, entry))
      );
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
  for (const [slot, change] of unpersisted) {
    if (read(slotKey(slot)) === change.before) records.set(slot, change.entry);
    else unpersisted.delete(slot);
  }
  return parseRooms([...records.values()]);
}

function persist(slot: string, entry: RoomEntry | null): void {
  const key = slotKey(slot);
  const before = read(key);
  let saved: boolean;
  if (entry || read(KEYS.collabRooms) !== null) saved = writeJson(key, entry);
  else {
    remove(key);
    saved = read(key) === null;
  }
  if (saved) unpersisted.delete(slot);
  else unpersisted.set(slot, { before, entry });
}

export function saveRooms(
  previous: readonly RoomEntry[],
  next: readonly RoomEntry[],
): RoomEntry[] {
  const saved = new Map(
    readRooms(previous).map((entry) => [entry.slot, entry]),
  );
  const prior = new Map(previous.map((entry) => [entry.slot, entry]));
  const nextSlots = new Set(next.map((entry) => entry.slot));
  for (const entry of previous)
    if (
      !nextSlots.has(entry.slot) &&
      saved.get(entry.slot)?.room === entry.room
    ) {
      persist(entry.slot, null);
      saved.delete(entry.slot);
    }
  for (const entry of next) {
    const old = prior.get(entry.slot);
    if (entry === old) continue;
    let merged = entry;
    if (old?.room === entry.room) {
      const disk = saved.get(entry.slot);
      if (disk?.room !== entry.room) continue;
      merged = {
        ...disk,
        access: entry.access === old.access ? disk.access : entry.access,
      };
      if (old.joining !== entry.joining) {
        const { joining: _old, ...rest } = merged;
        merged =
          entry.joining === undefined
            ? rest
            : { ...rest, joining: entry.joining };
      }
    }
    persist(entry.slot, merged);
    saved.set(entry.slot, merged);
  }
  return parseRooms([...saved.values()]);
}
