import { element } from "./dom.ts";
import { isTouch } from "./input.ts";

export type FontStep = "dec" | "inc" | "reset";

export interface SettingsDeps {
  readonly button: HTMLElement | null;
  readonly leftClick: () => boolean;
  readonly setLeftClick: (on: boolean) => void;
  readonly dark: () => boolean;
  readonly toggleTheme: () => void;
  readonly fontScale: () => number;
  readonly font: (step: FontStep) => void;
  readonly openDictMenu: () => void;
  readonly openDefDicts: () => void;
  readonly openIgnored: () => void;
  readonly mirrorLayout: (target: HTMLElement | null) => void;
}

const OTHER_OPEN =
  ".suggest-overlay:not(dialog, .settings, [hidden]), " +
  ".dict-menu:not([hidden]), dialog[open]:not(.settings)";

let radios = 0;

function section(title: string): HTMLElement {
  const box = element("section", "settings-section");
  box.append(element("h3", "settings-heading", title));
  return box;
}

function choice(
  name: string,
  options: readonly (readonly [string, string])[],
): { row: HTMLElement; inputs: HTMLInputElement[] } {
  const row = element("div", "settings-choice");
  row.setAttribute("role", "radiogroup");
  const inputs = options.map(([value, label]) => {
    const item = element("label", "settings-option");
    const input = element("input");
    input.type = "radio";
    input.name = name;
    input.value = value;
    item.append(input, element("span", "", label));
    row.append(item);
    return input;
  });
  return { row, inputs };
}

function smallButton(label: string, aria = label): HTMLButtonElement {
  const btn = element("button", "tbtn settings-btn", label);
  btn.type = "button";
  btn.setAttribute("aria-label", aria);
  return btn;
}

function field(label: string, control: HTMLElement): HTMLElement {
  const row = element("div", "settings-field");
  row.append(element("span", "settings-label", label), control);
  return row;
}

interface Parts {
  readonly dialog: HTMLDialogElement;
  readonly measure: HTMLElement;
  readonly sync: () => void;
}

function suggestSection(deps: SettingsDeps): [HTMLElement, () => void] {
  const box = section("Горилогч");
  const { row, inputs } = choice("settingsClick" + ++radios, [
    ["right", "Баруун товчоор"],
    ["left", "Зүүн товчоор"],
  ]);
  for (const input of inputs)
    input.addEventListener("change", () =>
      deps.setLeftClick(input.value === "left"),
    );
  box.append(field("Алдаатай үгийн горилогчийг нээх", row));
  const sync = (): void => {
    const left = deps.leftClick();
    inputs[0]!.checked = !left;
    inputs[1]!.checked = left;
  };
  return [box, sync];
}

function lookSection(
  deps: SettingsDeps,
  measure: HTMLElement,
): [HTMLElement, () => void] {
  const box = section("Харагдах байдал");
  const theme = choice("settingsTheme" + ++radios, [
    ["light", "Гэрэлтэй"],
    ["dark", "Бараан"],
  ]);
  for (const input of theme.inputs)
    input.addEventListener("change", () => {
      if ((input.value === "dark") !== deps.dark()) deps.toggleTheme();
    });
  const size = element("div", "settings-size");
  const value = element("span", "settings-value");
  const steps: [FontStep, string, string][] = [
    ["dec", "−", "Үсэг жижгэрүүлэх"],
    ["inc", "+", "Үсэг томруулах"],
    ["reset", "Анхны", "Үсгийн хэмжээг анхны болгох"],
  ];
  const buttons = steps.map(([step, label, aria]) => {
    const btn = smallButton(label, aria);
    btn.addEventListener("click", () => {
      deps.font(step);
      value.textContent = Math.round(deps.fontScale() * 100) + "%";
    });
    return btn;
  });
  size.append(buttons[0]!, value, buttons[1]!, buttons[2]!);
  const layout = field("Дэлгэцийн горим", measure);
  layout.classList.add("settings-layout");
  box.append(field("Сэдэв", theme.row), field("Үсгийн хэмжээ", size), layout);
  const sync = (): void => {
    const dark = deps.dark();
    theme.inputs[0]!.checked = !dark;
    theme.inputs[1]!.checked = dark;
    value.textContent = Math.round(deps.fontScale() * 100) + "%";
  };
  return [box, sync];
}

function dictSection(deps: SettingsDeps): HTMLElement {
  const box = section("Толь");
  const row = element("div", "settings-links");
  const links: [string, () => void][] = [
    ["Ашиглах толь", deps.openDictMenu],
    ["Тайлбар толь", deps.openDefDicts],
    ["Алгасах үгс", deps.openIgnored],
  ];
  for (const [label, open] of links) {
    const btn = smallButton(label);
    btn.addEventListener("click", open);
    row.append(btn);
  }
  box.append(row);
  return box;
}

function build(deps: SettingsDeps): Parts {
  const dialog = element("dialog", "suggest-overlay dialog-overlay settings");
  dialog.setAttribute("aria-labelledby", "settingsTitle");
  const card = element("div", "suggest-card settings-card");
  const title = element("h2", "suggest-title", "Тохиргоо");
  title.id = "settingsTitle";
  card.append(title);
  const syncs: (() => void)[] = [];
  if (!isTouch()) {
    const [box, sync] = suggestSection(deps);
    card.append(box);
    syncs.push(sync);
  }
  const measure = element("div", "settings-measure");
  measure.setAttribute("role", "group");
  measure.setAttribute("aria-label", "Дэлгэцийн горим");
  const [look, syncLook] = lookSection(deps, measure);
  syncs.push(syncLook);
  card.append(look, dictSection(deps));
  const actions = element("div", "suggest-actions");
  const close = smallButton("Хаах");
  close.addEventListener("click", () => dialog.close());
  actions.append(close);
  card.append(actions);
  dialog.append(card);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !dialog.open) return;
      if (document.querySelector(OTHER_OPEN)) return;
      event.preventDefault();
      dialog.close();
    },
    true,
  );
  dialog.addEventListener("close", () => deps.mirrorLayout(null));
  document.body.append(dialog);
  return { dialog, measure, sync: () => syncs.forEach((sync) => sync()) };
}

export function initSettings(deps: SettingsDeps): () => void {
  let parts: Parts | null = null;
  const open = (): void => {
    parts ??= build(deps);
    parts.sync();
    deps.mirrorLayout(parts.measure);
    if (parts.dialog.open) return;
    parts.dialog.show();
    parts.dialog.querySelector<HTMLElement>("input:checked, button")?.focus();
  };
  deps.button?.addEventListener("click", open);
  return open;
}
