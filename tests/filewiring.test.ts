import "./helpers/mock-storage.ts";
import test from "node:test";
import assert from "node:assert/strict";

import { installDom } from "./helpers/dom.ts";

const dom = installDom(
  '<textarea id="ed"></textarea><button id="openBtn">Нээх</button>' +
    '<button id="pickBtn"></button><input id="openFile" type="file">' +
    '<button id="saveBtn">Хадгалах</button>',
);
const { createFileWiring } = await import("../src/app/filewiring.ts");

test.after(() => dom.close());

test("fileWiring: сонгосон текст файлыг нээж, төлөвийг шинэчилнэ", async () => {
  const editor = document.querySelector<HTMLTextAreaElement>("#ed")!;
  const calls: string[] = [];
  let loaded!: () => void;
  const done = new Promise<void>((resolve) => (loaded = resolve));
  const project = {
    unbind: () => calls.push("unbind"),
    fileOpened: (name: string) => calls.push("project:" + name),
    openExisting: () => false,
  };
  const { fileIO } = createFileWiring({
    editor: {
      el: editor,
      set: (text: string) => {
        editor.value = text;
      },
      settle: async () => {},
    } as never,
    status: { set: () => {}, hold: () => {} } as never,
    office: {
      active: () => null,
      close: () => calls.push("office.close"),
    } as never,
    doc: {
      open: (name: string | null) => calls.push("doc:" + name),
      markdownActive: () => true,
    } as never,
    pdf: { applies: () => false, save: async () => {} },
    isTex: () => false,
    project: () => project as never,
    mdBar: () =>
      ({
        slot: () => "plain",
        findFiles: () => [],
        findNames: () => [],
        openFile: () => true,
        markSaved: () => {
          calls.push("markSaved");
          loaded();
        },
      }) as never,
    undo: () => ({ reset: () => calls.push("undo.reset") }) as never,
    refreshPreview: () => {},
  });
  const input = document.querySelector<HTMLInputElement>("#openFile")!;
  Object.defineProperty(input, "files", {
    value: [new File(["Сайн уу"], "тэмдэглэл.md", { type: "text/markdown" })],
    configurable: true,
  });
  input.dispatchEvent(new Event("change"));
  await done;
  await Promise.resolve();
  assert.equal(editor.value, "Сайн уу");
  assert.equal(fileIO.targetName(), "тэмдэглэл.md");
  assert.deepEqual(calls.slice(0, 4), [
    "office.close",
    "unbind",
    "doc:тэмдэглэл.md",
    "undo.reset",
  ]);
  assert.ok(calls.includes("project:тэмдэглэл.md"));
  assert.equal(
    document.querySelector<HTMLElement>("#openBtn")!.textContent,
    "Нээлээ",
  );
});

test("saving a restoring slot writes its own draft and updates only that slot’s baseline", async () => {
  const { initMdToolbar } = await import("../src/mdbar/mdtoolbar.ts");
  const { indexedDB } = await import("fake-indexeddb");
  Object.defineProperty(globalThis, "indexedDB", {
    value: indexedDB,
    configurable: true,
  });
  const area = document.querySelector<HTMLTextAreaElement>("#ed")!;
  const project = {
    save: async () => null,
    openExisting: () => false,
    bound: () => false,
    unbind() {},
    fileOpened() {},
  };
  const wiring = createFileWiring({
    editor: {
      el: area,
      set: (text: string) => {
        area.value = text;
      },
      settle: async () => {},
    } as never,
    status: { set() {}, hold() {} } as never,
    office: {
      active: () => null,
      file: () => null,
      close() {},
      park() {},
    } as never,
    doc: {
      open() {},
      setName() {},
      entered() {},
      markdownActive: () => false,
    } as never,
    project: () => project as never,
    pdf: { applies: () => false, save: async () => {} },
    mdBar: () => bar,
    undo: () => ({ reset() {} }) as never,
    refreshPreview() {},
    isTex: () => false,
  });
  const bar = initMdToolbar({
    editor: area,
    isMdFile: () => false,
    onLeave: wiring.slots.leave,
    onTemplate: (_template, from) => {
      if (bar.slot() !== from) wiring.slots.enter(bar.slot());
    },
  });
  try {
    const original = "A".repeat(200001);
    await wiring.fileIO.openText("large.txt", original);
    const first = bar.slot();
    let wrote!: (value: string) => void, finish!: () => void;
    const written = new Promise<string>((resolve) => {
      wrote = resolve;
    });
    const gate = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const handle = {
      getFile: async () => new File([original], "large.txt"),
      createWritable: async () => ({
        write: async (text: string) => {
          wrote(text);
          await gate;
        },
        close: async () => {},
      }),
    } as unknown as FileSystemFileHandle;
    wiring.fileIO.putFile({ name: "large.txt", handle });
    area.value = original + " revised";
    await wiring.fileIO.openText("other.txt", "short");
    const other = bar.slot();
    area.value = "short revised";
    await bar.draft(first);
    bar.showFile(first);
    const save = wiring.fileIO.saveSource("large.txt", false);
    assert.equal(await written, original + " revised");
    bar.showFile(other);
    finish();
    await save;
    assert.equal(bar.fileDirty(other), true);
    assert.equal(area.value, "short revised");
    bar.showFile(first);
    await bar.draftReady();
    assert.equal(bar.fileDirty(first), false);
  } finally {
    bar.destroy();
  }
});
