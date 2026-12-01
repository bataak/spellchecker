import { createEmitter } from "./emitter.ts";
import { KEYS, readJson, writeJson } from "./store.ts";

export type PrefFlag =
  | "decode"
  | "clean"
  | "compose"
  | "comments"
  | "layoutKey"
  | "mongolian"
  | "toolbarWide";

export type ToolbarMode = "compact" | "full" | "custom";

interface Prefs {
  readonly flags: Readonly<Record<PrefFlag, boolean>>;
  readonly toolbar: ToolbarMode;
  readonly hidden: readonly string[];
}

const COMPACT_HIDDEN: readonly string[] = ["font", "paste"];
const MODES: readonly ToolbarMode[] = ["compact", "full", "custom"];

const DEFAULTS: Prefs = {
  flags: {
    decode: true,
    clean: true,
    compose: true,
    comments: true,
    layoutKey: true,
    mongolian: true,
    toolbarWide: true,
  },
  toolbar: "compact",
  hidden: COMPACT_HIDDEN,
};

const changed = createEmitter<void>();

function load(): Prefs {
  const raw = readJson(KEYS.prefs) as {
    flags?: Record<string, unknown>;
    toolbar?: unknown;
    hidden?: unknown;
  } | null;
  const flags = { ...DEFAULTS.flags };
  for (const name of Object.keys(flags) as PrefFlag[])
    if (typeof raw?.flags?.[name] === "boolean") flags[name] = raw.flags[name];
  const listed = Array.isArray(raw?.hidden);
  const hidden = listed
    ? (raw!.hidden as unknown[]).filter(
        (item): item is string => typeof item === "string",
      )
    : DEFAULTS.hidden;
  const toolbar = MODES.find((mode) => mode === raw?.toolbar);
  return { flags, toolbar: toolbar ?? (listed ? "custom" : "compact"), hidden };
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

export function onPrefsChange(listener: () => void): () => void {
  return changed.on(listener);
}
