import { attempt } from "./attempt.ts";
export type Scope = "shared" | "tab" | "session";

export interface StoreKey {
  readonly name: string;
  readonly scope: Scope;
  readonly legacyPreference?: RegExp;
}

const shared = (name: string): StoreKey => ({ name, scope: "shared" });
const tab = (name: string): StoreKey => ({ name, scope: "tab" });
const session = (name: string): StoreKey => ({ name, scope: "session" });

const namespace = "mn-spell:";
const preference = (name: string, legacyPreference: RegExp): StoreKey => ({
  name: namespace + name,
  scope: "shared",
  legacyPreference,
});
const layout = /^[abc](?:[p-][v-]|-w)$/;
const offset = /^-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?$/;
const decimal = /^\d+(?:\.\d+)?$/;
const flag = /^[01]$/;

export const KEYS = {
  preferencesReset: shared("mn-spell:preferences-reset"),
  template: tab("mdTemplate"),
  example: tab("mdExample:"),
  draft: shared("mdDraft:"),
  caret: shared("mdCaret:"),
  fileRef: shared("mn-spell:file:"),
  slots: shared("mdFiles"),
  migrated: shared("mn-spell:slot-text"),
  legacyText: shared("mn-spell:text"),
  legacyTier: shared("mn-spell:tier"),
  legacyFile: shared("mn-spell:file"),
  legacyCaret: shared("mn-spell:caret"),
  lastCleared: shared("mn-spell:last-cleared"),
  ignored: shared("mn-spell:ignored"),
  submitted: shared("mn-spell:submitted"),
  enVariants: shared("mn-spell:en-variants"),
  projectSlot: shared("mn-spell:project-slot"),
  projectPanel: shared("mn-spell:project-panel"),
  theme: preference("theme", /^(?:dark|light)$/),
  fontScale: shared("mn-spell:scale"),
  metrics: shared("mn-spell:metrics"),
  toolbarScroll: shared("mn-spell:toolbar-scroll"),
  keyboardLayout: preference("keyboard-layout", /^(?:mn|en)$/),
  layout: preference("layout", layout),
  layoutTex: preference("layout-tex", layout),
  writeMode: preference("write-mode", /^on$/),
  writeKind: preference("write-kind", /^(?:pdf|text)$/),
  mdPreview: preference("md-preview", /^off$/),
  mdPreviewTex: preference("md-preview-tex", /^off$/),
  pdfInvert: preference("pdfInvert", /^(?:on|off)$/),
  pdfZoom: preference("pdfZoom", decimal),
  pdfScrollX: preference("pdfScrollX", decimal),
  texAuto: preference("tex-auto", flag),
  gitTokens: shared("git-tokens"),
  gitRepo: shared("git-repo"),
  collabDevice: shared("collab:device"),
  collabRooms: shared("collab:rooms"),
  collabSlot: shared("collab:slot:"),
  collabName: shared("collab:name"),
  defPin: preference("def-pin", offset),
  defDock: preference("def-dock", /^(?:panel|panel-top|left|right)$/),
  findPos: preference("find-pos", offset),
  findWord: preference("find-whole-word", flag),
  findExact: preference("find-exact", flag),
  findReplace: preference("find-replace", flag),
  hintSeen: preference("hintSeen:", /^1$/),
  tipInfo: shared("mn-spell:tip-info"),
  tipAction: shared("mn-spell:tip-action"),
  deviceId: shared("mn-spell:device-id"),
  suggestPass: shared("mn-spell:suggest-pass"),
  suggestClick: shared("mn-spell:suggest-click"),
  prefs: shared("mn-spell:prefs"),
  texMeta: shared("tex-packages:meta"),
  texOffline: shared("tex-offline:"),
  texRecent: shared("tex-recent"),
  undoPending: session("mn-spell:undo-pending:"),
  wipe: session("mn-spell:wipe"),
  hasText: session("mn-spell:has-text"),
  layoutSnapshot: session("mn-spell:layout-snapshot"),
  staleReload: session("staleReload:"),
} as const;

export function at(key: StoreKey, suffix: string): StoreKey {
  return { ...key, name: key.name + suffix };
}

function local(): Storage | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}

function tabStore(): Storage | null {
  try {
    return sessionStorage;
  } catch {
    return null;
  }
}

function get(storage: Storage | null, name: string): string | null {
  return attempt(() => storage?.getItem(name) ?? null, null);
}

function set(storage: Storage | null, name: string, value: string): boolean {
  try {
    if (!storage) return false;
    storage.setItem(name, value);
    return true;
  } catch {
    return false;
  }
}

function drop(storage: Storage | null, name: string): void {
  attempt(() => storage?.removeItem(name), undefined);
}

const ownedKeys = Object.values(KEYS);

export function ownsStorageKey(name: string): boolean {
  return (
    name.startsWith("mn-spell:") ||
    ownedKeys.some((key) =>
      key.name.endsWith(":") ? name.startsWith(key.name) : name === key.name,
    )
  );
}

export function hasSharedData(): boolean {
  return attempt(() => {
    const storage = local();
    if (!storage) return false;
    for (let index = 0; index < storage.length; index++) {
      const name = storage.key(index);
      if (name && name !== KEYS.preferencesReset.name && ownsStorageKey(name))
        return true;
    }
    return false;
  }, false);
}

export function read(key: StoreKey): string | null {
  if (key.scope === "session") return get(tabStore(), key.name);
  if (key.scope === "tab")
    return get(tabStore(), key.name) ?? get(local(), key.name);
  return readShared(key);
}

export function readShared(key: StoreKey): string | null {
  if (key.scope === "session") return null;
  const storage = local();
  const saved = get(storage, key.name);
  if (!key.legacyPreference) return saved;
  if (saved !== null) return saved || null;
  if (get(storage, KEYS.preferencesReset.name)) return null;
  const legacy = get(storage, key.name.slice(namespace.length));
  return legacy && key.legacyPreference.test(legacy) ? legacy : null;
}

export function write(key: StoreKey, value: string): boolean {
  if (key.scope === "session") return set(tabStore(), key.name, value);
  if (key.scope === "tab") set(tabStore(), key.name, value);
  return set(local(), key.name, value);
}

export function remove(key: StoreKey): void {
  if (key.scope !== "shared") drop(tabStore(), key.name);
  if (key.scope === "session") return;
  const storage = local();
  if (
    key.legacyPreference &&
    get(storage, key.name.slice(namespace.length)) !== null
  )
    set(storage, key.name, "");
  else drop(storage, key.name);
}

export function readJson(key: StoreKey): unknown {
  const raw = read(key);
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

export function writeJson(key: StoreKey, value: unknown): boolean {
  return write(key, JSON.stringify(value));
}
