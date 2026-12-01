import { createEmitter } from "./emitter.ts";
import { KEYS, read, writeJson } from "./store.ts";

export type PrefFlag =
  | "decode"
  | "clean"
  | "compose"
  | "comments"
  | "layoutKey"
  | "mongolian"
  | "toolbarWide"
  | "leftClick";

export type ToolbarMode = "compact" | "full" | "custom";

interface Prefs {
  readonly flags: Readonly<Record<PrefFlag, boolean>>;
  readonly toolbar: ToolbarMode;
  readonly hidden: readonly string[];
}

export const COMPACT_HIDDEN: readonly string[] = ["font", "paste"];
const MODES: readonly ToolbarMode[] = ["compact", "full", "custom"];

const DEFAULTS: Prefs = {
  flags: {
    decode: true,
    clean: true,
    compose: true,
    comments: true,
    layoutKey: true,
    mongolian: true,
    toolbarWide: false,
    leftClick: false,
  },
  toolbar: "compact",
  hidden: COMPACT_HIDDEN,
};

const changed = createEmitter<void>();

interface RawPrefs {
  readonly flags?: Record<string, unknown>;
  readonly toolbar?: unknown;
  readonly hidden?: unknown;
}

function parseRaw(text: string | null): RawPrefs | null {
  if (text === null) return null;
  try {
    const value: unknown = JSON.parse(text);
    return typeof value === "object" ? (value as RawPrefs | null) : null;
  } catch {
    return null;
  }
}

function parse(raw: RawPrefs | null): Prefs {
  const flags = { ...DEFAULTS.flags };
  for (const name of Object.keys(flags) as PrefFlag[])
    if (typeof raw?.flags?.[name] === "boolean") flags[name] = raw.flags[name];
  const list: unknown = raw?.hidden;
  const hidden = Array.isArray(list)
    ? list.filter((item): item is string => typeof item === "string")
    : DEFAULTS.hidden;
  const fallback = Array.isArray(list) ? "custom" : "compact";
  const toolbar = MODES.find((mode) => mode === raw?.toolbar) ?? fallback;
  return { flags, toolbar, hidden };
}

let cached: { readonly text: string | null; readonly prefs: Prefs } | null =
  null;

function load(): Prefs {
  const text = read(KEYS.prefs);
  if (cached?.text !== text) cached = { text, prefs: parse(parseRaw(text)) };
  return cached.prefs;
}

function save(next: Prefs): void {
  writeJson(KEYS.prefs, next);
  changed.emit();
}

export function prefOn(name: PrefFlag): boolean {
  return load().flags[name];
}

export function setPref(name: PrefFlag, on: boolean): void {
  const prefs = load();
  save({ ...prefs, flags: { ...prefs.flags, [name]: on } });
}

function effective(prefs: Prefs): readonly string[] {
  if (prefs.toolbar === "full") return [];
  return prefs.toolbar === "compact" ? COMPACT_HIDDEN : prefs.hidden;
}

export function hiddenTools(): ReadonlySet<string> {
  return new Set(effective(load()));
}

export function toolbarMode(): ToolbarMode {
  return load().toolbar;
}

export function setToolbarMode(mode: ToolbarMode): void {
  const prefs = load();
  if (mode === prefs.toolbar) return;
  const hidden = mode === "custom" ? effective(prefs) : prefs.hidden;
  save({ ...prefs, toolbar: mode, hidden });
}

export function setToolHidden(key: string, hidden: boolean): void {
  const prefs = load();
  const rest = effective(prefs).filter((item) => item !== key);
  save({ ...prefs, toolbar: "custom", hidden: hidden ? [...rest, key] : rest });
}

let watching = false;

function watchOtherTabs(): void {
  if (watching || typeof window === "undefined") return;
  watching = true;
  window.addEventListener("storage", (event) => {
    if (event.key === KEYS.prefs.name) changed.emit();
  });
}

export function onPrefsChange(listener: () => void): () => void {
  watchOtherTabs();
  return changed.on(listener);
}
