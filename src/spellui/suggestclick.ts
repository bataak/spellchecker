import { prefOn, setPref } from "../core/prefs.ts";
import { KEYS, hasSharedData, readJson, writeJson } from "../core/store.ts";

export type ClickMode = "left" | "right";

interface Notices {
  readonly ask: number;
  readonly hint: number;
}

const NOTICE_TIMES = 3;
const NONE: Notices = { ask: 0, hint: 0 };

function count(value: unknown): number {
  return typeof value === "number" && value > 0 ? Math.floor(value) : 0;
}

function stored(): Record<string, unknown> | null {
  const value = readJson(KEYS.suggestClick);
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : null;
}

function load(): Notices {
  const raw = stored();
  return raw ? { ask: count(raw.ask), hint: count(raw.hint) } : NONE;
}

function save(notices: Notices): void {
  writeJson(KEYS.suggestClick, notices);
}

export function settleSuggestClick(): void {
  const raw = stored();
  if (raw) {
    if (raw.mode === "left") setPref("leftClick", true);
    if ("mode" in raw) save(load());
    return;
  }
  const known = hasSharedData();
  save({ ask: known ? NOTICE_TIMES : 0, hint: known ? 0 : NOTICE_TIMES });
}

export function leftClickOpens(): boolean {
  return prefOn("leftClick");
}

export function chooseClickMode(mode: ClickMode): void {
  save(NONE);
  setPref("leftClick", mode === "left");
}

function take(field: keyof Notices): boolean {
  const notices = load();
  if (leftClickOpens() || notices[field] <= 0) return false;
  save({ ...notices, [field]: notices[field] - 1 });
  return true;
}

export const takeClickAsk = (): boolean => take("ask");
export const takeClickHint = (): boolean => take("hint");

export function rightClickUsed(): void {
  const notices = load();
  if (notices.hint > 0) save({ ...notices, hint: 0 });
}
