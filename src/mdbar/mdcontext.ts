import { tableBodyLine, tableHeader } from "../markdown/blocks.ts";
import { escapedAt, lineStartAt, lineEndAt } from "../core/text.ts";
import { inRanges, fencedCode } from "../spell/codeskip.ts";
import { inlineRanges, codeRanges, mergeRanges } from "../spell/skipranges.ts";
import type { SkipRange } from "../spell/skipranges.ts";

export const DIVIDER = /^[\s|:-]*-[\s|:-]*$/;

export const PAGE_BREAK = /^\s*\\newpage\s*$/;

const QUOTED = /^(?:[ \t]{0,3}>[ \t]?)+/;

export function unquote(line: string): string {
  return line.replace(QUOTED, "");
}

let lastTableText = "";
let tableLines = new Set<number>();

function tableLineStarts(text: string): Set<number> {
  if (text === lastTableText) return tableLines;
  const rows = new Set<number>();
  const lines = text.split("\n").map((raw) => {
    const prefix = QUOTED.exec(raw)?.[0] ?? "";
    return {
      body: raw.slice(prefix.length),
      depth: prefix.split(">").length - 1,
    };
  });
  let inside = false;
  let offset = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const next = lines[i + 1];
    inside =
      (inside &&
        line.depth === lines[i - 1]?.depth &&
        tableBodyLine(line.body)) ||
      (next?.depth === line.depth &&
        tableHeader(line.body, next.body) !== null);
    if (inside) rows.add(offset);
    offset = lineEndAt(text, offset) + 1;
  }
  lastTableText = text;
  tableLines = rows;
  return rows;
}

export function inTable(
  text: string,
  from: number,
  _to: number,
  line: string,
): boolean {
  if (!line.includes("|")) return false;
  return /^\s*\|/.test(unquote(line)) || tableLineStarts(text).has(from);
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

function markerPattern(marker: string): RegExp {
  if (marker === "*") return /(?<!\*)\*(?!\*)/g;
  return new RegExp(marker.replace(/[*`]/g, "\\$&"), "g");
}

function visibleMarkers(content: string, marker: string): number[] {
  const code =
    marker !== "`" && content.includes("`") ? inlineRanges(content, []) : [];
  return [...content.matchAll(markerPattern(marker))]
    .map((match) => match.index)
    .filter(
      (at) =>
        !inRanges(code, at) &&
        !escapedAt(content, at) &&
        (!/\s/.test(content[at - 1] ?? " ") ||
          !/\s/.test(content[at + marker.length] ?? " ")),
    );
}

export function pairedInside(content: string, marker: string): boolean {
  const n = visibleMarkers(content, marker).length;
  return n > 0 && n % 2 === 0;
}

export function stripMarkers(inside: string, marker: string): string {
  const positions = new Set(visibleMarkers(inside, marker));
  return inside.replace(markerPattern(marker), (match: string, at: number) =>
    positions.has(at) ? "" : match,
  );
}
export function cutsInlineCode(
  text: string,
  start: number,
  end: number,
): boolean {
  return (
    text.includes("`") &&
    inlineRanges(text, []).some(
      ({ start: a, end: b }) =>
        (start > a && start < b) || (end > a && end < b),
    )
  );
}
