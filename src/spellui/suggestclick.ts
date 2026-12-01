import { KEYS, hasSharedData, readJson, writeJson } from "../core/store.ts";

export type ClickMode = "left" | "right";

interface ClickState {
  readonly mode: ClickMode;
  readonly ask: number;
  readonly hint: number;
}

const NOTICE_TIMES = 3;
const FALLBACK: ClickState = { mode: "right", ask: 0, hint: 0 };

function count(value: unknown): number {
  return typeof value === "number" && value > 0 ? Math.floor(value) : 0;
}

function parse(value: unknown): ClickState | null {
  if (typeof value !== "object" || value === null) return null;
  const raw = value as Record<string, unknown>;
  if (raw.mode !== "left" && raw.mode !== "right") return null;
  return { mode: raw.mode, ask: count(raw.ask), hint: count(raw.hint) };
}

function load(): ClickState {
  return parse(readJson(KEYS.suggestClick)) ?? FALLBACK;
}

function save(state: ClickState): void {
  writeJson(KEYS.suggestClick, state);
}

export function settleSuggestClick(): void {
  if (parse(readJson(KEYS.suggestClick))) return;
  const known = hasSharedData();
  save({
    mode: "right",
    ask: known ? NOTICE_TIMES : 0,
    hint: known ? 0 : NOTICE_TIMES,
  });
}

export function leftClickOpens(): boolean {
  return load().mode === "left";
}

export function chooseClickMode(mode: ClickMode): void {
  save({ mode, ask: 0, hint: 0 });
}

function take(field: "ask" | "hint"): boolean {
  const state = load();
  if (state.mode !== "right" || state[field] <= 0) return false;
  save({ ...state, [field]: state[field] - 1 });
  return true;
}

export const takeClickAsk = (): boolean => take("ask");
export const takeClickHint = (): boolean => take("hint");

export function rightClickUsed(): void {
  const state = load();
  if (state.hint > 0) save({ ...state, hint: 0 });
}
