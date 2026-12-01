import { hiddenTools, setToolHidden } from "../core/prefs.ts";
import type { ToolItem } from "../ui/settings.ts";

interface Tool extends ToolItem {
  readonly selector: string;
}

export const TOOLS: readonly Tool[] = [
  { key: "ignored", label: "Үг алгасах", selector: ".toolbar .ignorectl" },
  { key: "propose", label: "Үг мэдэгдэх", selector: ".toolbar .suggestctl" },
  {
    key: "font",
    label: "Үсгийн хэмжээ",
    selector: "#fontDecBtn, #fontResetBtn, #fontIncBtn",
  },
  { key: "theme", label: "Өнгө", selector: "#themeBtn" },
  { key: "find", label: "Хайх", selector: "#findBtn" },
  { key: "define", label: "Тайлбар", selector: "#defineBtn" },
  { key: "clear", label: "Цэвэрлэх", selector: "#clearBtn" },
  { key: "paste", label: "Буулгах", selector: "#pasteBtn" },
  { key: "copy", label: "Хуулах", selector: "#copyBtn" },
  { key: "collab", label: "Хамтрах", selector: "#collabBtn" },
  { key: "print", label: "Хэвлэх", selector: "#printBtn" },
];

export function applyTools(): void {
  const hidden = hiddenTools();
  for (const tool of TOOLS)
    for (const node of document.querySelectorAll(tool.selector))
      node.classList.toggle("tool-off", hidden.has(tool.key));
}

export function showTool(key: string, shown: boolean): void {
  setToolHidden(key, !shown);
}
