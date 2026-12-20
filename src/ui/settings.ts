import type { FontStep } from "./appearance.ts";
import { element } from "./dom.ts";

export interface Choice {
  readonly label: string;
  readonly options: readonly (readonly [string, string])[];
  readonly get: () => string;
  readonly set: (value: string) => void;
}

export interface ToolItem {
  readonly key: string;
  readonly label: string;
}

export interface SettingsDeps {
  readonly button: HTMLElement | null;
  readonly suggest: readonly Choice[];
  readonly look: readonly Choice[];
  readonly fontScale: () => number;
  readonly font: (step: FontStep) => void;
  readonly write: readonly Choice[];
  readonly typing: readonly Choice[];
  readonly checks: readonly Choice[];
  readonly dicts: readonly Choice[];
  readonly openDefDicts: () => void;
  readonly openIgnored: () => void;
  readonly mirrorLayout: (target: HTMLElement | null) => void;
  readonly toolMode: Choice;
  readonly toolFit: Choice;
  readonly tools: readonly ToolItem[];
  readonly toolShown: (key: string) => boolean;
  readonly showTool: (key: string, shown: boolean) => void;
}

type Synced = readonly [HTMLElement, () => void];

function otherModalOpen(self: HTMLElement): boolean {
  for (const el of document.querySelectorAll<HTMLElement>(
    'dialog[open], [aria-modal="true"]',
  )) {
    if (el === self || self.contains(el)) continue;
    if (el.getClientRects().length > 0) return true;
  }
  return false;
}

let radios = 0;

export function onOff(
  label: string,
  get: () => boolean,
  set: (on: boolean) => void,
): Choice {
  return {
    label,
    options: [
      ["on", "Идэвхтэй"],
      ["off", "Идэвхгүй"],
    ],
    get: () => (get() ? "on" : "off"),
    set: (value) => set(value === "on"),
  };
}

function section(title: string): HTMLElement {
  const box = element("section", "settings-section");
  box.append(element("h3", "settings-heading", title));
  return box;
}

function field(label: string, control: HTMLElement): HTMLElement {
  const row = element("div", "settings-field");
  row.append(element("span", "settings-label", label), control);
  return row;
}

function smallButton(label: string, aria = label): HTMLButtonElement {
  const btn = element("button", "tbtn settings-btn", label);
  btn.type = "button";
  btn.setAttribute("aria-label", aria);
  return btn;
}

function choiceField(choice: Choice): Synced {
  const row = element("div", "settings-choice");
  row.setAttribute("role", "radiogroup");
  row.setAttribute("aria-label", choice.label);
  const name = "settingsChoice" + ++radios;
  const inputs = choice.options.map(([value, label]) => {
    const item = element("label", "settings-option");
    const input = element("input");
    input.type = "radio";
    input.name = name;
    input.value = value;
    input.addEventListener("change", () => choice.set(value));
    item.append(input, element("span", "", label));
    row.append(item);
    return input;
  });
  const sync = (): void => {
    const current = choice.get();
    for (const input of inputs) input.checked = input.value === current;
  };
  return [field(choice.label, row), sync];
}

function fontField(deps: SettingsDeps): Synced {
  const size = element("div", "settings-size");
  const reset = "Үсгийн хэмжээг анхны болгох";
  const value = element("button", "settings-value");
  value.type = "button";
  value.title = reset;
  const show = (): void => {
    const percent = Math.round(deps.fontScale() * 100) + "%";
    value.textContent = percent;
    value.setAttribute("aria-label", percent + ", " + reset);
  };
  const steps: [FontStep, HTMLButtonElement][] = [
    ["dec", smallButton("−", "Үсэг жижгэрүүлэх")],
    ["reset", value],
    ["inc", smallButton("+", "Үсэг томруулах")],
  ];
  for (const [step, btn] of steps) {
    btn.addEventListener("click", () => {
      deps.font(step);
      show();
    });
    size.append(btn);
  }
  return [field("Үсгийн хэмжээ", size), show];
}

function layoutField(measure: HTMLElement): HTMLElement {
  measure.setAttribute("role", "group");
  measure.setAttribute("aria-label", "Дэлгэцийн горим");
  const row = field("Дэлгэцийн горим", measure);
  row.classList.add("settings-layout");
  return row;
}

function dictLinks(deps: SettingsDeps): HTMLElement {
  const row = element("div", "settings-links");
  const links: [string, () => void][] = [
    ["Тайлбар толь", deps.openDefDicts],
    ["Алгасах үгс", deps.openIgnored],
  ];
  for (const [label, open] of links) {
    const btn = smallButton(label);
    btn.addEventListener("click", open);
    row.append(btn);
  }
  return row;
}

function toolChips(deps: SettingsDeps): Synced {
  const row = element("div", "settings-chips");
  row.hidden = true;
  const chips = deps.tools.map((tool) => {
    const chip = element("button", "settings-chip", tool.label);
    chip.type = "button";
    chip.dataset.tool = tool.key;
    chip.addEventListener("click", () => {
      const shown = chip.getAttribute("aria-pressed") !== "true";
      deps.showTool(tool.key, shown);
      chip.setAttribute("aria-pressed", String(shown));
    });
    row.append(chip);
    return chip;
  });
  const sync = (): void => {
    row.hidden = deps.toolMode.get() !== "custom";
    chips.forEach((chip, i) =>
      chip.setAttribute(
        "aria-pressed",
        String(deps.toolShown(deps.tools[i]!.key)),
      ),
    );
  };
  return [row, sync];
}

function fill(
  title: string,
  parts: readonly (HTMLElement | Synced)[],
  syncs: (() => void)[],
): HTMLElement | null {
  if (!parts.length) return null;
  const box = section(title);
  for (const part of parts) {
    if (part instanceof HTMLElement) box.append(part);
    else {
      box.append(part[0]);
      syncs.push(part[1]);
    }
  }
  return box;
}

interface Parts {
  readonly dialog: HTMLDialogElement;
  readonly measure: HTMLElement;
  readonly sync: () => void;
}

function sections(
  deps: SettingsDeps,
  measure: HTMLElement,
  syncs: (() => void)[],
): HTMLElement[] {
  const choices = (list: readonly Choice[]) => list.map(choiceField);
  const groups: [string, (HTMLElement | Synced)[]][] = [
    ["Горилогч", choices(deps.suggest)],
    [
      "Харагдах байдал",
      [
        ...choices(deps.look),
        fontField(deps),
        layoutField(measure),
        ...choices(deps.write),
      ],
    ],
    ["Гар", choices(deps.typing)],
    ["Шалгалт", choices(deps.checks)],
    ["Толь", [...choices(deps.dicts), dictLinks(deps)]],
    [
      "Доод цэс",
      [choiceField(deps.toolMode), toolChips(deps), choiceField(deps.toolFit)],
    ],
  ];
  return groups
    .map(([title, parts]) => fill(title, parts, syncs))
    .filter((box): box is HTMLElement => box !== null);
}

function bindClose(dialog: HTMLDialogElement, deps: SettingsDeps): void {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !dialog.open) return;
      if (otherModalOpen(dialog)) return;
      event.preventDefault();
      dialog.close();
    },
    true,
  );
  dialog.addEventListener("close", () => deps.mirrorLayout(null));
  document.addEventListener("focusin", (event) => {
    if (!dialog.open || otherModalOpen(dialog)) return;
    const target = event.target;
    if (target instanceof Node && dialog.contains(target)) return;
    focusFirst(dialog);
  });
}

function focusFirst(dialog: HTMLDialogElement): void {
  dialog.querySelector<HTMLElement>("input:checked, button")?.focus();
}

function build(deps: SettingsDeps): Parts {
  const dialog = element("dialog", "suggest-overlay dialog-overlay settings");
  dialog.setAttribute("aria-labelledby", "settingsTitle");
  const card = element("div", "suggest-card settings-card");
  const title = element("h2", "suggest-title", "Тохиргоо");
  title.id = "settingsTitle";
  const measure = element("div", "settings-measure");
  const syncs: (() => void)[] = [];
  card.append(title, ...sections(deps, measure, syncs));
  const actions = element("div", "suggest-actions");
  const close = smallButton("Хаах");
  close.addEventListener("click", () => dialog.close());
  actions.append(close);
  card.append(actions);
  dialog.append(card);
  bindClose(dialog, deps);
  document.body.append(dialog);
  return { dialog, measure, sync: () => syncs.forEach((sync) => sync()) };
}

export function isSettingsKey(event: KeyboardEvent): boolean {
  return (
    (event.ctrlKey || event.metaKey) &&
    !event.altKey &&
    !event.shiftKey &&
    event.code === "Comma"
  );
}

export interface Settings {
  readonly open: () => void;
  readonly sync: () => void;
}

export function initSettings(deps: SettingsDeps): Settings {
  let parts: Parts | null = null;
  const open = (): void => {
    parts ??= build(deps);
    parts.sync();
    deps.mirrorLayout(parts.measure);
    if (parts.dialog.open) return;
    parts.dialog.show();
    focusFirst(parts.dialog);
  };
  deps.button?.addEventListener("click", open);
  document.addEventListener("keydown", (event) => {
    if (!isSettingsKey(event)) return;
    event.preventDefault();
    open();
  });
  return { open, sync: () => parts?.sync() };
}
