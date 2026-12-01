import {
  hiddenTools,
  onPrefsChange,
  prefOn,
  setPref,
  setToolbarMode,
  toolbarMode,
} from "../core/prefs.ts";
import type { PrefFlag } from "../core/prefs.ts";
import { KEYS, read } from "../core/store.ts";
import { EN_IDS, EN_LABEL, saveEnabledEnglish } from "../dict/dictmenu.ts";
import type { KeyboardLayout } from "../editor/kblayout.ts";
import { chooseClickMode, leftClickOpens } from "../spellui/suggestclick.ts";
import type { AppearanceButtons } from "../ui/appearance.ts";
import { isTouch } from "../ui/input.ts";
import {
  initSettings,
  onOff,
  type Choice,
  type FontStep,
} from "../ui/settings.ts";
import type { WriteMode } from "../ui/writemode.ts";
import { TOOLS, applyTools, showTool } from "./toolprefs.ts";

export interface SettingsWiringDeps {
  readonly appearance: AppearanceButtons;
  readonly writeMode: WriteMode;
  readonly kbLayout: KeyboardLayout;
  readonly english: () => ReadonlySet<string>;
  readonly setEnglish: (next: Set<string>) => void;
  readonly mirrorLayout: (target: HTMLElement | null) => void;
  readonly toolsChanged: () => void;
}

const flag = (label: string, name: PrefFlag): Choice =>
  onOff(
    label,
    () => prefOn(name),
    (on) => setPref(name, on),
  );

function mouseChoices(kb: KeyboardLayout): {
  suggest: Choice[];
  typing: Choice[];
} {
  if (isTouch()) return { suggest: [], typing: [] };
  const suggest: Choice = {
    label: "Алдаатай үгийн горилогчийг нээх товч",
    options: [
      ["right", "Баруун"],
      ["left", "Зүүн"],
    ],
    get: () => (leftClickOpens() ? "left" : "right"),
    set: (value) => chooseClickMode(value === "left" ? "left" : "right"),
  };
  const layout: Choice = {
    label: "Гарын байрлал",
    options: [
      ["system", "Систем"],
      ["mn", "Монгол"],
      ["en", "Англи"],
    ],
    get: () => kb.forced() ?? "system",
    set: (value) => kb.force(value === "mn" || value === "en" ? value : null),
  };
  return {
    suggest: [suggest],
    typing: [layout, flag("Ctrl+\\ товчоор солих", "layoutKey")],
  };
}

function lookChoices(
  appearance: AppearanceButtons,
  writeMode: WriteMode,
): { look: Choice[]; write: Choice[] } {
  const dark = (): boolean =>
    document.documentElement.getAttribute("data-theme") === "dark";
  const color: Choice = {
    label: "Өнгө",
    options: [
      ["light", "Гэрэлтэй"],
      ["dark", "Бараан"],
    ],
    get: () => (dark() ? "dark" : "light"),
    set: (value) => {
      if ((value === "dark") !== dark()) appearance.theme.click();
    },
  };
  const write = onOff(
    "Бичих горим",
    () => writeMode.on(),
    (on) => writeMode.set(on),
  );
  return { look: [color], write: [write] };
}

export function wireSettings(deps: SettingsWiringDeps): () => void {
  const { appearance } = deps;
  const fontButtons: Record<FontStep, HTMLElement> = {
    dec: appearance.fontDec,
    inc: appearance.fontInc,
    reset: appearance.fontReset,
  };
  applyTools();
  const settings = initSettings({
    button: document.querySelector<HTMLElement>("#settingsBtn"),
    ...mouseChoices(deps.kbLayout),
    ...lookChoices(appearance, deps.writeMode),
    fontScale: () => parseFloat(read(KEYS.fontScale) ?? "") || 1,
    font: (step) => fontButtons[step].click(),
    checks: [
      flag("Үсэг таних", "decode"),
      flag("Цэвэрлэх", "clean"),
      flag("й, ё нийлүүлэх", "compose"),
      flag("Үг сонгоход шүүмж харуулах", "comments"),
    ],
    dicts: [
      onOff(
        "Монгол толь",
        () => prefOn("mongolian"),
        (on) => {
          setPref("mongolian", on);
          deps.setEnglish(new Set(deps.english()));
        },
      ),
      ...EN_IDS.map((id) =>
        onOff(
          EN_LABEL[id] + " англи толь",
          () => deps.english().has(id),
          (on) => {
            const next = new Set(deps.english());
            if (on) next.add(id);
            else next.delete(id);
            saveEnabledEnglish(next);
            deps.setEnglish(next);
          },
        ),
      ),
    ],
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
    mirrorLayout: deps.mirrorLayout,
    toolMode: {
      label: "Харуулах товчнууд",
      options: [
        ["compact", "Хураангуй"],
        ["full", "Дэлгэрэнгүй"],
        ["custom", "Бусад"],
      ],
      get: toolbarMode,
      set: (value) =>
        setToolbarMode(
          value === "full" || value === "custom" ? value : "compact",
        ),
    },
    toolFit: {
      label: "Багтахгүй үед",
      options: [
        ["wide", "Дэлгэцийн өргөнөөр"],
        ["scroll", "Гүйлгэх"],
      ],
      get: () => (prefOn("toolbarWide") ? "wide" : "scroll"),
      set: (value) => setPref("toolbarWide", value === "wide"),
    },
    tools: TOOLS,
    toolShown: (key) => !hiddenTools().has(key),
    showTool,
  });
  deps.writeMode.onChange(settings.sync);
  onPrefsChange(() => {
    applyTools();
    settings.sync();
    deps.toolsChanged();
  });
  return settings.open;
}
