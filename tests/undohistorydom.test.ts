import "fake-indexeddb/auto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { installDom } from "./helpers/dom.ts";

const dom = installDom();
const { initUndoHistory } = await import("../src/editor/undohistory.ts");
const { pruneHistories, storedHistoryTexts } =
  await import("../src/editor/undostore.ts");
const { applyRemote, swapText, initEditorText } =
  await import("../src/editor/editortext.ts");

test.after(() => dom.close());

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

function editorWith(text: string): HTMLTextAreaElement {
  const editor = document.createElement("textarea");
  document.body.appendChild(editor);
  editor.value = text;
  editor.setSelectionRange(text.length, text.length);
  return editor;
}

function type(editor: HTMLTextAreaElement, chunk: string): void {
  const at = editor.value.length;
  editor.value += chunk;
  editor.setSelectionRange(at + chunk.length, at + chunk.length);
  editor.dispatchEvent(
    new InputEvent("input", { bubbles: true, inputType: "insertText" }),
  );
}

function key(editor: HTMLTextAreaElement, name: string, shift = false): void {
  editor.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: name,
      ctrlKey: true,
      shiftKey: shift,
      bubbles: true,
    }),
  );
}

test("Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z засварыг буцааж, дахин хийнэ", () => {
  const editor = editorWith("");
  initUndoHistory({ editor, slot: () => "keys" });
  type(editor, "Сайн");
  type(editor, " байна\n");
  key(editor, "z");
  assert.equal(editor.value, "Сайн");
  key(editor, "y");
  assert.equal(editor.value, "Сайн байна\n");
  key(editor, "z");
  key(editor, "z", true);
  assert.equal(editor.value, "Сайн байна\n");
  key(editor, "x");
  assert.equal(editor.value, "Сайн байна\n");
});

test("хөтчийн historyUndo оролтыг өөрийн түүхээр гүйцэтгэнэ", () => {
  const editor = editorWith("");
  initUndoHistory({ editor, slot: () => "input" });
  type(editor, "нэг\n");
  const event = new InputEvent("beforeinput", {
    bubbles: true,
    cancelable: true,
    inputType: "historyUndo",
  });
  editor.dispatchEvent(event);
  assert.equal(event.defaultPrevented, true);
  assert.equal(editor.value, "");
  editor.dispatchEvent(
    new InputEvent("beforeinput", { bubbles: true, inputType: "historyRedo" }),
  );
  assert.equal(editor.value, "нэг\n");
});

test("зөвхөн уншихад түгжигдсэн засварлагчид Ctrl+Z, Ctrl+Y юу ч өөрчлөхгүй", () => {
  const editor = editorWith("");
  initUndoHistory({ editor, slot: () => "locked" });
  type(editor, "Бичвэр\n");
  key(editor, "z");
  type(editor, "Шинэ\n");
  editor.readOnly = true;
  key(editor, "z");
  assert.equal(editor.value, "Шинэ\n");
  key(editor, "y");
  assert.equal(editor.value, "Шинэ\n");
  editor.readOnly = false;
  key(editor, "z");
  assert.equal(editor.value, "");
});

test("бусдын засвар түүхийг шилжүүлж, өөрийн засвар л буцна", () => {
  const editor = editorWith("");
  initUndoHistory({ editor, slot: () => "remote" });
  type(editor, "абв\n");
  applyRemote(editor, [{ from: 4, to: 4, insert: "X" }]);
  assert.equal(editor.value, "абв\nX");
  key(editor, "z");
  assert.equal(editor.value, "X");
});

test("түүх хадгалагдаж, ижил бичвэртэй слот дахин нээхэд сэргэнэ", async () => {
  const first = editorWith("");
  const control = initUndoHistory({ editor: first, slot: () => "saved" });
  type(first, "хадгалах\n");
  await wait(1200);
  assert.ok((await storedHistoryTexts()).includes("хадгалах\n"));
  const second = editorWith("хадгалах\n");
  initUndoHistory({ editor: second, slot: () => "saved" });
  await wait(50);
  key(second, "z");
  assert.equal(second.value, "");
  await control.forget("saved");
  assert.equal((await storedHistoryTexts()).includes("хадгалах\n"), false);
});

test("слот солиход тухайн слотын түүх ачаалагдаж, reset нь цэвэрлэнэ", () => {
  const editor = editorWith("");
  let slot = "a";
  const control = initUndoHistory({ editor, slot: () => slot });
  type(editor, "А слот\n");
  slot = "b";
  swapText(editor, "", { origin: "slot" });
  type(editor, "Б\n");
  slot = "a";
  swapText(editor, "А слот\n", { origin: "slot" });
  key(editor, "z");
  assert.equal(editor.value, "");
  control.reset();
  key(editor, "y");
  assert.equal(editor.value, "");
});

test("хуучирсан болон хэрэггүй слотын түүхийг цэвэрлэнэ", async () => {
  const editor = editorWith("");
  initUndoHistory({ editor, slot: () => "file-old" });
  type(editor, "хуучин\n");
  await wait(1200);
  const dropped = await pruneHistories({
    files: new Set(),
    project: null,
    now: Date.now(),
  });
  assert.ok(dropped >= 1);
  assert.equal((await storedHistoryTexts()).includes("хуучин\n"), false);
});

test("их хэмжээний бичвэрийг execCommand-гүй оруулж, Ctrl+Z-оор буцаана", () => {
  const editor = editorWith("эхлэл\n");
  initUndoHistory({ editor, slot: () => "bulk" });
  const text = initEditorText({
    editor,
    onEdit: () => {},
    onReplace: () => {},
    accept: () => true,
    onReplaced: () => {},
  });
  const commands: string[] = [];
  const saved = document.execCommand;
  document.execCommand = (cmd: string) => {
    commands.push(cmd);
    return false;
  };
  const big = "мөр\n".repeat(600);
  try {
    text.insert(big, 6, 6);
    text.set("эхлэл\n" + big + big, null);
  } finally {
    document.execCommand = saved;
  }
  assert.deepEqual(commands, []);
  assert.equal(editor.value, "эхлэл\n" + big + big);
  key(editor, "z");
  assert.equal(editor.value, "эхлэл\n" + big);
  key(editor, "z");
  assert.equal(editor.value, "эхлэл\n");
});

test("execCommand ажиллахгүй үед цэвэрлэсэн бичвэрийг Ctrl+Z-оор сэргээнэ", () => {
  const editor = editorWith("бичвэр\nнэмсэн үгс");
  initUndoHistory({ editor, slot: () => "hidden-clear" });
  const text = initEditorText({
    editor,
    onEdit: () => {},
    onReplace: () => {},
    accept: () => true,
    onReplaced: () => {},
  });
  const saved = document.execCommand;
  document.execCommand = () => false;
  try {
    text.set("", 0);
  } finally {
    document.execCommand = saved;
  }
  assert.equal(editor.value, "");
  key(editor, "z");
  assert.equal(editor.value, "бичвэр\nнэмсэн үгс");
});

test("хуудас нуугдахад хүлээгдэж буй undo түүхийг шууд хадгална", async () => {
  const { loadStored } = await import("../src/editor/undostore.ts");
  const editor = editorWith("First sentence.");
  initUndoHistory({ editor, slot: () => "hide-flush" });
  type(editor, " Revised.");
  assert.equal(await loadStored("hide-flush"), null);
  window.dispatchEvent(new Event("pagehide"));
  await wait(50);
  const stored = await loadStored("hide-flush");
  assert.ok(stored);
  assert.ok(stored.history.undo.length > 0);
});

test("IME бичлэгийн дараах undo анхны курсорыг сэргээнэ", () => {
  const editor = editorWith("ABCDE");
  editor.focus();
  initUndoHistory({ editor, slot: () => "ime" });
  editor.setSelectionRange(1, 1);
  document.dispatchEvent(new Event("selectionchange"));
  editor.dispatchEvent(new Event("compositionstart"));
  for (const chunk of ["n", "に"]) {
    editor.value = "A" + chunk + "BCDE";
    editor.setSelectionRange(1, 1 + chunk.length);
    document.dispatchEvent(new Event("selectionchange"));
    editor.dispatchEvent(
      new InputEvent("input", {
        inputType: "insertCompositionText",
        isComposing: true,
      }),
    );
  }
  editor.setSelectionRange(2, 2);
  editor.dispatchEvent(new Event("compositionend"));
  key(editor, "z");
  assert.equal(editor.value, "ABCDE");
  assert.deepEqual([editor.selectionStart, editor.selectionEnd], [1, 1]);
});

function replaceSelection(
  editor: HTMLTextAreaElement,
  text: string,
  inputType: string,
): void {
  const { selectionStart, selectionEnd } = editor;
  editor.dispatchEvent(new InputEvent("beforeinput", { inputType }));
  editor.setRangeText(text, selectionStart, selectionEnd);
  const caret = selectionStart + text.length;
  editor.setSelectionRange(caret, caret);
  editor.dispatchEvent(new InputEvent("input", { inputType }));
}

test("давхардсан үгийн өмнөх засварыг бусдын оруулгын дараа зөв газраас буцаана", () => {
  for (const paste of [true, false]) {
    const editor = editorWith(paste ? "red red" : "red red red");
    initUndoHistory({ editor, slot: () => "repeat-" + paste });
    editor.focus();
    editor.setSelectionRange(0, paste ? 0 : 4);
    replaceSelection(
      editor,
      paste ? "red " : "",
      paste ? "insertFromPaste" : "deleteByCut",
    );
    applyRemote(editor, [{ from: 4, to: 4, insert: "blue " }]);
    const edited = editor.value;
    key(editor, "z");
    assert.equal(editor.value, paste ? "blue red red" : "red red blue red");
    key(editor, "y");
    assert.equal(editor.value, edited);
  }
});

test("сонголт дотор давтагдсан үгийг солиход хажуугийн үгийн засварыг undo хадгална", () => {
  for (const expand of [true, false]) {
    const editor = editorWith(expand ? "red red" : "red red red");
    initUndoHistory({ editor, slot: () => "replace-repeat-" + expand });
    editor.focus();
    const end = expand ? 4 : 8;
    const insert = expand ? "red red " : "red ";
    editor.setSelectionRange(0, end);
    replaceSelection(editor, insert, "insertFromPaste");
    applyRemote(editor, [
      { from: insert.length, to: editor.value.length, insert: "blue" },
    ]);
    const edited = editor.value;
    key(editor, "z");
    assert.equal(editor.value, expand ? "red blue" : "red red blue");
    key(editor, "y");
    assert.equal(editor.value, edited);
  }
});
