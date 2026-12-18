import { html, escapeHtml } from "../core/htmlutil.ts";
import { noteError } from "../core/errorlog.ts";
import { decodeFileBytes } from "../archive/cp1251.ts";
import { bytesSum, fileSum } from "../core/fileslots.ts";
import { initFileDrop } from "./filedrop.ts";
import {
  OPEN_TYPES,
  isTextFile,
  isZip,
  looksBinary,
  looksOffice,
  savedTextName,
  TEXT_EXT,
  sizeVerdict,
  toMb,
} from "../core/filetypes.ts";
import type { DraftFile } from "../core/storage.ts";
import { flash } from "../ui/clipboard.ts";
import type { EditorPort, StatusPort } from "../core/ports.ts";

export type OpenChoice = "new" | "open" | "keep" | "reload" | false;
import type { OfficeRead } from "../office/mode.ts";
import type {
  CurrentFile,
  FileButtons,
  OfficeFiles,
  ProjectFiles,
} from "./fileports.ts";

export interface FileOpenDeps {
  readonly editor: EditorPort;
  readonly buttons: FileButtons;
  readonly status: StatusPort;
  readonly current: CurrentFile;
  readonly office: OfficeFiles;
  readonly project: ProjectFiles;
  readonly onFileOpened: (file: DraftFile | null) => void;
  readonly prepareOpen: (
    name: string,
    hash: string,
    text: string | null,
    handle?: FileSystemFileHandle | null,
    fresh?: boolean,
  ) => Promise<OpenChoice>;
  readonly onLoaded: () => void;
}

type Entry = {
  file: File;
  handle: FileSystemFileHandle | null;
  fresh?: boolean;
};

function sizeOk(
  file: File,
  setStatus: StatusPort["set"],
  opened: (label: string) => void,
): boolean {
  const verdict = sizeVerdict(file.size);
  if (verdict === "too-big") {
    setStatus(
      html`Файл хэт том байна (${escapeHtml(toMb(file.size))} MB) — 10
      мегабайтаас хэтэрч болохгүй`,
    );
    opened("Хэт том");
    return false;
  }
  if (verdict === "big")
    setStatus(
      html`Том файл (${escapeHtml(toMb(file.size))} MB) уншиж буй тул шалгалт
      удна`,
    );
  return true;
}

export type OpenEntries = (entries: readonly Entry[]) => Promise<boolean>;

function binaryText(file: File, bytes: Uint8Array | null): boolean {
  return !!bytes && !TEXT_EXT.test(file.name) && looksBinary(bytes);
}

async function openEach(
  entries: readonly Entry[],
  openOne: (
    file: File,
    handle: FileSystemFileHandle | null,
    fresh?: boolean,
  ) => Promise<boolean>,
  opened: (label: string) => void,
): Promise<boolean> {
  let failed = false;
  const seen = new Set<string>();
  for (const { file, handle, fresh } of entries) {
    const repeat = seen.has(file.name);
    seen.add(file.name);
    try {
      if (!(await openOne(file, handle, fresh || repeat))) return false;
    } catch (error) {
      noteError(error);
      opened("Боломжгүй");
      failed = true;
    }
  }
  return !failed;
}

function keepHandle(
  current: CurrentFile,
  file: File,
  handle: FileSystemFileHandle | null,
  office: boolean,
): void {
  if (!handle || office) return;
  current.handle = handle;
  current.name = file.name;
  current.stamp = file.lastModified;
}

export function initFileOpen(d: FileOpenDeps): OpenEntries {
  const { current, editor, buttons } = d;
  const opened = (label: string): void => flash(buttons.open, label);
  let refused = false;
  const refuse = (): boolean => {
    refused = true;
    d.status.set(html`Файлыг нээх боломжгүй`, true);
    opened("Нээх боломжгүй");
    return true;
  };

  async function loadFileContent(
    content: string,
    name: string | null,
    handle: FileSystemFileHandle | null,
    stamp: number | null,
  ): Promise<void> {
    d.office.close();
    current.handle = handle || null;
    current.stamp = handle ? stamp : null;
    current.name = name || (handle && handle.name) || null;
    d.onFileOpened(current.name ? { name: current.name, kind: "text" } : null);
    editor.set(content, content.length);
    d.onLoaded();
    void editor.settle();
    opened("Нээлээ");
  }

  async function openOffice(file: File, read: OfficeRead): Promise<void> {
    current.handle = null;
    current.name = null;
    current.stamp = null;
    d.onFileOpened({ name: file.name, kind: "office" });
    await d.office.open(file, read);
    if (typeof read === "object" && "pdf" in read)
      current.name = savedTextName(file.name);
    opened("Нээлээ");
  }

  async function openOne(
    file: File,
    handle: FileSystemFileHandle | null,
    fresh?: boolean,
  ): Promise<boolean> {
    if (isZip(file.name)) {
      await d.project.openZip(file);
      return true;
    }
    const office = looksOffice(file);
    if (!office && !isTextFile(file)) return refuse();
    if (!office && !sizeOk(file, d.status.set, opened)) {
      refused = true;
      return true;
    }
    const bytes = office ? null : new Uint8Array(await file.arrayBuffer());
    if (binaryText(file, bytes)) return refuse();
    const text = bytes ? decodeFileBytes(bytes) : "";
    const read = office ? await d.office.read(file) : "unknown";
    if (read === "failed") return refuse();
    if (!office && d.project.openExisting(file.name, text)) {
      opened("Нээлээ");
      return true;
    }
    const prepared = await d.prepareOpen(
      file.name,
      bytes ? bytesSum(bytes) : await fileSum(file),
      office ? null : text,
      handle,
      fresh,
    );
    if (prepared === "reload") {
      await loadFileContent(text, file.name, handle, file.lastModified);
      return true;
    }
    if (prepared === "keep") {
      opened("Нээлттэй байна");
      return true;
    }
    if (prepared === "open") {
      keepHandle(current, file, handle, office);
      opened("Нээлттэй байна");
      return true;
    }
    if (!prepared) return false;
    if (office) await openOffice(file, read);
    else await loadFileContent(text, file.name, handle, file.lastModified);
    return true;
  }

  async function openAll(entries: readonly Entry[]): Promise<boolean> {
    refused = false;
    return (await openEach(entries, openOne, opened)) && !refused;
  }

  bindPicker(buttons, openAll, opened);
  initFileDrop(editor.el, {
    openFiles: async (entries) => void (await openAll(entries)),
    openDir: d.project.openDir,
  });
  return openAll;
}

function bindPicker(
  { pick: pickBtn, input: openFileEl }: FileButtons,
  openAll: OpenEntries,
  opened: (label: string) => void,
) {
  if (!pickBtn || !openFileEl) return;
  pickBtn.addEventListener("click", async () => {
    if (!("showOpenFilePicker" in window)) {
      openFileEl.click();
      return;
    }
    let handles: FileSystemFileHandle[];
    try {
      handles = await window.showOpenFilePicker!({
        types: OPEN_TYPES,
        multiple: true,
      });
    } catch (e) {
      if (!(e instanceof DOMException) || e.name !== "AbortError")
        opened("Боломжгүй");
      return;
    }
    const entries = [];
    for (const handle of handles)
      entries.push({ file: await handle.getFile(), handle });
    await openAll(entries);
  });
  openFileEl.addEventListener("change", async () => {
    const files = [...(openFileEl.files ?? [])];
    openFileEl.value = "";
    await openAll(files.map((file) => ({ file, handle: null })));
  });
}
