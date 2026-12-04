import { replaceRange } from "./editortext.ts";
import { KEYS, read, remove, write } from "../core/store.ts";
import { prefOn } from "../core/prefs.ts";

export type Layout = "mn" | "en";

type KeyMap = Readonly<Record<string, readonly [string, string]>>;

const MN: KeyMap = {
  Backquote: ["=", "+"],
  Digit1: ["1", "№"],
  Digit2: ["2", "-"],
  Digit3: ["3", '"'],
  Digit4: ["4", "₮"],
  Digit5: ["5", ":"],
  Digit6: ["6", "."],
  Digit7: ["7", "_"],
  Digit8: ["8", ","],
  Digit9: ["9", "%"],
  Digit0: ["0", "?"],
  Minus: ["е", "Е"],
  Equal: ["щ", "Щ"],
  KeyQ: ["ф", "Ф"],
  KeyW: ["ц", "Ц"],
  KeyE: ["у", "У"],
  KeyR: ["ж", "Ж"],
  KeyT: ["э", "Э"],
  KeyY: ["н", "Н"],
  KeyU: ["г", "Г"],
  KeyI: ["ш", "Ш"],
  KeyO: ["ү", "Ү"],
  KeyP: ["з", "З"],
  BracketLeft: ["к", "К"],
  BracketRight: ["ъ", "Ъ"],
  KeyA: ["й", "Й"],
  KeyS: ["ы", "Ы"],
  KeyD: ["б", "Б"],
  KeyF: ["ө", "Ө"],
  KeyG: ["а", "А"],
  KeyH: ["х", "Х"],
  KeyJ: ["р", "Р"],
  KeyK: ["о", "О"],
  KeyL: ["л", "Л"],
  Semicolon: ["д", "Д"],
  Quote: ["п", "П"],
  Backslash: ["!", "|"],
  IntlBackslash: ["(", ")"],
  KeyZ: ["я", "Я"],
  KeyX: ["ч", "Ч"],
  KeyC: ["ё", "Ё"],
  KeyV: ["с", "С"],
  KeyB: ["м", "М"],
  KeyN: ["и", "И"],
  KeyM: ["т", "Т"],
  Comma: ["ь", "Ь"],
  Period: ["в", "В"],
  Slash: ["ю", "Ю"],
};

const EN: KeyMap = {
  Backquote: ["`", "~"],
  Digit1: ["1", "!"],
  Digit2: ["2", "@"],
  Digit3: ["3", "#"],
  Digit4: ["4", "$"],
  Digit5: ["5", "%"],
  Digit6: ["6", "^"],
  Digit7: ["7", "&"],
  Digit8: ["8", "*"],
  Digit9: ["9", "("],
  Digit0: ["0", ")"],
  Minus: ["-", "_"],
  Equal: ["=", "+"],
  BracketLeft: ["[", "{"],
  BracketRight: ["]", "}"],
  Semicolon: [";", ":"],
  Quote: ["'", '"'],
  Backslash: ["\\", "|"],
  IntlBackslash: ["\\", "|"],
  Comma: [",", "<"],
  Period: [".", ">"],
  Slash: ["/", "?"],
  ...Object.fromEntries(
    [..."abcdefghijklmnopqrstuvwxyz"].map((letter) => [
      "Key" + letter.toUpperCase(),
      [letter, letter.toUpperCase()],
    ]),
  ),
};

const MAPS: Readonly<Record<Layout, KeyMap>> = { mn: MN, en: EN };
const LETTER = /\p{L}/u;
const BADGE_MS = 1100;

export function mapKey(
  layout: Layout,
  code: string,
  shift: boolean,
  capsLock: boolean,
): string | null {
  const pair = MAPS[layout][code];
  if (!pair) return null;
  const [plain, shifted] = pair;
  const letter = LETTER.test(plain) && plain !== shifted;
  return shift !== (letter && capsLock) ? shifted : plain;
}

export function systemLayout(keyQ: string): Layout {
  return keyQ.toLowerCase() === MN.KeyQ![0] ? "mn" : "en";
}

export function otherLayout(system: Layout | null): Layout {
  return system === "mn" ? "en" : "mn";
}

export function toggleStep(
  forced: Layout | null,
  system: Layout | null,
  streak: number,
): { layout: Layout | null; streak: number } {
  if (streak >= 2) return { layout: null, streak: 0 };
  const layout = forced ? (forced === "mn" ? "en" : "mn") : otherLayout(system);
  return { layout, streak: streak + 1 };
}

const MODIFIERS = new Set(["Control", "Shift", "Alt", "Meta", "AltGraph"]);

function loadForced(): Layout | null {
  const value = read(KEYS.keyboardLayout);
  return value === "mn" || value === "en" ? value : null;
}

function saveForced(layout: Layout | null): void {
  if (layout) write(KEYS.keyboardLayout, layout);
  else remove(KEYS.keyboardLayout);
}

const MIRROR_STYLES = [
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
  "borderStyle",
  "fontFamily",
  "fontSize",
  "fontWeight",
  "fontStyle",
  "fontVariant",
  "fontStretch",
  "fontKerning",
  "letterSpacing",
  "wordSpacing",
  "lineHeight",
  "textTransform",
  "textIndent",
  "tabSize",
  "whiteSpace",
  "overflowWrap",
  "wordBreak",
] as const;

export function caretPoint(editor: HTMLTextAreaElement): {
  x: number;
  y: number;
  height: number;
} {
  const style = getComputedStyle(editor);
  const mirror = document.createElement("div");
  for (const name of MIRROR_STYLES) mirror.style[name] = style[name];
  mirror.style.position = "absolute";
  mirror.style.visibility = "hidden";
  mirror.style.top = "0";
  mirror.style.left = "0";
  mirror.style.boxSizing = "border-box";
  mirror.style.width = editor.clientWidth + editor.clientLeft * 2 + "px";
  mirror.style.overflow = "hidden";
  const offset = editor.selectionStart;
  mirror.textContent = editor.value.slice(0, offset);
  const marker = document.createElement("span");
  marker.textContent = editor.value.slice(offset, offset + 1) || ".";
  mirror.append(marker);
  document.body.append(mirror);
  const box = editor.getBoundingClientRect();
  const point = {
    x: box.left + marker.offsetLeft - editor.scrollLeft,
    y: box.top + marker.offsetTop - editor.scrollTop,
    height: marker.offsetHeight,
  };
  mirror.remove();
  return point;
}

export interface KeyboardLayoutDeps {
  readonly editor: HTMLTextAreaElement;
  readonly status: HTMLElement;
}

export interface KeyboardLayout {
  attach: (field: HTMLInputElement) => void;
  forced: () => Layout | null;
  force: (layout: Layout | null) => void;
}

type Field = HTMLTextAreaElement | HTMLInputElement;

function activeInput(fields: ReadonlySet<Field>): HTMLInputElement | null {
  const active = document.activeElement;
  return active instanceof HTMLInputElement && fields.has(active)
    ? active
    : null;
}

function isToggle(event: KeyboardEvent): boolean {
  return (
    event.code === "Backslash" &&
    event.ctrlKey &&
    !event.altKey &&
    !event.metaKey &&
    !event.shiftKey
  );
}

function typeMapped(event: KeyboardEvent, field: Field, layout: Layout): void {
  if (event.ctrlKey || event.metaKey || event.altKey || field.readOnly) return;
  const text = mapKey(
    layout,
    event.code,
    event.shiftKey,
    event.getModifierState("CapsLock"),
  );
  if (text === null) return;
  event.preventDefault();
  const before = new InputEvent("beforeinput", {
    inputType: "insertText",
    data: text,
    bubbles: true,
    cancelable: true,
  });
  if (!field.dispatchEvent(before)) return;
  const start = field.selectionStart ?? field.value.length;
  const end = field.selectionEnd ?? start;
  if (!replaceRange(field, start, end, text))
    field.dispatchEvent(new Event("input", { bubbles: true }));
}

const label = (layout: Layout): string => (layout === "mn" ? "MN" : "EN");

const describe = (layout: Layout): string =>
  layout === "mn" ? "Монгол гарын байрлал" : "US keyboard layout";

function anchorPoint(field: Field): { x: number; y: number; height: number } {
  if (field instanceof HTMLTextAreaElement) return caretPoint(field);
  const box = field.getBoundingClientRect();
  return { x: box.left, y: box.top, height: box.height };
}

function createBadge() {
  const badge = document.createElement("div");
  badge.className = "layout-badge";
  badge.setAttribute("aria-live", "polite");
  badge.hidden = true;
  document.body.append(badge);
  let timer = 0;
  let frame = 0;
  const place = (field: Field): void => {
    const caret = anchorPoint(field);
    badge.style.left = caret.x + 4 + "px";
    badge.style.top = caret.y + caret.height + 2 + "px";
  };
  return {
    show(layout: Layout, field: Field): void {
      badge.textContent = label(layout);
      badge.dataset.layout = layout;
      place(field);
      badge.hidden = false;
      badge.classList.remove("layout-badge-out");
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        badge.classList.add("layout-badge-out");
        timer = window.setTimeout(() => {
          badge.hidden = true;
        }, 200);
      }, BADGE_MS);
    },
    follow(field: Field): void {
      if (badge.hidden) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!badge.hidden) place(field);
      });
    },
    hide(): void {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      badge.hidden = true;
    },
  };
}

function detectSystem(found: (layout: Layout) => void): void {
  const navKeyboard = (
    navigator as {
      keyboard?: { getLayoutMap?: () => Promise<Map<string, string>> };
    }
  ).keyboard;
  void navKeyboard
    ?.getLayoutMap?.()
    .then((map) => {
      const q = map.get("KeyQ");
      if (q) found(systemLayout(q));
    })
    .catch(() => undefined);
}

export function initKeyboardLayout(deps: KeyboardLayoutDeps): KeyboardLayout {
  const { editor } = deps;
  if (!window.matchMedia("(pointer: fine)").matches)
    return { attach: () => {}, forced: () => null, force: () => {} };
  const fields = new Set<Field>([editor]);

  let forced = loadForced();
  let system: Layout | null = null;
  let streak = 0;

  detectSystem((layout) => {
    system = layout;
  });

  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "layout-chip";
  chip.addEventListener("mousedown", (event) => {
    event.preventDefault();
    if (activeInput(fields)) event.stopPropagation();
  });
  chip.addEventListener("click", () => {
    streak = 0;
    setForced(null, activeInput(fields) ?? editor);
  });
  deps.status.after(chip);

  const badge = createBadge();

  const sync = (): void => {
    chip.hidden = forced === null;
    chip.textContent = forced ? label(forced) : "";
    chip.dataset.layout = forced ?? "";
    const hint = forced
      ? describe(forced) + ". Дарвал системийн гарын байрлал уруу буцна"
      : "";
    chip.title = hint;
    chip.setAttribute("aria-label", hint);
    for (const field of fields) {
      if (field !== editor && !field.isConnected) {
        fields.delete(field);
        continue;
      }
      field.classList.toggle("layout-forced", forced !== null);
      if (forced) field.dataset.layout = forced;
      else delete field.dataset.layout;
    }
  };

  const setForced = (next: Layout | null, field: Field): void => {
    forced = next;
    saveForced(forced);
    sync();
    if (forced) badge.show(forced, field);
    else badge.hide();
    field.focus({ preventScroll: true });
  };

  const toggle = (event: KeyboardEvent, field: Field): void => {
    event.preventDefault();
    event.stopPropagation();
    if (event.repeat) return;
    const step = toggleStep(forced, system, streak);
    streak = step.streak;
    setForced(step.layout, field);
  };

  const learnSystem = (event: KeyboardEvent): void => {
    if (system === null && event.code === "KeyQ" && event.key.length === 1)
      system = systemLayout(event.key);
  };

  const listen = (field: Field): void => {
    const target: HTMLElement = field;
    target.addEventListener(
      "keydown",
      (event) => {
        if (event.isComposing) return;
        if (isToggle(event) && prefOn("layoutKey")) {
          toggle(event, field);
          return;
        }
        if (!MODIFIERS.has(event.key)) streak = 0;
        badge.follow(field);
        if (!forced) learnSystem(event);
        else typeMapped(event, field, forced);
      },
      true,
    );
  };

  listen(editor);
  sync();

  return {
    attach: (field) => {
      fields.add(field);
      listen(field);
      sync();
    },
    forced: () => forced,
    force: (layout) => {
      streak = 0;
      forced = layout;
      saveForced(forced);
      sync();
    },
  };
}
