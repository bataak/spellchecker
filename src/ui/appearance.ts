import { KEYS, read, write } from "../core/store.ts";

export type FontStep = "dec" | "inc" | "reset";

export interface AppearanceButtons {
  readonly theme: HTMLElement;
  readonly fontInc: HTMLElement;
  readonly fontDec: HTMLElement;
  readonly fontReset: HTMLElement;
}

export interface Appearance {
  dark(): boolean;
  setDark(on: boolean): void;
  fontScale(): number;
  stepFont(step: FontStep): void;
}

const FONT_MIN = 0.8;
const FONT_MAX = 1.8;
const FONT_STEP = 0.1;

function initialTheme(): string {
  const saved = read(KEYS.theme);
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function initAppearance(buttons: AppearanceButtons): Appearance {
  const rootEl = document.documentElement;
  const dark = (): boolean => rootEl.getAttribute("data-theme") === "dark";
  const setDark = (on: boolean): void => {
    const theme = on ? "dark" : "light";
    rootEl.setAttribute("data-theme", theme);
    write(KEYS.theme, theme);
  };
  rootEl.setAttribute("data-theme", initialTheme());

  const saved = parseFloat(read(KEYS.fontScale) ?? "");
  let fontScale = isNaN(saved) ? 1 : saved;
  const applyScale = (): void => {
    fontScale =
      Math.round(Math.min(FONT_MAX, Math.max(FONT_MIN, fontScale)) * 100) / 100;
    rootEl.style.setProperty("--editor-scale", String(fontScale));
    write(KEYS.fontScale, String(fontScale));
  };
  const stepFont = (step: FontStep): void => {
    if (step === "reset") fontScale = 1;
    else fontScale += step === "inc" ? FONT_STEP : -FONT_STEP;
    applyScale();
  };
  applyScale();

  buttons.theme.addEventListener("click", () => setDark(!dark()));
  buttons.fontInc.addEventListener("click", () => stepFont("inc"));
  buttons.fontDec.addEventListener("click", () => stepFont("dec"));
  buttons.fontReset.addEventListener("click", () => stepFont("reset"));

  return { dark, setDark, fontScale: () => fontScale, stepFont };
}
