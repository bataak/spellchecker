import { at, KEYS, readJson, writeJson, remove } from "../core/store.ts";
import { remoteChanges, swapOrigin } from "./editortext.ts";
import {
  emptyHistory,
  type Applied,
  undo,
  redo,
  record,
  rebaseHistory,
} from "./undomodel.ts";
import {
  type Stored,
  saveStored,
  dropStored,
  checksum,
  loadStored,
} from "./undostore.ts";

export interface UndoDeps {
  readonly editor: HTMLTextAreaElement;
  readonly slot: () => string;
}

export interface UndoControl {
  readonly baseline: () => void;
  readonly reset: () => void;
  readonly forget: (slot: string) => Promise<void>;
}

const SAVE_DELAY_MS = 1000;

function selectionOf(editor: HTMLTextAreaElement): [number, number] {
  return [editor.selectionStart, editor.selectionEnd];
}

function historyKey(event: KeyboardEvent): "undo" | "redo" | null {
  const mod = event.ctrlKey || event.metaKey;
  if (!mod || event.altKey || event.isComposing) return null;
  const key = event.key.toLowerCase();
  const isZ = key === "z" || event.code === "KeyZ";
  const isY = key === "y" || event.code === "KeyY";
  if (isZ && !event.shiftKey) return "undo";
  if ((isZ && event.shiftKey) || (isY && !event.shiftKey)) return "redo";
  return null;
}

function historyInput(event: InputEvent): "undo" | "redo" | null {
  if (event.inputType === "historyUndo") return "undo";
  if (event.inputType === "historyRedo") return "redo";
  return null;
}

function createSaver() {
  const memory = new Map<string, Stored>();
  const timers = new Map<string, number>();
  const pending = new Map<string, Stored>();
  const backupKey = (slot: string) => at(KEYS.undoPending, slot);
  function flush(slot: string): void {
    window.clearTimeout(timers.get(slot));
    timers.delete(slot);
    const entry = memory.get(slot);
    if (entry)
      void saveStored(entry).then((saved) => {
        if (!saved || pending.get(slot) !== entry) return;
        pending.delete(slot);
        remove(backupKey(slot));
      });
  }
  const flushAll = (): void => {
    for (const [slot, entry] of pending) writeJson(backupKey(slot), entry);
    for (const slot of timers.keys()) flush(slot);
  };
  window.addEventListener("pagehide", flushAll);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushAll();
  });
  return {
    cached(slot: string, expected: string): Stored | null {
      const current = memory.get(slot);
      if (current) return current;
      const entry = readJson(backupKey(slot)) as Stored | null;
      if (
        entry?.slot !== slot ||
        entry.sum !== expected ||
        !Array.isArray(entry.history?.undo) ||
        !Array.isArray(entry.history.redo)
      )
        return null;
      this.save(entry);
      return entry;
    },
    save(entry: Stored): void {
      memory.set(entry.slot, entry);
      pending.set(entry.slot, entry);
      window.clearTimeout(timers.get(entry.slot));
      timers.set(
        entry.slot,
        window.setTimeout(() => flush(entry.slot), SAVE_DELAY_MS),
      );
    },
    forget(slot: string): Promise<void> {
      window.clearTimeout(timers.get(slot));
      timers.delete(slot);
      memory.delete(slot);
      pending.delete(slot);
      remove(backupKey(slot));
      return dropStored(slot);
    },
  };
}

function bindHistoryKeys(
  editor: HTMLTextAreaElement,
  step: (kind: "undo" | "redo") => void,
  trackSelection: () => void,
): void {
  editor.addEventListener("beforeinput", (event) => {
    const kind = historyInput(event);
    if (!kind) return trackSelection();
    event.preventDefault();
    step(kind);
  });

  editor.addEventListener(
    "keydown",
    (event) => {
      const kind = historyKey(event);
      if (!kind) return;
      event.preventDefault();
      step(kind);
    },
    true,
  );
}

export function initUndoHistory(deps: UndoDeps): UndoControl {
  const { editor } = deps;
  let history = emptyHistory();
  let slot = deps.slot();
  let value = editor.value;
  let selection = selectionOf(editor);
  let composing = false;
  const saver = createSaver();
  let loadSeq = 0;

  const persist = (): void => {
    saver.save({ slot, history, sum: checksum(value), savedAt: Date.now() });
  };

  const restart = (): void => {
    slot = deps.slot();
    value = editor.value;
    selection = selectionOf(editor);
    history = emptyHistory();
  };

  const baseline = (): void => {
    restart();
    const seq = ++loadSeq;
    const expected = checksum(value);
    const current = saver.cached(slot, expected);
    if (current) {
      if (current.sum === expected) history = current.history;
      return;
    }
    void loadStored(slot).then((stored) => {
      if (seq !== loadSeq || stored?.sum !== expected) return;
      if (history.undo.length || history.redo.length) return;
      history = stored.history;
    });
  };

  const trackSelection = (): void => {
    if (!composing && document.activeElement === editor)
      selection = selectionOf(editor);
  };

  const apply = (result: Applied | null): void => {
    if (!result) return;
    history = result.history;
    editor.value = result.text;
    value = result.text;
    editor.setSelectionRange(result.selection[0], result.selection[1]);
    selection = result.selection;
    editor.dispatchEvent(
      new InputEvent("input", { bubbles: true, inputType: "historyUndo" }),
    );
    persist();
  };

  const step = (kind: "undo" | "redo"): void => {
    if (editor.readOnly) return;
    apply((kind === "undo" ? undo : redo)(editor.value, history));
  };

  const recordEdit = (): void => {
    const next = editor.value;
    const after = selectionOf(editor);
    history = record(history, value, next, selection, after, Date.now());
    value = next;
    selection = after;
    persist();
  };

  bindHistoryKeys(editor, step, trackSelection);

  editor.addEventListener("input", (event) => {
    const input = event as InputEvent;
    if (input.inputType === "historyUndo") return;
    const remote = remoteChanges(input);
    if (remote) {
      history = rebaseHistory(history, remote);
      value = editor.value;
      selection = selectionOf(editor);
      persist();
      return;
    }
    if (swapOrigin(input) !== null) {
      baseline();
      return;
    }
    if (!input.isComposing && !composing) recordEdit();
  });

  editor.addEventListener("compositionstart", () => {
    selection = selectionOf(editor);
    composing = true;
  });
  editor.addEventListener("compositionend", () => {
    composing = false;
    recordEdit();
  });

  const reset = (): void => {
    loadSeq++;
    restart();
    persist();
  };

  document.addEventListener("selectionchange", trackSelection);
  baseline();
  return { baseline, reset, forget: saver.forget };
}
