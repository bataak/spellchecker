import { setHtml } from "../core/htmlutil.ts";
import { onImagesChange, pickImage, putImage } from "../files/images.ts";
import { downloadBlob } from "../ui/download.ts";
import type { SaveChain } from "../ui/savechain.ts";
import { createPrinter } from "./exportprint.ts";
import {
  FORMATS,
  savedName,
  stripExt,
  EMBED_FORMATS,
  NOTES_FORMATS,
  TOC_FORMATS,
  hasNotes,
  missingImages,
  hasSections,
  type ExportFormat,
} from "./exportformats.ts";
import { findTemplate } from "../doc/templates.ts";
import type { TexProject } from "../tex/projectbuild.ts";
import {
  buildExportDialog,
  missingItems,
  type ExportParts,
} from "./exportmarkup.ts";
import { bindExportTriggers } from "./exporttriggers.ts";
import { closestTarget, eventElement } from "../ui/dom.ts";

export interface ExportOptions {
  readonly editor: HTMLTextAreaElement;
  readonly baseName: () => string | null;
  readonly blocked?: () => boolean;
  readonly isTex?: () => boolean;
  readonly texProject?: () => TexProject | null;
  readonly texZip?: (text: string, name: string) => Promise<Blob>;
  readonly texZipped?: () => void;
  readonly texPdf?: () => Promise<Uint8Array<ArrayBuffer>>;
  readonly texSource?: (name: string) => Promise<void>;
  readonly saveButton?: HTMLElement | null;
  readonly saveChain?: SaveChain;
  readonly printButton?: HTMLElement | null;
  readonly template: () => string;
  readonly onDone?: (name: string) => void;
  readonly onBlocked?: () => void;
  readonly onEmpty?: () => void;
  readonly onPrintError?: (error: unknown) => void;
  readonly onBusy?: (busy: boolean, ext?: string) => void;
}

export interface ExportControl {
  open: () => void;
  syncPrint: () => void;
  destroy: () => void;
}

function stamp(): string {
  const now = new Date();
  const pad = (n: number): string => String(n).padStart(2, "0");
  return (
    String(now.getFullYear()) +
    "-" +
    pad(now.getMonth() + 1) +
    "-" +
    pad(now.getDate()) +
    "-" +
    pad(now.getHours()) +
    pad(now.getMinutes())
  );
}

export async function deliverFile(
  data: BlobPart,
  name: string,
  mime: string,
): Promise<boolean> {
  const blob = new Blob([data], { type: mime });

  if (typeof navigator.canShare === "function") {
    const file = new File([blob], name, { type: mime });
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return true;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return false;
      }
    }
  }

  downloadBlob(blob, name);
  return true;
}

function texFormatsFor(options: ExportOptions): ExportFormat[] {
  const formats: ExportFormat[] = [
    {
      id: "tex-source",
      frames: [],
      preferred: true,
      name: "LaTeX эх",
      ext: "tex",
      mime: "application/x-tex;charset=utf-8",
      save: options.texSource,
      build: (text) => text,
    },
  ];
  const { texPdf, texZip } = options;
  if (texPdf)
    formats.push({
      id: "tex-pdf",
      frames: [],
      name: "PDF",
      ext: "pdf",
      mime: "application/pdf",
      slow: true,
      build: () => texPdf(),
    });
  if (texZip)
    formats.push({
      id: "tex-zip",
      frames: [],
      name: "Архив",
      ext: "zip",
      mime: "application/zip",
      slow: true,
      delivered: options.texZipped,
      build: (text, _template, { name }) => texZip(text, name ?? "main"),
    });
  return formats;
}

function bindMissingPick(list: HTMLElement): void {
  list.addEventListener("click", (event) => {
    const button = closestTarget(event, ".export-pick");
    const src = button?.dataset.src;
    if (!src) return;
    void pickImage().then((file) => {
      if (file) putImage(src, file);
    });
  });
}

const formatButtons = (overlay: HTMLElement) =>
  overlay.querySelectorAll<HTMLElement>(".export-format");

async function produce(
  options: ExportOptions,
  format: ExportFormat,
  text: string,
  name: string,
  flags: { toc: boolean; notesScreen: boolean },
): Promise<string | null> {
  if (format.slow) options.onBusy?.(true, format.ext);
  try {
    const data = await format.build(text, options.template(), {
      ...flags,
      name: stripExt(name),
    });
    if (format.slow) options.onBusy?.(false);
    if (await deliverFile(data, name, format.mime)) {
      format.delivered?.();
      options.onDone?.(name);
    }
  } catch (error) {
    if (format.slow) options.onBusy?.(false);
    console.error("export:", error);
    if (error instanceof Error && error.name === "PdfError")
      return error.message;
    options.onBlocked?.();
  }
  return null;
}

function baseOf(options: ExportOptions): string {
  const current = options.baseName();
  return current ? stripExt(current) : stamp();
}

function resetDialog(parts: ExportParts): void {
  parts.errorNote.hidden = true;
  parts.tocInput.checked = false;
  parts.notesInput.checked = false;
}

function focusName(nameInput: HTMLInputElement, ext: string): void {
  nameInput.focus();
  nameInput.setSelectionRange(0, nameInput.value.length - ext.length - 1);
}

async function runFormat(
  options: ExportOptions,
  format: ExportFormat,
  text: string,
  name: string,
  parts: ExportParts,
): Promise<string | null> {
  if (format.save) {
    await format.save(name);
    return null;
  }
  return produce(options, format, text, name, {
    toc: parts.tocInput.checked,
    notesScreen: parts.notesInput.checked,
  });
}

function offeredFormats(
  options: ExportOptions,
  texFormats: ExportFormat[],
): ExportFormat[] {
  if (options.isTex?.()) return texFormats;
  const frame = findTemplate(options.template())?.frame ?? "plain";
  return FORMATS.filter((format) => format.frames.includes(frame));
}

function paintMissing(
  parts: ExportParts,
  options: ExportOptions,
  chosen: ExportFormat,
): void {
  const missing =
    options.isTex?.() || !EMBED_FORMATS.has(chosen.id)
      ? []
      : missingImages(options.editor.value);
  parts.missingField.hidden = missing.length === 0;
  setHtml(parts.missingList, missingItems(missing));
}

function paintFormat(
  parts: ExportParts,
  options: ExportOptions,
  chosen: ExportFormat,
): void {
  const text = options.editor.value;
  for (const button of formatButtons(parts.overlay))
    button.classList.toggle("is-on", button.dataset.format === chosen.id);
  const template = options.template();
  parts.tocField.hidden =
    !TOC_FORMATS.has(chosen.id) || !hasSections(text, template);
  parts.notesField.hidden =
    !NOTES_FORMATS.has(chosen.id) || !hasNotes(text, template);
  paintMissing(parts, options, chosen);
  parts.nameInput.value = stripExt(parts.nameInput.value) + "." + chosen.ext;
}

function showOffered(overlay: HTMLElement, offered: ExportFormat[]): void {
  const ids = new Set(offered.map((item) => item.id));
  for (const button of formatButtons(overlay))
    button.hidden = !ids.has(button.dataset.format ?? "");
}

function clickAction(
  target: Element | null,
  parts: ExportParts,
): "close" | "run" | { format: string | undefined } | null {
  if (target === parts.overlay || target?.closest(".export-cancel"))
    return "close";
  const picked = target?.closest<HTMLElement>(".export-format");
  if (picked) return { format: picked.dataset.format };
  return target?.closest(".export-confirm") ? "run" : null;
}

const FOCUSABLE =
  "button:not([disabled]), input:not([disabled]), select, textarea, a[href]";

function wrapTab(overlay: HTMLElement, event: KeyboardEvent): void {
  const items = [...overlay.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) => el.getClientRects().length > 0,
  );
  const first = items[0];
  const last = items.at(-1);
  if (!first || !last) return event.preventDefault();
  const edge = event.shiftKey ? first : last;
  const inside = overlay.contains(document.activeElement);
  if (inside && document.activeElement !== edge) return;
  event.preventDefault();
  (event.shiftKey ? last : first).focus();
}

function bindDialogKeys(
  parts: ExportParts,
  close: () => void,
  run: () => void,
): void {
  parts.overlay.addEventListener("keydown", (event) => {
    if (event.key === "Tab") wrapTab(parts.overlay, event);
    else if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Enter" && event.target === parts.nameInput) {
      event.preventDefault();
      run();
    }
  });
}

function openRefused(options: ExportOptions): boolean {
  if (options.blocked?.()) {
    options.onBlocked?.();
    return true;
  }
  if (!options.editor.value.trim() && !options.texProject?.()) {
    options.onEmpty?.();
    return true;
  }
  return false;
}

export function initExport(options: ExportOptions): ExportControl {
  const { editor } = options;
  const texFormats = texFormatsFor(options);
  const formats = [...FORMATS, ...texFormats];
  const parts = buildExportDialog(formats);
  const { overlay, nameInput, errorNote } = parts;

  let chosen = FORMATS[0]!;
  let userPicked = false;
  let restoreFocus: HTMLElement | null = null;

  const baseFrom = (): string => baseOf(options);

  const available = (): ExportFormat[] => offeredFormats(options, texFormats);
  const syncMissing = (): void => paintMissing(parts, options, chosen);
  const syncFormat = (): void => paintFormat(parts, options, chosen);

  bindMissingPick(parts.missingList);
  onImagesChange(() => {
    if (!overlay.hidden) syncMissing();
  });

  function open(): void {
    if (openRefused(options)) return;
    restoreFocus = document.activeElement as HTMLElement | null;
    resetDialog(parts);
    const offered = available();
    if (!userPicked || !offered.includes(chosen))
      chosen =
        offered.find((item) => item.preferred) ?? offered[0] ?? FORMATS[0]!;
    showOffered(overlay, offered);
    nameInput.value = baseFrom();
    syncFormat();
    overlay.hidden = false;
    focusName(nameInput, chosen.ext);
  }

  function close(): void {
    if (overlay.hidden) return;
    overlay.hidden = true;
    restoreFocus?.focus();
    restoreFocus = null;
  }

  async function run(): Promise<void> {
    const text = editor.value;
    const name = savedName(nameInput.value, baseFrom(), chosen.ext);
    close();
    const format = chosen;
    const failed = await runFormat(options, format, text, name, parts);
    if (failed !== null) showError(format, name, failed);
  }

  function showError(
    format: ExportFormat,
    name: string,
    message: string,
  ): void {
    open();
    if (overlay.hidden) return;
    if (!available().includes(format)) {
      close();
      options.onBlocked?.();
      return;
    }
    chosen = format;
    syncFormat();
    nameInput.value = name;
    errorNote.textContent = message;
    errorNote.hidden = false;
  }

  overlay.addEventListener("click", (event) => {
    const action = clickAction(eventElement(event), parts);
    if (action === "close") close();
    else if (action === "run") void run();
    else if (action) {
      const found = formats.find((item) => item.id === action.format);
      if (!found) return;
      chosen = found;
      userPicked = true;
      syncFormat();
    }
  });
  bindDialogKeys(parts, close, () => void run());

  const triggers = bindExportTriggers({
    open,
    printer: createPrinter(options),
    saveButton: options.saveButton,
    printButton: options.printButton,
    saveChain: options.saveChain,
  });

  return {
    open,
    syncPrint: triggers.syncPrint,
    destroy(): void {
      triggers.destroy();
      overlay.remove();
    },
  };
}
