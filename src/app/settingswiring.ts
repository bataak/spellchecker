import { KEYS, read } from "../core/store.ts";
import { chooseClickMode, leftClickOpens } from "../spellui/suggestclick.ts";
import type { AppearanceButtons } from "../ui/appearance.ts";
import { initSettings, type FontStep } from "../ui/settings.ts";

export interface SettingsWiringDeps {
  readonly appearance: AppearanceButtons;
  readonly openDictMenu: () => void;
  readonly mirrorLayout: (target: HTMLElement | null) => void;
}

export function wireSettings(deps: SettingsWiringDeps): () => void {
  const { appearance } = deps;
  const fontButtons: Record<FontStep, HTMLElement> = {
    dec: appearance.fontDec,
    inc: appearance.fontInc,
    reset: appearance.fontReset,
  };
  return initSettings({
    button: document.querySelector<HTMLElement>("#settingsBtn"),
    leftClick: leftClickOpens,
    setLeftClick: (on) => chooseClickMode(on ? "left" : "right"),
    dark: () => document.documentElement.getAttribute("data-theme") === "dark",
    toggleTheme: () => appearance.theme.click(),
    fontScale: () => parseFloat(read(KEYS.fontScale) ?? "") || 1,
    font: (step) => fontButtons[step].click(),
    openDictMenu: deps.openDictMenu,
    mirrorLayout: deps.mirrorLayout,
    openDefDicts: () =>
      document.querySelector("#defineBtn")?.dispatchEvent(
        new MouseEvent("click", {
          bubbles: true,
          cancelable: true,
          shiftKey: true,
        }),
      ),
    openIgnored: () =>
      document.querySelector<HTMLElement>("a.ignorectl")?.click(),
  });
}
