import { lineAt, lineStartAt, lineEndAt } from "../core/text.ts";
import { inRanges, fencedCode } from "../spell/codeskip.ts";
import { codeRanges, mergeRanges } from "../spell/skipranges.ts";
import type { SkipRange } from "../spell/skipranges.ts";

export const DIVIDER = /^[\s|:-]*-[\s|:-]*$/;

export const PAGE_BREAK = /^\s*\\newpage\s*$/;

const QUOTED = /^(?:[ \t]{0,3}>[ \t]?)+/;

export function unquote(line: string): string {
  return line.replace(QUOTED, "");
}

export function inTable(
  text: string,
  from: number,
  to: number,
  line: string,
): boolean {
  const bare = unquote(line);
  if (!bare.includes("|")) return false;
  if (/^\s*\|/.test(bare)) return true;
  const next = to < text.length ? unquote(lineAt(text, to + 1)) : "";
  if (next.includes("|") && DIVIDER.test(next)) return true;
  for (let at = from; at > 0;) {
    const start = lineStartAt(text, at - 1);
    const prev = unquote(text.slice(start, at - 1));
    if (!prev.includes("|")) return false;
    if (DIVIDER.test(prev)) return true;
    at = start;
  }
  return false;
}

export function caretInTable(text: string, caret: number): boolean {
  const from = lineStartAt(text, caret);
  const to = lineEndAt(text, caret);
  return inTable(text, from, to, text.slice(from, to));
}

export function inFence(text: string, caret: number): boolean {
  if (!text.includes("```") && !text.includes("~~~")) return false;
  return inRanges(codeRanges(text), caret);
}

const MATH_OPEN: Record<string, string> = { $$: "$$", "\\[": "\\]" };

function mathClose(
  close: string | null,
  line: string,
  blank: boolean,
): string | null {
  if (close) return blank || line.includes(close) ? null : close;
  const opener = line.startsWith("$$")
    ? "$$"
    : line.startsWith("\\[")
      ? "\\["
      : "";
  if (!opener) return null;
  const shut = MATH_OPEN[opener]!;
  return line.slice(opener.length).includes(shut) ? null : shut;
}

export function inMath(text: string, caret: number): boolean {
  if (!text.includes("$$") && !text.includes("\\[")) return false;
  const code = fencedCode(text);
  let close: string | null = null;
  let at = 0;
  while (at <= caret) {
    const end = Math.min(lineEndAt(text, at), caret);
    if (!inRanges(code, at)) {
      const line = text.slice(at, end).trim();
      const blank = !text.slice(at, lineEndAt(text, at)).trim();
      close = mathClose(close, line, blank);
    }
    at = end + 1;
  }
  return close !== null;
}

function displayMath(text: string, code: SkipRange[]): SkipRange[] {
  const out: SkipRange[] = [];
  let close: string | null = null;
  let open = -1;
  for (let at = 0; at <= text.length;) {
    const to = lineEndAt(text, at);
    if (inRanges(code, at)) {
      at = to + 1;
      continue;
    }
    const line = text.slice(at, to).trim();
    const next = mathClose(close, line, !line);
    if (close === null && next !== null) open = at;
    else if (close !== null && next === null && line)
      out.push({ start: open, end: to });
    close = next;
    at = to + 1;
  }
  return out;
}

function dequote(text: string): string {
  return text.replace(/^(?:[ \t]{0,3}>[ \t]?)+(.*)$/gm, (all, rest: string) =>
    rest.padEnd(all.length),
  );
}

export function blockRanges(text: string): SkipRange[] {
  const plain = dequote(text);
  const code = fencedCode(plain);
  const math = text.includes("$$") || text.includes("\\[");
  if (!math) return code;
  return mergeRanges([...code, ...displayMath(plain, code)]);
}
