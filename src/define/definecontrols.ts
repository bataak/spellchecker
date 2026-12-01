import { html, trustedHtml } from "../core/htmlutil.ts";
import type { Html } from "../core/htmlutil.ts";
import type { Backdrop } from "../editor/backdrop.ts";
import type { DefDock } from "./defdock.ts";
import type { DefTip } from "./deftip.ts";
import { createDictManager } from "../spell/dictmanager.ts";
import { isTouch } from "../ui/input.ts";
import type { Popover } from "./popover.ts";
import { isLookupKey, wordAt, type WordSpan } from "../spell/lookup.ts";
import type { DictLibrary, WordDefiner } from "../spell/spellchecker.ts";
import type { Token } from "../spell/textcheck.ts";

const WORD_CHAR = /[\p{L}\p{M}\p{N}]/u;
const LATIN_WORD = /\p{Script=Latin}/u;
const ENGLISH_REMIND_MS = 60000;
const LONG_PRESS_MS = 550;
const NO_DICT_MESSAGE = trustedHtml(
  "Толь нэмэхийн тулд Shift товчийг Үгийн тайлбар харах товчтой хамт дарна уу",
);
const NO_DICT_TOUCH_MESSAGE = trustedHtml(
  "Толь нэмэхийн тулд Үгийн тайлбар харах товчийг удаан дарна уу",
);

function isDictManagerKey(event: KeyboardEvent): boolean {
  return (
    (event.ctrlKey || event.metaKey) &&
    event.shiftKey &&
    event.altKey &&
    event.code === "Space"
  );
}

const HOVER_KEYS = new Set(["Control", "Meta", "Shift"]);

export function isHoverDefineKey(e: {
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}): boolean {
  return (e.ctrlKey || e.metaKey) && e.shiftKey && !e.altKey;
}

export function selectedWord(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  latin: boolean,
): WordSpan | null {
  if (selectionStart === selectionEnd)
    return wordAt(value, selectionStart, latin);
  let start = selectionStart;
  let end = selectionEnd;
  while (start < end && !WORD_CHAR.test(value.charAt(start))) start++;
  while (end > start && !WORD_CHAR.test(value.charAt(end - 1))) end--;
  if (start >= end) return null;
  const span = wordAt(value, start, latin);
  return span && span.start <= start && span.end >= end ? span : null;
}

export interface DefineControlsDeps {
  readonly editor: HTMLTextAreaElement;
  readonly button: HTMLButtonElement | null;
  readonly backdrop: Backdrop;
  readonly checker: WordDefiner & DictLibrary;
  readonly defTip: DefTip;
  readonly defDock: DefDock;
  readonly pop: Popover;
  readonly holdStatus: (markup: Html, ms?: number, animate?: boolean) => void;
  readonly englishEnabled: () => ReadonlySet<string>;
  readonly errorAtCaret: () => Token | null;
  readonly showErrorPopover: (token: Token) => void;
}

function englishReminder(
  checker: Pick<WordDefiner, "loadedIds">,
  englishEnabled: () => ReadonlySet<string>,
  holdStatus: DefineControlsDeps["holdStatus"],
): (word: string) => void {
  let remindedAt = -Infinity;
  return (word) => {
    if (!LATIN_WORD.test(word)) return;
    const enabled = englishEnabled();
    const loaded = checker.loadedIds.some(
      (id) => id.startsWith("en") && enabled.has(id),
    );
    if (loaded) return;
    const now = performance.now();
    if (now - remindedAt < ENGLISH_REMIND_MS) return;
    remindedAt = now;
    holdStatus(
      html`Англи үгийн үндсийг танихын тулд англи толийг асаана уу
      (${/mac|iphone|ipad/i.test(navigator.platform) ? html`⌘⇧L` : html`Ctrl+Shift+L`})`,
      6000,
      false,
    );
  };
}

function defineTitle(mac: boolean): string {
  const mod = mac ? "⌘" : "Ctrl";
  return [
    "Үгийн тайлбар харах",
    `${mod}+Shift+Space эсвэл F2: заагч байгаа үгийн тайлбар`,
    `${mod}+Shift: дарсан чигтээ үгэн дээр аваачихад тайлбар`,
    `Shift+дарах эсвэл ${mod}+Shift+Alt+Space: тайлбар толь нэмэх`,
  ].join("\n");
}

function trackLongPress(button: HTMLElement): () => boolean {
  let pressTimer: ReturnType<typeof setTimeout> | undefined;
  let pressArmed = false;
  button.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") return;
    pressArmed = false;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => {
      pressArmed = true;
    }, LONG_PRESS_MS);
  });
  button.addEventListener("pointerup", () => clearTimeout(pressTimer));
  for (const type of ["pointercancel", "pointerleave"])
    button.addEventListener(type, (event) => {
      clearTimeout(pressTimer);
      if (type === "pointercancel" || (event as PointerEvent).buttons)
        pressArmed = false;
    });
  button.addEventListener("contextmenu", (event) => event.preventDefault());
  return () => {
    const armed = pressArmed;
    pressArmed = false;
    return armed;
  };
}

function wordAtPoint(
  editor: HTMLTextAreaElement,
  backdrop: Backdrop,
  x: number,
  y: number,
  latin: boolean,
): WordSpan | null {
  const offset = backdrop.offsetAtPoint(x, y);
  if (offset === null) return null;
  const span = wordAt(editor.value, offset, latin);
  const rect = span && backdrop.rangeRectAt(span.start, span.end);
  if (!rect) return null;
  if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom)
    return null;
  return span;
}

function initHoverDefine(
  deps: DefineControlsDeps,
  latinLookup: () => boolean,
  showDefinition: (span: WordSpan, x?: number) => void,
): void {
  const { editor, backdrop, defTip, defDock } = deps;
  let hoverPoint: { x: number; y: number } | null = null;
  let hoverSpan: WordSpan | null = null;
  let hoverFrame = 0;

  const defineAtPoint = (x: number, y: number): void => {
    const span = wordAtPoint(editor, backdrop, x, y, latinLookup());
    if (!span) {
      hoverSpan = null;
      defTip.hideWordTip();
      return;
    }
    if (hoverSpan?.start === span.start && hoverSpan.end === span.end) return;
    hoverSpan = span;
    showDefinition(span, x);
  };

  editor.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const always = (defDock.body() || defTip.pinned()) && !defTip.paused();
    if (always && e.shiftKey) return;
    hoverPoint = { x: e.clientX, y: e.clientY };
    if (e.buttons !== 0 || !(isHoverDefineKey(e) || always)) {
      hoverSpan = null;
      return;
    }
    if (hoverFrame) return;
    hoverFrame = requestAnimationFrame(() => {
      hoverFrame = 0;
      if (hoverPoint) defineAtPoint(hoverPoint.x, hoverPoint.y);
    });
  });

  editor.addEventListener("pointerleave", () => {
    hoverPoint = null;
    hoverSpan = null;
  });

  document.addEventListener("keydown", (e) => {
    if (e.repeat || !HOVER_KEYS.has(e.key)) return;
    if (!hoverPoint || !isHoverDefineKey(e)) return;
    hoverSpan = null;
    defineAtPoint(hoverPoint.x, hoverPoint.y);
  });
}

export function initDefineControls(deps: DefineControlsDeps): {
  manageDicts: () => Promise<void>;
} {
  const { editor, checker, defTip, pop, holdStatus } = deps;

  let latinDicts: boolean | null = null;
  checker.onDictScripts((latin) => {
    latinDicts = latin;
  });
  const latinLookup = (): boolean => latinDicts !== false;

  const remindEnglish = englishReminder(
    checker,
    deps.englishEnabled,
    holdStatus,
  );

  const showDefinition = (span: WordSpan, x?: number): void => {
    void defTip
      .showWordDefinition(span, x)
      .then(() => remindEnglish(span.word));
  };

  const wordForLookup = (): WordSpan | null =>
    selectedWord(
      editor.value,
      editor.selectionStart,
      editor.selectionEnd,
      latinLookup(),
    );

  const dictManager = createDictManager({
    list: () => checker.listDicts(),
    reload: () => checker.reloadDicts(),
    reorder: () => checker.reorderDicts(),
    changed: () => defTip.resetDefinitions(),
    status: (message) => holdStatus(message, 5000, false),
  });
  const manageDicts = (): Promise<void> => dictManager.open();

  const defineBtn = deps.button;
  const longPressed = defineBtn ? trackLongPress(defineBtn) : () => false;
  if (defineBtn && !isTouch())
    defineBtn.title = defineTitle(/mac|iphone|ipad/i.test(navigator.platform));

  defineBtn?.addEventListener("click", async (event) => {
    if (longPressed() || event.shiftKey || event.ctrlKey || event.metaKey) {
      void manageDicts();
      return;
    }
    const caretToken = deps.errorAtCaret();
    if (caretToken) {
      deps.showErrorPopover(caretToken);
      return;
    }
    const span = wordForLookup();
    if (!span) {
      holdStatus(
        html`Тайлбар харах үг дээрээ товшоод дахин дарна уу`,
        3000,
        false,
      );
      return;
    }
    const definition = await defTip.definitionFor(
      editor.value.slice(span.start, span.end),
    );
    if (definition.dicts === 0) {
      holdStatus(
        isTouch() ? NO_DICT_TOUCH_MESSAGE : NO_DICT_MESSAGE,
        6000,
        false,
      );
      return;
    }
    if (isTouch()) void pop.openWordPanel(span);
    else showDefinition(span);
  });

  editor.addEventListener("keydown", (e) => {
    if (!e.isComposing && isDictManagerKey(e)) {
      e.preventDefault();
      void manageDicts();
      return;
    }
    if (e.isComposing || !isLookupKey(e)) return;
    const caretToken = deps.errorAtCaret();
    if (caretToken) {
      e.preventDefault();
      deps.showErrorPopover(caretToken);
      return;
    }
    const span = wordForLookup();
    if (!span) return;
    e.preventDefault();
    showDefinition(span);
  });

  initHoverDefine(deps, latinLookup, showDefinition);
  return { manageDicts };
}
