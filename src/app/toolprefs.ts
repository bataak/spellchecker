import { hiddenTools, setToolHidden, toolbarMode } from "../core/prefs.ts";
import type { ToolItem } from "../ui/settings.ts";

export const TOOLS: readonly ToolItem[] = [
  { key: "ignored", label: "Үг алгасах" },
  { key: "propose", label: "Үг мэдэгдэх" },
  { key: "font", label: "Үсгийн хэмжээ" },
  { key: "theme", label: "Өнгө" },
  { key: "find", label: "Хайх" },
  { key: "define", label: "Тайлбар" },
  { key: "clear", label: "Цэвэрлэх" },
  { key: "paste", label: "Буулгах" },
  { key: "copy", label: "Хуулах" },
  { key: "collab", label: "Хамтрах" },
  { key: "print", label: "Хэвлэх" },
];

export function applyTools(): void {
  const root = document.documentElement;
  root.dataset.toolsOff = [...hiddenTools()].join(" ");
  root.dataset.toolbarMode = toolbarMode();
}

export function showTool(key: string, shown: boolean): void {
  setToolHidden(key, !shown);
}
