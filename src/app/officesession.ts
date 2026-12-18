import type { Html } from "../core/htmlutil.ts";
import { noteError } from "../core/errorlog.ts";
import { escapeHtml, html, trustedHtml } from "../core/htmlutil.ts";
import { fileErrorReason, readFailureMessage } from "../office/fileerror.ts";
import type { PreviewSource } from "../preview/preview.ts";
import { swapText } from "../editor/editortext.ts";
import type { EditorPort, StatusPort } from "../core/ports.ts";
import {
  dropOfficeFile,
  loadOfficeFile,
  saveOfficeFile,
} from "../core/storage.ts";
import type { OfficeMode, OfficeRead } from "../office/mode.ts";
import type { UnreadKind } from "../office/unread.ts";

const PREPARE_HOLD_MS = 3000;
const UNREAD_HOLD_MS = 12000;

const UNREAD_LABELS: Record<UnreadKind, string> = {
  notes: "зүүлт",
  headers: "толгой, хөл",
  boxes: "текст хайрцаг",
  diagrams: "диаграм",
};

export interface OfficeSessionDeps {
  readonly editor: EditorPort;
  readonly status: StatusPort;
  readonly showSource: (source: PreviewSource) => void;
  readonly baseline: () => void;
  readonly slot: () => string;
  readonly markSaved: () => void;
  readonly syncFixButtons: () => void;
  readonly onModeChange: (active: boolean) => void;
}

export interface OfficeSession {
  active(): OfficeMode | null;
  file(): File | null;
  read(file: File): Promise<OfficeRead>;
  open(
    file: File,
    draftText?: string,
    cancelled?: () => boolean,
    read?: OfficeRead,
  ): Promise<boolean>;
  restore(name: string): Promise<boolean>;
  close(): void;
  park(slot: string): void;
  save(): Promise<boolean>;
  queue(op: () => Promise<void>): void;
  settled(): Promise<void>;
}

function isPdfFile(file: File): boolean {
  return file.type === "application/pdf" || /\.pdf$/i.test(file.name || "");
}

async function readPdf(file: File, status: StatusPort): Promise<string | null> {
  status.release();
  status.set(html`PDF файлыг уншиж байна…`);
  let stallTimer: number | null = null;
  const armStall = (): void => {
    if (stallTimer) clearTimeout(stallTimer);
    stallTimer = window.setTimeout(() => {
      stallTimer = null;
      status.set(html`Бичвэрийг бэлдэж байна…`, false);
    }, 5000);
  };
  try {
    const mod = await import("../office/pdf/pdftext.ts");
    armStall();
    return await mod.extractPdfText(file, (page, total) => {
      armStall();
      if (total > 1)
        status.set(html`PDF уншиж байна — ${page} / ${total}`, false);
    });
  } catch (e) {
    if (fileErrorReason(e) === null) noteError(e);
    status.hold(
      escapeHtml(readFailureMessage(e, "PDF файлыг уншиж чадсангүй")),
    );
    return null;
  } finally {
    if (stallTimer) clearTimeout(stallTimer);
  }
}

async function loadOffice(
  file: File,
  holdStatus: StatusPort["hold"],
): Promise<OfficeMode | "unknown" | "failed"> {
  let mod: typeof import("../office/mode.ts");
  try {
    mod = await import("../office/mode.ts");
  } catch (error) {
    noteError(error);
    holdStatus(html`Баримт уншигчийг ачаалж чадсангүй`);
    return "failed";
  }
  if (mod.officeFormat(file) === null) return "unknown";
  try {
    return await mod.openOfficeMode(file);
  } catch (e) {
    holdStatus(escapeHtml(readFailureMessage(e, "Файлыг уншиж чадсангүй")));
    return "failed";
  }
}

function skippedNote(out: {
  applied: number;
  skippedWords: readonly { word: string; reason: string }[];
}): Html {
  const names = out.skippedWords
    .map((item) => '"' + escapeHtml(item.word) + '" (' + item.reason + ")")
    .join(", ");
  return trustedHtml(
    "Засагдсангүй: " +
      names +
      " — үлдсэн " +
      out.applied +
      " засвар хадгалагдлаа",
  );
}

function unreadNote(kinds: readonly UnreadKind[]): Html {
  const names = kinds.map((kind) => UNREAD_LABELS[kind]).join(", ");
  return trustedHtml("Шалгаж чадаагүй хэсэг: " + names);
}

async function storedOffice(slot: string, name: string): Promise<File | null> {
  const own = await loadOfficeFile(slot).catch(() => null);
  if (own) return own;
  const legacy = await loadOfficeFile().catch(() => null);
  if (!legacy || legacy.name !== name) return null;
  await saveOfficeFile(legacy, slot).catch(noteError);
  await dropOfficeFile().catch(noteError);
  return legacy;
}

async function readOfficeFile(
  file: File,
  status: StatusPort,
): Promise<OfficeRead> {
  if (isPdfFile(file)) {
    const text = await readPdf(file, status);
    return text === null ? "failed" : { pdf: text };
  }
  const opened = await loadOffice(file, status.hold);
  return typeof opened === "string" ? opened : { mode: opened };
}

const nextPaint = (): Promise<void> =>
  new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  );

export function createOfficeSession(deps: OfficeSessionDeps): OfficeSession {
  const editor = deps.editor.el;
  const { hold: holdStatus } = deps.status;
  let mode: OfficeMode | null = null;
  let modeFile: File | null = null;
  let ops: Promise<void> = Promise.resolve();

  const queue = (op: () => Promise<void>): void => {
    ops = ops.then(op).catch(() => undefined);
  };

  const detach = (): void => {
    mode = null;
    modeFile = null;
    editor.readOnly = false;
    deps.onModeChange(false);
  };

  const close = (): void => {
    if (!mode) return;
    const slot = deps.slot();
    detach();
    queue(() => dropOfficeFile(slot));
  };

  const showPdf = async (file: File, text: string): Promise<boolean> => {
    holdStatus(html`Бичвэрийг бэлдэж байна…`, PREPARE_HOLD_MS, false);
    await nextPaint();
    close();
    await deps.editor.replace(text, text.length);
    deps.showSource({ kind: "pdf", file });
    return true;
  };

  const open = async (
    file: File,
    draftText?: string,
    cancelled?: () => boolean,
    loaded?: OfficeRead,
  ): Promise<boolean> => {
    const got = loaded ?? (await readOfficeFile(file, deps.status));
    if (got === "unknown") return false;
    if (got === "failed" || cancelled?.()) return true;
    if ("pdf" in got) return showPdf(file, got.pdf);
    const opened = got.mode;
    mode = opened;
    modeFile = file;

    editor.readOnly = true;
    const source = opened.text();
    const changed = draftText !== undefined && draftText !== source;
    const restored = changed && opened.sync(source, draftText);
    if (changed && !restored)
      holdStatus(html`Өмнөх засваруудыг сэргээж чадсангүй`, 8000);
    swapText(editor, restored ? draftText : source, {
      origin: "office",
      notify: false,
    });
    deps.baseline();
    if (draftText === undefined) {
      deps.markSaved();
      const slot = deps.slot();
      queue(() => saveOfficeFile(file, slot));
    }
    if (draftText === undefined && opened.unread.length > 0)
      holdStatus(unreadNote(opened.unread), UNREAD_HOLD_MS);
    deps.showSource({ kind: "office", name: file.name });
    deps.onModeChange(true);
    deps.syncFixButtons();
    await deps.editor.settle();
    return true;
  };

  return {
    active: () => mode,
    file: () => modeFile,
    read: (file) => readOfficeFile(file, deps.status),
    open,
    async restore(name) {
      const slot = deps.slot();
      const file = await storedOffice(slot, name);
      if (!file || file.name !== name || slot !== deps.slot()) return false;
      await open(file, editor.value);
      return mode !== null;
    },
    close,
    park(slot) {
      const file = modeFile;
      if (!mode || !file) return close();
      detach();
      queue(() => saveOfficeFile(file, slot));
    },
    async save() {
      if (!mode) return false;
      const out = await mode.save();
      if (out.delivered === "cancelled") return false;
      if (out.skipped > 0) {
        console.warn("docx: алгасагдсан засвар", out.skippedWords);
        holdStatus(skippedNote(out), 12000);
      }
      return true;
    },
    queue,
    settled: () => ops,
  };
}
