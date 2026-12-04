import { encodeSource } from "../archive/cp1251.ts";
import type { TextFormat } from "../core/storage.ts";
import { saveTypes, stampName, textName } from "../core/filetypes.ts";
import { isDesktopApp } from "./textfile.ts";
import { flash } from "../ui/clipboard.ts";
import { attemptAsync } from "../core/attempt.ts";
import { noteError } from "../core/errorlog.ts";
import type {
  CurrentFile,
  OfficeFiles,
  PdfSave,
  ProjectFiles,
  SaveSource,
} from "./fileports.ts";

export interface FileSaveDeps {
  readonly text: () => string;
  readonly current: CurrentFile;
  readonly office: OfficeFiles;
  readonly project: ProjectFiles;
  readonly pdf: PdfSave;
  readonly defaultExt: () => string;
  readonly slot?: () => string;
  readonly ready?: () => Promise<boolean>;
  readonly onSaved: (
    written: boolean,
    slot: string | undefined,
    text: string,
  ) => void;
  readonly deliverText: (
    text: string,
    fileName: string,
    format?: TextFormat,
  ) => Promise<boolean>;
  readonly button: HTMLElement | null;
}

export type SaveFile = (source?: SaveSource) => Promise<void>;

async function writeTo(
  handle: FileSystemFileHandle,
  text: string,
  format?: TextFormat,
): Promise<void> {
  const content = format?.crlf ? text.replace(/\n/g, "\r\n") : text;
  const payload =
    format?.encoding && format.encoding !== "utf-8"
      ? new Blob([encodeSource(content, format.encoding)])
      : content;
  const writableStream = await handle.createWritable();
  try {
    await writableStream.write(payload);
    await writableStream.close();
  } catch (error) {
    await writableStream.abort().catch(() => undefined);
    throw error;
  }
}

export function stampFor(ext: string): string {
  return stampName(
    ext,
    window.matchMedia?.("(max-width: 700px)").matches ?? false,
    new Date(),
  );
}

async function saveOffice(
  office: OfficeFiles,
  saved: (label: string) => void,
): Promise<void> {
  try {
    saved((await office.save()) ? "Хадгаллаа" : "Цуцаллаа");
  } catch (error) {
    noteError(error);
    saved("Боломжгүй");
  }
}

async function pickAndWrite(
  d: FileSaveDeps,
  text: string,
  suggestedName: string,
  slot: string | undefined,
  saved: (label: string) => void,
): Promise<boolean> {
  if (!isDesktopApp() || !("showSaveFilePicker" in window)) return false;
  try {
    const handle = await window.showSaveFilePicker!({
      suggestedName,
      types: saveTypes(d.defaultExt()),
    });
    await writeTo(handle, text);
    if (slot === d.slot?.()) d.current.handle = handle;
    saved("Хадгаллаа");
    d.onSaved(true, slot, text);
    return true;
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") return true;
    noteError(e);
    return false;
  }
}

export function createFileSave(d: FileSaveDeps): SaveFile {
  const { current } = d;
  const saved = (label: string): void => flash(d.button, label);
  const stamp = (): string => stampFor(d.defaultExt());
  const deliver = (
    text: string,
    name: string,
    format?: TextFormat,
  ): Promise<boolean> =>
    d.deliverText(text, textName(name, d.defaultExt(), stamp), format);

  async function saveProject(source?: SaveSource): Promise<boolean> {
    if (source) return false;
    try {
      const label = await d.project.save();
      if (label === null) return false;
      saved(label);
    } catch (error) {
      noteError(error);
      saved("Боломжгүй");
    }
    return true;
  }

  async function writeOpenFile(
    text: string,
    file: CurrentFile,
    slot: string | undefined,
    source?: SaveSource,
  ): Promise<boolean> {
    const handle = file.handle;
    if (!handle) return false;
    if (source && (source.inProject || source.name !== file.name)) return false;
    const written = await attemptAsync(
      async () => {
        await writeTo(handle, text, file);
        return true;
      },
      false,
      noteError,
    );
    if (!written) return false;
    saved("Хадгаллаа");
    if (!source?.inProject) d.onSaved(true, slot, text);
    return true;
  }

  async function deliverNamed(
    text: string,
    file: CurrentFile,
    slot: string | undefined,
    source?: SaveSource,
  ): Promise<boolean> {
    const fileName = source?.name ?? file.name;
    if (!fileName) {
      if (text.trim()) return false;
      saved("Хоосон байна");
      return true;
    }
    try {
      const done = await deliver(text, fileName, file);
      saved(done ? "Хадгалав" : "Цуцаллаа");
      if (done && !source?.inProject) d.onSaved(false, slot, text);
    } catch (error) {
      noteError(error);
      saved("Боломжгүй");
    }
    return true;
  }

  async function deliverStamped(text: string): Promise<void> {
    try {
      const done = await deliver(text, stamp());
      saved(done ? "Хадгаллаа" : "Цуцаллаа");
    } catch (error) {
      noteError(error);
      saved("Боломжгүй");
    }
  }

  return async (source) => {
    const slot = d.slot?.();
    if (d.ready && (!(await d.ready()) || slot !== d.slot?.())) return;
    const text = d.text();
    const file = { ...current };
    if (d.office.active()) {
      await saveOffice(d.office, saved);
      return;
    }
    if (!source && d.pdf.applies()) {
      await d.pdf.save();
      return;
    }
    if (await saveProject(source)) return;
    if (await writeOpenFile(text, file, slot, source)) return;
    if (await deliverNamed(text, file, slot, source)) return;
    if (await pickAndWrite(d, text, stamp(), slot, saved)) return;
    await deliverStamped(text);
  };
}
