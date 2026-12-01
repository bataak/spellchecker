import {
  hiddenTools,
  onPrefsChange,
  prefOn,
  setPref,
  setToolbarMode,
  toolbarMode,
} from "../core/prefs.ts";
import type { PrefFlag } from "../core/prefs.ts";
import { EN_IDS, EN_LABEL } from "../dict/dictmenu.ts";
import type { KeyboardLayout } from "../editor/kblayout.ts";
import { chooseClickMode, leftClickOpens } from "../spellui/suggestclick.ts";
import type { Appearance } from "../ui/appearance.ts";
import { isTouch } from "../ui/input.ts";
import { initSettings, onOff, type Choice } from "../ui/settings.ts";
import type { WriteMode } from "../ui/writemode.ts";
import type { Dictionaries } from "./dictionaries.ts";
import { TOOLS, applyTools, showTool } from "./toolprefs.ts";

export interface SettingsWiringDeps {
  readonly appearance: Appearance;
  readonly writeMode: WriteMode;
  readonly kbLayout: KeyboardLayout;
  readonly dictionaries: () => Dictionaries;
  readonly english: () => ReadonlySet<string>;
  readonly manageDicts: () => void;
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
  appearance: Appearance,
  writeMode: WriteMode,
): { look: Choice[]; write: Choice[] } {
  const color: Choice = {
    label: "Өнгө",
    options: [
      ["light", "Гэрэлтэй"],
      ["dark", "Бараан"],
    ],
    get: () => (appearance.dark() ? "dark" : "light"),
    set: (value) => appearance.setDark(value === "dark"),
  };
  const write = onOff(
    "Бичих горим",
    () => writeMode.on(),
    (on) => writeMode.set(on),
  );
  return { look: [color], write: [write] };
}

function dictChoices(deps: SettingsWiringDeps): Choice[] {
  return [
    onOff(
      "Монгол толь",
      () => prefOn("mongolian"),
      (on) => deps.dictionaries().setMongolian(on),
    ),
    ...EN_IDS.map((id) =>
      onOff(
        EN_LABEL[id] + " англи толь",
        () => deps.english().has(id),
        (on) => deps.dictionaries().setEnglishVariant(id, on),
      ),
    ),
  ];
}

const TOOL_MODE: Choice = {
  label: "Харуулах товчнууд",
  options: [
    ["compact", "Хураангуй"],
    ["full", "Дэлгэрэнгүй"],
    ["custom", "Бусад"],
  ],
  get: toolbarMode,
  set: (value) =>
    setToolbarMode(value === "full" || value === "custom" ? value : "compact"),
};

const TOOL_FIT: Choice = {
  label: "Багтахгүй үед",
  options: [
    ["wide", "Дэлгэцийн өргөнөөр"],
    ["scroll", "Гүйлгэх"],
  ],
  get: () => (prefOn("toolbarWide") ? "wide" : "scroll"),
  set: (value) => setPref("toolbarWide", value === "wide"),
};

const CHECKS: readonly Choice[] = [
  flag("Үсэг таних", "decode"),
  flag("Цэвэрлэх", "clean"),
  flag("й, ё нийлүүлэх", "compose"),
  flag("Үг сонгоход шүүмж харуулах", "comments"),
];

export function wireSettings(deps: SettingsWiringDeps): () => void {
  const { appearance } = deps;
  applyTools();
  const button = document.querySelector<HTMLElement>("#settingsBtn");
  if (button) {
    const mac = /mac|iphone|ipad/i.test(navigator.platform);
    button.title = `Тохиргоо (${mac ? "⌘," : "Ctrl+,"})`;
  }
  const settings = initSettings({
    button,
    ...mouseChoices(deps.kbLayout),
    ...lookChoices(appearance, deps.writeMode),
    fontScale: appearance.fontScale,
    font: appearance.stepFont,
    checks: CHECKS,
    dicts: dictChoices(deps),
    openDefDicts: deps.manageDicts,
    openIgnored: () => deps.dictionaries().openIgnored(),
    mirrorLayout: deps.mirrorLayout,
    toolMode: TOOL_MODE,
    toolFit: TOOL_FIT,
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
