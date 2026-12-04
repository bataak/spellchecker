import { hexOf } from "../core/hex.ts";
import { noteError } from "../core/errorlog.ts";
import { databaseOpener, requestResult } from "../core/idb.ts";
import { gunzipped } from "../archive/fflate.ts";
import { IFO_MAGIC, parseIfo, type StarDict } from "./stardictformat.ts";
import { buildStarDict, checkCoverage } from "./stardictload.ts";
import {
  extractArchive,
  isArchiveName,
  isJunkEntry,
} from "../archive/archive.ts";

export type DictPart = "ifo" | "idx" | "dict" | "syn";

export interface UserDict {
  name: string;
  label?: string;
  digest?: string;
  ifo: string;
  idx: ArrayBuffer;
  syn: ArrayBuffer | null;
  dict: Blob;
  saved: number;
}

export interface LoadedUserDict {
  name: string;
  digest: string;
  dict: StarDict;
}

export interface IncompleteDict {
  name: string;
  missing: DictPart[];
}

export interface ImportResult {
  added: string[];
  updated: string[];
  skipped: string[];
  incomplete: IncompleteDict[];
  failed: string[];
}

const REQUIRED_PARTS: DictPart[] = ["ifo", "idx", "dict"];

export const PART_LABELS: Record<DictPart, string> = {
  ifo: ".ifo",
  idx: ".idx.gz",
  dict: ".dict.dz",
  syn: ".syn",
};

export function missingParts(
  group: Partial<Record<DictPart, unknown>>,
): DictPart[] {
  return REQUIRED_PARTS.filter((part) => !group[part]);
}

export interface DictFingerprint {
  name: string;
  digest: string;
}

export interface KnownDict {
  name: string;
  digest: string;
  user: boolean;
}

export type ImportAction = "add" | "update" | "same" | "bundled";

export async function idxDigest(idx: Uint8Array): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", idx.slice());
  return hexOf(hash);
}

export function classifyImport(
  incoming: DictFingerprint,
  known: KnownDict[],
  stored: DictFingerprint | null,
): ImportAction {
  const match = known.find((dict) => dict.digest === incoming.digest);
  if (match) return match.user ? "same" : "bundled";
  if (stored?.digest === incoming.digest) return "same";
  return stored ? "update" : "add";
}

export async function dictionaryDigest(dict: StarDict): Promise<string> {
  const { sametypesequence, idxoffsetbits, posTagged } = dict.info;
  const parts = [
    sametypesequence,
    idxoffsetbits,
    posTagged,
    await idxDigest(dict.index.bytes),
    dict.syn ? await idxDigest(dict.syn.bytes) : null,
  ];
  const chunkSize = 1024 * 1024;
  for (let start = 0; start < dict.dict.size; start += chunkSize) {
    const bytes = await dict.dict.read(
      start,
      Math.min(chunkSize, dict.dict.size - start),
    );
    parts.push(await idxDigest(bytes));
  }
  return (
    "v2:" + (await idxDigest(new TextEncoder().encode(JSON.stringify(parts))))
  );
}

async function digestOf(record: UserDict): Promise<string> {
  if (record.digest?.startsWith("v2:")) return record.digest;
  try {
    return await dictionaryDigest(await openUserDict(record));
  } catch (error) {
    noteError(error);
    return "";
  }
}

const PARTS: [RegExp, DictPart][] = [
  [/\.ifo$/i, "ifo"],
  [/\.idx(\.gz)?$/i, "idx"],
  [/\.dict(\.dz)?$/i, "dict"],
  [/\.syn(\.gz)?$/i, "syn"],
];

const DB_NAME = "mn-spell-user-dicts";
const DB_VERSION = 2;
const STORE = "dicts";
const SETTINGS = "settings";
const ORDER_KEY = "order";

export function dictPartOf(
  name: string,
): { base: string; part: DictPart } | null {
  for (const [pattern, part] of PARTS) {
    const match = pattern.exec(name);
    if (match) return { base: name.slice(0, match.index), part };
  }
  return null;
}

export function groupDictFiles<T extends { name: string }>(
  files: T[],
): Map<string, Partial<Record<DictPart, T>>> {
  const groups = new Map<string, Partial<Record<DictPart, T>>>();
  for (const file of files) {
    const found = dictPartOf(file.name);
    if (!found) continue;
    const group = groups.get(found.base) ?? {};
    group[found.part] = file;
    groups.set(found.base, group);
  }
  return groups;
}

async function readBytes(file: Blob): Promise<Uint8Array> {
  return gunzipped(new Uint8Array(await file.arrayBuffer()));
}

const openDb = databaseOpener(
  DB_NAME,
  (db) => {
    if (!db.objectStoreNames.contains(STORE))
      db.createObjectStore(STORE, { keyPath: "name" });
    if (!db.objectStoreNames.contains(SETTINGS))
      db.createObjectStore(SETTINGS, { keyPath: "key" });
  },
  DB_VERSION,
);

async function withStore<T>(
  name: string,
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDb();
  return requestResult(run(db.transaction(name, mode).objectStore(name)));
}

export function saveUserDict(dict: UserDict): Promise<IDBValidKey> {
  return withStore(STORE, "readwrite", (store) => store.put(dict));
}

export function listUserDicts(): Promise<UserDict[]> {
  return withStore(
    STORE,
    "readonly",
    (store) => store.getAll() as IDBRequest<UserDict[]>,
  );
}

export function getUserDict(name: string): Promise<UserDict | undefined> {
  return withStore(
    STORE,
    "readonly",
    (store) => store.get(name) as IDBRequest<UserDict | undefined>,
  );
}

export async function renameUserDict(
  name: string,
  label: string,
): Promise<void> {
  const record = await getUserDict(name);
  if (!record) throw new Error("Толь олдсонгүй: " + name);
  const trimmed = label.trim();
  if (trimmed && trimmed !== name) record.label = trimmed;
  else delete record.label;
  await saveUserDict(record);
}

export const USER_PREFIX = "user:";

export function userKeyOf(id: string): string | null {
  return id.startsWith(USER_PREFIX) ? id.slice(USER_PREFIX.length) : null;
}

export async function removeUserDict(name: string): Promise<void> {
  await withStore(STORE, "readwrite", (store) => store.delete(name));
}

export async function saveDictOrder(order: string[]): Promise<void> {
  await withStore(SETTINGS, "readwrite", (store) =>
    store.put({ key: ORDER_KEY, value: order }),
  );
}

export async function loadDictOrder(): Promise<string[]> {
  if (typeof indexedDB === "undefined") return [];
  const record = (await withStore(SETTINGS, "readonly", (store) =>
    store.get(ORDER_KEY),
  )) as { value?: unknown } | undefined;
  return Array.isArray(record?.value)
    ? record.value.filter((id): id is string => typeof id === "string")
    : [];
}

export function sortByOrder<T extends { id: string }>(
  items: T[],
  order: string[],
): T[] {
  const rank = new Map(order.map((id, index) => [id, index]));
  return items
    .map((item, index) => ({ item, index, rank: rank.get(item.id) }))
    .sort((left, right) => {
      if (left.rank != null && right.rank != null)
        return left.rank - right.rank;
      if (left.rank != null) return -1;
      if (right.rank != null) return 1;
      return left.index - right.index;
    })
    .map(({ item }) => item);
}

export function moveItem<T>(items: T[], index: number, delta: number): T[] {
  const target = index + delta;
  if (
    index < 0 ||
    index >= items.length ||
    target < 0 ||
    target >= items.length
  )
    return items.slice();
  const out = items.slice();
  const [item] = out.splice(index, 1);
  out.splice(target, 0, item!);
  return out;
}

async function openUserDict(record: UserDict): Promise<StarDict> {
  const dict = await buildStarDict(
    record.ifo,
    new Uint8Array(record.idx),
    record.syn ? new Uint8Array(record.syn) : null,
    record.dict,
  );
  checkCoverage(dict);
  if (dict.info.synwordcount && !dict.syn)
    throw new Error(record.name + ": .syn файл алга");
  if (record.label) dict.info.bookname = record.label;
  return dict;
}

export interface UserLoad {
  loaded: LoadedUserDict[];
  failed: string[];
}

export async function loadUserDicts(): Promise<UserLoad> {
  const result: UserLoad = { loaded: [], failed: [] };
  if (typeof indexedDB === "undefined") return result;
  for (const record of await listUserDicts()) {
    try {
      const dict = await openUserDict(record);
      result.loaded.push({
        name: record.name,
        digest: record.digest?.startsWith("v2:") ? record.digest : "",
        dict,
      });
    } catch (err) {
      console.warn("Хэрэглэгчийн толь ачаалагдсангүй:", record.name, err);
      result.failed.push(record.name);
    }
  }
  return result;
}

async function importGroup(
  base: string,
  group: Partial<Record<DictPart, File>>,
  known: KnownDict[],
  result: ImportResult,
): Promise<void> {
  const missing = missingParts(group);
  if (missing.length || !group.ifo || !group.idx || !group.dict) {
    result.incomplete.push({ name: base, missing });
    return;
  }
  const ifo = await group.ifo.text();
  const info = ifo.replace(/^\uFEFF/, "").startsWith(IFO_MAGIC)
    ? parseIfo(ifo)
    : null;
  if (!info) throw new Error(base + ": .ifo файл буруу");
  const idx = await readBytes(group.idx);
  const syn = group.syn ? await readBytes(group.syn) : null;
  const dict: UserDict = {
    name: info.bookname || base,
    ifo,
    idx: idx.slice().buffer,
    syn: syn ? syn.slice().buffer : null,
    dict: group.dict,
    saved: Date.now(),
  };
  dict.digest = await dictionaryDigest(await openUserDict(dict));
  const existing = await getUserDict(dict.name);
  const action = classifyImport(
    { name: dict.name, digest: dict.digest },
    known,
    existing ? { name: existing.name, digest: await digestOf(existing) } : null,
  );
  const label = existing?.label ?? dict.name;
  if (action === "bundled" || action === "same") {
    result.skipped.push(label);
    return;
  }
  if (existing?.label) dict.label = existing.label;
  await saveUserDict(dict);
  (action === "update" ? result.updated : result.added).push(label);
}

export async function expandArchive(file: File): Promise<File[]> {
  const entries = await extractArchive(
    file.name,
    new Uint8Array(await file.arrayBuffer()),
  );
  return entries
    .filter((entry) => !isJunkEntry(entry.name))
    .filter((entry) => dictPartOf(entry.name))
    .map((entry) => new File([entry.data.slice()], entry.name));
}

export async function importDictFiles(
  files: File[],
  known: KnownDict[] = [],
): Promise<ImportResult> {
  const result: ImportResult = {
    added: [],
    updated: [],
    skipped: [],
    incomplete: [],
    failed: [],
  };
  async function importFiles(parts: File[]): Promise<void> {
    for (const [base, group] of groupDictFiles(parts)) {
      try {
        await importGroup(base, group, known, result);
      } catch (error) {
        noteError(error);
        result.failed.push(base);
      }
    }
  }
  const plain: File[] = [];
  for (const file of files) {
    if (!isArchiveName(file.name)) {
      plain.push(file);
      continue;
    }
    try {
      await importFiles(await expandArchive(file));
    } catch (error) {
      noteError(error);
      result.failed.push(file.name);
    }
  }
  await importFiles(plain);
  return result;
}
