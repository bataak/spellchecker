import { html, escapeHtml } from "../core/htmlutil.ts";
import { noteError } from "../core/errorlog.ts";
import { decodeSource } from "../archive/cp1251.ts";
import { bytesSum, fileSum } from "../core/fileslots.ts";
import { initFileDrop } from "./filedrop.ts";
import {
  OPEN_TYPES,
  isTextFile,
  isZip,
  looksOffice,
  sizeVerdict,
  toMb,
} from "../core/filetypes.ts";
import type { DraftFile, TextFormat } from "../core/storage.ts";
import { flash } from "../ui/clipboard.ts";
import type { EditorPort, StatusPort } from "../core/ports.ts";

type OpenIntent = "open" | "new" | "single-pick";
export type OpenChoice = "new" | "open" | "keep" | "reload" | false;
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
    intent?: OpenIntent,
  ) => Promise<OpenChoice>;
  readonly onLoaded: () => void;
}

type Entry = {
  file: File;
  handle: FileSystemFileHandle | null;
  intent?: OpenIntent;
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

export type OpenEntries = (entries: readonly Entry[]) => Promise<void>;

interface Source {
  readonly hash: string;
  readonly text: string | null;
  readonly format: TextFormat;
  readonly handle: FileSystemFileHandle | null;
}

async function readSource(
  file: File,
  handle: FileSystemFileHandle | null,
): Promise<Source | null> {
  if (looksOffice(file))
    return { hash: await fileSum(file), text: null, format: {}, handle: null };
  const known = isTextFile(file);
  if (!known && file.type) return null;
  const bytes = new Uint8Array(await file.arrayBuffer());
  const decoded = decodeSource(bytes);
  if (
    (!known && decoded.encoding === "cp1251") ||
    /[\u0000-\u0008\u000e-\u001a\u001c-\u001f]/.test(decoded.text)
  )
    return null;
  return {
    hash: bytesSum(bytes),
    text: decoded.text.replace(/\r\n?/g, "\n"),
    format: { encoding: decoded.encoding, crlf: decoded.text.includes("\r\n") },
    handle: known ? handle : null,
  };
}

function attachFile(current: CurrentFile, file: File, source: Source): void {
  current.handle = source.handle;
  current.name = source.text === null ? null : file.name;
  current.stamp = source.handle ? file.lastModified : null;
  current.encoding = source.format.encoding;
  current.crlf = source.format.crlf;
}

export function initFileOpen(d: FileOpenDeps): OpenEntries {
  const { current, editor, buttons } = d;
  const opened = (label: string): void => flash(buttons.open, label);

  async function openOne(
    file: File,
    handle: FileSystemFileHandle | null,
    intent: OpenIntent,
  ): Promise<boolean> {
    if (isZip(file.name)) {
      await d.project.openZip(file);
      return true;
    }
    if (!looksOffice(file) && !sizeOk(file, d.status.set, opened)) return true;
    const source = await readSource(file, handle);
    if (!source) {
      d.status.set(html`Файлыг нээх боломжгүй`, true);
      opened("Нээх боломжгүй");
      return true;
    }
    const { text, hash, format } = source;
    if (
      intent !== "new" &&
      text !== null &&
      d.project.openExisting(file.name, text)
    ) {
      opened("Нээлээ");
      return true;
    }
    const choice = await d.prepareOpen(
      file.name,
      hash,
      text,
      source.handle,
      intent,
    );
    if (!choice) return false;
    if (choice === "open" || choice === "keep") {
      if (choice === "open" && source.handle) attachFile(current, file, source);
      if (
        choice === "keep" &&
        source.handle &&
        current.handle === source.handle
      )
        current.stamp = file.lastModified;
      opened("Нээлттэй байна");
      return true;
    }
    attachFile(current, file, source);
    if (text === null) {
      d.onFileOpened({ name: file.name, kind: "office" });
      await d.office.open(file);
    } else {
      d.office.close();
      d.onFileOpened({ name: file.name, kind: "text", ...format });
      editor.set(text, text.length);
      d.onLoaded();
      void editor.settle();
    }
    opened("Нээлээ");
    return true;
  }

  async function openAll(entries: readonly Entry[]): Promise<void> {
    for (const { file, handle, intent } of entries) {
      try {
        if (!(await openOne(file, handle, intent ?? "open"))) return;
      } catch (error) {
        noteError(error);
        opened("Боломжгүй");
      }
    }
  }

  bindPicker(buttons, openAll, opened);
  initFileDrop(editor.el, {
    openFiles: openAll,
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
    await openAll(
      files.map((file) => ({
        file,
        handle: null,
        intent: files.length === 1 ? "single-pick" : "new",
      })),
    );
  });
}
