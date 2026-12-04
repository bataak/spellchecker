import { KEYS, read, remove, writeJson } from "./store.ts";
export const FILE_LIMIT = 10;
export const PROJECT_SLOT = "project";
const FILE_PREFIX = "file-";

export interface FileSlot {
  readonly id: string;
  readonly name: string;
  readonly sum: string | null;
  readonly hash?: string;
}

export function isFileSlot(id: string): boolean {
  return id.startsWith(FILE_PREFIX);
}

export function nextFileId(slots: readonly FileSlot[]): string {
  for (;;) {
    const id =
      FILE_PREFIX +
      Date.now().toString(36) +
      Math.random().toString(36).slice(2, 8);
    if (!slots.some((slot) => slot.id === id)) return id;
  }
}

const FNV_SEED = 2166136261;
const FNV_PRIME = 16777619;
const fnvOut = (hash: number, length: number): string =>
  (hash >>> 0).toString(36) + ":" + length.toString(36);

export function textSum(raw: string): string {
  const text = raw.includes("\r") ? raw.replace(/\r\n?/g, "\n") : raw;
  let hash = FNV_SEED;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, FNV_PRIME);
  }
  return fnvOut(hash, text.length);
}

export function bytesSum(bytes: Uint8Array): string {
  let hash = FNV_SEED;
  for (let i = 0; i < bytes.length; i += 1) {
    hash ^= bytes[i]!;
    hash = Math.imul(hash, FNV_PRIME);
  }
  return fnvOut(hash, bytes.length);
}

export async function fileSum(file: Blob): Promise<string> {
  return bytesSum(new Uint8Array(await file.arrayBuffer()));
}

export function sameFile(
  slot: FileSlot,
  name: string,
  hash: string,
  text: string | null,
): boolean {
  if (slot.name !== name) return false;
  if (text !== null && slot.sum !== null) return slot.sum === textSum(text);
  return slot.hash === hash;
}

export function parseSlots(raw: string | null): FileSlot[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    const out: FileSlot[] = [];
    for (const item of value) {
      if (!item || typeof item !== "object") continue;
      const { id, name, sum, hash } = item as Record<string, unknown>;
      if (typeof id !== "string" || !isFileSlot(id)) continue;
      if (typeof name !== "string" || name === "") continue;
      if (out.some((slot) => slot.id === id)) continue;
      out.push({
        id,
        name,
        sum: typeof sum === "string" ? sum : null,
        ...(typeof hash === "string" ? { hash } : {}),
      });
    }
    return out.slice(0, FILE_LIMIT);
  } catch {
    return [];
  }
}

export function loadSlots(): FileSlot[] {
  return parseSlots(read(KEYS.slots));
}

export function saveSlots(slots: readonly FileSlot[]): void {
  if (slots.length) writeJson(KEYS.slots, slots);
  else remove(KEYS.slots);
}

export function addSlot(
  list: readonly FileSlot[],
  id: string,
  name: string,
  hash?: string,
): FileSlot[] {
  return [...list, { id, name, sum: null, ...(hash ? { hash } : {}) }];
}

export function renameSlot(
  list: readonly FileSlot[],
  id: string,
  name: string,
): FileSlot[] {
  return list.map((item) => (item.id === id ? { ...item, name } : item));
}

export function markSlotSaved(
  list: readonly FileSlot[],
  id: string,
  sum: string,
  written: boolean,
): FileSlot[] {
  return list.map((item) => {
    if (item.id !== id) return item;
    if (!written) return { ...item, sum };
    const { hash: _opened, ...rest } = item;
    return { ...rest, sum };
  });
}

export function fallbackSlot(
  list: readonly FileSlot[],
  closing: string,
  last: string,
): string {
  return list.filter((item) => item.id !== closing).at(-1)?.id ?? last;
}
