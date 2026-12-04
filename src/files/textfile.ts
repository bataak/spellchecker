import { encodeSource } from "../archive/cp1251.ts";
import type { TextFormat } from "../core/storage.ts";
import { downloadBlob } from "../ui/download.ts";
import { textMime } from "../core/filetypes.ts";

export function isDesktopApp(): boolean {
  if (!window.matchMedia) return false;
  const installed =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: window-controls-overlay)").matches ||
    window.matchMedia("(display-mode: minimal-ui)").matches;
  return installed && window.matchMedia("(pointer: fine)").matches;
}

export async function deliverText(
  text: string,
  fileName: string,
  format?: TextFormat,
): Promise<boolean> {
  const content = format?.crlf ? text.replace(/\n/g, "\r\n") : text;
  const payload = encodeSource(content, format?.encoding);
  const type = textMime(fileName).replace(
    "utf-8",
    format?.encoding === "cp1251"
      ? "windows-1251"
      : (format?.encoding?.replace("-bom", "") ?? "utf-8"),
  );
  const touch = window.matchMedia?.("(pointer: coarse)").matches;
  if (touch && typeof navigator.canShare === "function") {
    const file = new File([payload], fileName, { type });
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
  downloadBlob(new Blob([payload], { type }), fileName);
  return true;
}
