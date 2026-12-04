import { attempt } from "../core/attempt.ts";
import { isSeparatorInput } from "../ui/input.ts";
import { standardLetters } from "../lang/letters.ts";
import type { TextEdit } from "./tokenshift.ts";
import type { TextChange } from "./textdelta.ts";

export interface EditorTextDeps {
  readonly editor: HTMLTextAreaElement;
  readonly onEdit: () => void;
  readonly onReplace: () => void;
  readonly accept: (old: string, next: string) => boolean;
  readonly onReplaced: () => void;
}

export interface EditorText {
  readonly set: (newText: string, caret: number | null) => TextEdit | null;
  readonly insert: (text: string, start: number, end: number) => void;
  readonly programmatic: () => boolean;
}

export type SwapOrigin = "slot" | "project" | "office" | "restore";

export interface SwapOptions {
  readonly origin: SwapOrigin;
  readonly start?: number;
  readonly end?: number;
  readonly notify?: boolean;
}

const swapEvents = new WeakMap<Event, SwapOrigin>();
const swapHooks = new Set<(origin: SwapOrigin) => void>();

export function onSwap(hook: (origin: SwapOrigin) => void): () => void {
  swapHooks.add(hook);
  return () => swapHooks.delete(hook);
}

export function swapOrigin(event: Event): SwapOrigin | null {
  return swapEvents.get(event) ?? null;
}

const remoteEvents = new WeakMap<Event, readonly TextChange[]>();

export function remoteChanges(event: Event): readonly TextChange[] | null {
  return remoteEvents.get(event) ?? null;
}

export function applyRemote(
  editor: HTMLTextAreaElement,
  changes: readonly TextChange[],
): void {
  if (!changes.length) return;
  const scroll = editor.scrollTop;
  for (let i = changes.length - 1; i >= 0; i--) {
    const change = changes[i]!;
    editor.setRangeText(change.insert, change.from, change.to, "preserve");
  }
  editor.scrollTop = scroll;
  const event = new InputEvent("input", {
    bubbles: true,
    inputType: "insertReplacementText",
  });
  remoteEvents.set(event, changes);
  editor.dispatchEvent(event);
}

export function swapText(
  editor: HTMLTextAreaElement,
  text: string,
  options: SwapOptions,
): void {
  for (const hook of swapHooks) hook(options.origin);
  editor.value = "";
  editor.value = text;
  if (options.start !== undefined)
    editor.setSelectionRange(options.start, options.end ?? options.start);
  if (options.notify === false) return;
  const event = new InputEvent("input", {
    bubbles: true,
    inputType: "insertReplacementText",
  });
  swapEvents.set(event, options.origin);
  editor.dispatchEvent(event);
}

export function patchText(
  editor: HTMLTextAreaElement,
  text: string,
  origin: SwapOrigin,
): void {
  const old = editor.value;
  if (old === text) return;
  let head = 0;
  const shortest = Math.min(old.length, text.length);
  while (head < shortest && old[head] === text[head]) head++;
  let tail = 0;
  while (
    tail < shortest - head &&
    old[old.length - 1 - tail] === text[text.length - 1 - tail]
  )
    tail++;
  const scroll = editor.scrollTop;
  for (const hook of swapHooks) hook(origin);
  editor.setRangeText(
    text.slice(head, text.length - tail),
    head,
    old.length - tail,
    "preserve",
  );
  editor.scrollTop = scroll;
  const event = new InputEvent("input", {
    bubbles: true,
    inputType: "insertReplacementText",
  });
  swapEvents.set(event, origin);
  editor.dispatchEvent(event);
}

export function replaceRange(
  editor: HTMLTextAreaElement | HTMLInputElement,
  from: number,
  to: number,
  text: string,
): boolean {
  if (from === to && text === "") return true;
  editor.setSelectionRange(from, to);
  const ok = attempt(
    () =>
      text === ""
        ? document.execCommand("delete", false)
        : document.execCommand("insertText", false, text),
    false,
  );
  if (ok) return true;
  editor.setRangeText(text, from, to, "end");
  return false;
}

export function pasteComposed(
  editor: HTMLTextAreaElement,
  event: ClipboardEvent,
): boolean {
  const data = event.clipboardData;
  if (editor.readOnly || event.defaultPrevented) return false;
  if (!data || data.files.length) return false;
  const text = data.getData("text");
  const composed = standardLetters(text);
  if (composed === text) return false;
  event.preventDefault();
  if (
    !replaceRange(editor, editor.selectionStart, editor.selectionEnd, composed)
  )
    editor.dispatchEvent(
      new InputEvent("input", {
        bubbles: true,
        inputType: "insertFromPaste",
        data: composed,
      }),
    );
  return true;
}

const BULK_CHARS = 65_536;
const BULK_LINES = 500;

function isBulk(text: string): boolean {
  if (text.length > BULK_CHARS) return true;
  let lines = 0;
  for (let i = text.indexOf("\n"); i !== -1; i = text.indexOf("\n", i + 1))
    if (++lines > BULK_LINES) return true;
  return false;
}

function replaceBulk(
  editor: HTMLTextAreaElement,
  from: number,
  to: number,
  text: string,
): void {
  editor.setRangeText(text, from, to, "end");
  editor.dispatchEvent(
    new InputEvent("input", {
      bubbles: true,
      inputType: "insertReplacementText",
    }),
  );
}

const TRAILING_WORD = /[\p{L}\p{M}]+$/u;
const WORD_REACH = 256;

export function composeTypedWord(
  editor: HTMLTextAreaElement,
  event: InputEvent,
): boolean {
  if (editor.readOnly || event.isComposing || !isSeparatorInput(event))
    return false;
  if (event.inputType.startsWith("insertFrom")) return false;
  const caret = editor.selectionStart;
  if (caret !== editor.selectionEnd) return false;
  const typed =
    event.inputType === "insertText" ? (event.data?.length ?? 0) : 1;
  const end = caret - typed;
  if (end <= 0) return false;
  const word = TRAILING_WORD.exec(
    editor.value.slice(Math.max(0, end - WORD_REACH), end),
  )?.[0];
  if (!word) return false;
  const composed = standardLetters(word);
  if (composed === word) return false;
  replaceRange(editor, end - word.length, end, composed);
  const next = caret - word.length + composed.length;
  editor.setSelectionRange(next, next);
  return true;
}

export function composeDropped(
  editor: HTMLTextAreaElement,
  event: InputEvent,
): boolean {
  if (editor.readOnly || event.inputType !== "insertFromDrop") return false;
  let start = editor.selectionStart;
  const end = editor.selectionEnd;
  const collapsed = start === end;
  if (collapsed) {
    const data = (
      event.data ?? event.dataTransfer?.getData("text/plain")
    )?.replace(/\r\n?/g, "\n");
    if (!data || !editor.value.slice(0, end).endsWith(data)) return false;
    start -= data.length;
  }
  const dropped = editor.value.slice(start, end);
  const composed = standardLetters(dropped);
  if (composed === dropped) return false;
  replaceRange(editor, start, end, composed);
  const after = start + composed.length;
  editor.setSelectionRange(collapsed ? after : start, after);
  return true;
}

export function initEditorText(deps: EditorTextDeps): EditorText {
  const { editor } = deps;
  let programmaticEdit = false;

  function programmatic(edit: () => void): void {
    const before = editor.value;
    let announced = false;
    const heard = (): void => {
      announced = true;
    };
    editor.addEventListener("input", heard);
    programmaticEdit = true;
    try {
      edit();
      if (!announced && editor.value !== before)
        editor.dispatchEvent(
          new InputEvent("input", {
            bubbles: true,
            inputType: "insertReplacementText",
          }),
        );
    } finally {
      programmaticEdit = false;
      editor.removeEventListener("input", heard);
    }
  }

  function set(newText: string, caret: number | null): TextEdit | null {
    deps.onEdit();
    deps.onReplace();
    const old = editor.value;
    if (old !== newText && !deps.accept(old, newText)) return null;
    editor.focus({ preventScroll: true });
    if (old === newText) {
      if (caret != null) {
        editor.setSelectionRange(caret, caret);
      }
      return null;
    }
    let commonPrefixLen = 0;
    const minLen = Math.min(old.length, newText.length);
    while (
      commonPrefixLen < minLen &&
      old.charCodeAt(commonPrefixLen) === newText.charCodeAt(commonPrefixLen)
    )
      commonPrefixLen++;
    let commonSuffixLen = 0;
    while (
      commonSuffixLen < minLen - commonPrefixLen &&
      old.charCodeAt(old.length - 1 - commonSuffixLen) ===
        newText.charCodeAt(newText.length - 1 - commonSuffixLen)
    )
      commonSuffixLen++;
    const oldEnd = old.length - commonSuffixLen;
    const slice = newText.slice(
      commonPrefixLen,
      newText.length - commonSuffixLen,
    );
    programmatic(() => {
      if (isBulk(slice)) replaceBulk(editor, commonPrefixLen, oldEnd, slice);
      else replaceRange(editor, commonPrefixLen, oldEnd, slice);
      if (editor.value !== newText) editor.value = newText;
    });
    if (caret != null) {
      editor.setSelectionRange(caret, caret);
    }
    deps.onReplaced();
    return {
      start: commonPrefixLen,
      oldEnd,
      newEnd: newText.length - commonSuffixLen,
    };
  }

  function insert(text: string, start: number, end: number): void {
    deps.onEdit();
    editor.focus({ preventScroll: true });
    programmatic(() => {
      if (isBulk(text)) replaceBulk(editor, start, end, text);
      else replaceRange(editor, start, end, text);
    });
    deps.onReplaced();
  }

  return { set, insert, programmatic: () => programmaticEdit };
}
