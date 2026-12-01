import { createEmitter } from "./emitter.ts";
import { KEYS, readJson, writeJson } from "./store.ts";

export type PrefFlag =
  "decode" | "clean" | "compose" | "comments" | "layoutKey";

interface Prefs {
  readonly flags: Readonly<Record<PrefFlag, boolean>>;
  readonly hidden: readonly string[];
}

const DEFAULTS: Prefs = {
  flags: {
    decode: true,
    clean: true,
    compose: true,
    comments: true,
    layoutKey: true,
  },
  hidden: ["font", "theme", "paste"],
};

const changed = createEmitter<void>();

function load(): Prefs {
  const raw = readJson(KEYS.prefs) as {
    flags?: Record<string, unknown>;
    hidden?: unknown;
  } | null;
  const flags = { ...DEFAULTS.flags };
  for (const name of Object.keys(flags) as PrefFlag[])
    if (typeof raw?.flags?.[name] === "boolean") flags[name] = raw.flags[name];
  const hidden = Array.isArray(raw?.hidden)
    ? raw.hidden.filter((item): item is string => typeof item === "string")
    : DEFAULTS.hidden;
  return { flags, hidden };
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

export function hiddenTools(): ReadonlySet<string> {
  return new Set(load().hidden);
}

export function setToolHidden(key: string, hidden: boolean): void {
  const prefs = load();
  const rest = prefs.hidden.filter((item) => item !== key);
  save({ ...prefs, hidden: hidden ? [...rest, key] : rest });
}

export function onPrefsChange(listener: () => void): () => void {
  return changed.on(listener);
}
