import { lineEndAt, lineStartAt } from "../core/text.ts";
import { fencedCode, skipRanges } from "../spell/codeskip.ts";
import { divFence, type Edit } from "./mdedit.ts";

const WORD_CHAR = /[\p{L}\p{M}\p{N}'’]/u;

const TITLE_START = /(^|[\s\-–—(«"„/*_~[])(\p{L})/gu;

type CaseForm = "upper" | "title" | "lower";

function caseForm(part: string, form: CaseForm, lead = ""): string {
  if (form === "upper") return part.toLocaleUpperCase("mn");
  const lower = part.toLocaleLowerCase("mn");
  if (form === "lower") return lower;
  return (lead + lower)
    .replace(
      TITLE_START,
      (_, l: string, letter: string) => l + letter.toLocaleUpperCase("mn"),
    )
    .slice(lead.length);
}

function plainPieces(text: string, s: number, e: number): [number, number][] {
  const out: [number, number][] = [];
  let at = s;
  const skip = [
    ...skipRanges(text),
    ...fencedCode(text),
    ...lineRanges(text, s, e, (from) => divFence(text, from)),
  ].sort((x, y) => x.start - y.start);
  for (const r of skip) {
    if (r.end <= at || r.start >= e) continue;
    if (r.start > at) out.push([at, r.start]);
    at = Math.max(at, r.end);
  }
  if (at < e) out.push([at, e]);
  return out;
}

function lineRanges(
  text: string,
  s: number,
  e: number,
  keep: (from: number) => boolean,
): { start: number; end: number }[] {
  const out: { start: number; end: number }[] = [];
  for (let from = lineStartAt(text, s); from <= e;) {
    const to = lineEndAt(text, from);
    if (keep(from)) out.push({ start: from, end: to });
    from = to + 1;
  }
  return out;
}

export function cycleCase(text: string, start: number, end: number): Edit {
  let s = start;
  let e = end;
  if (s === e) {
    while (s > 0 && WORD_CHAR.test(text[s - 1]!)) s -= 1;
    while (e < text.length && WORD_CHAR.test(text[e]!)) e += 1;
  }
  const pieces = plainPieces(text, s, e);
  const part = pieces.map(([a, b]) => text.slice(a, b)).join("");
  const upper = caseForm(part, "upper");
  const lower = caseForm(part, "lower");
  const title = caseForm(part, "title");
  const form: CaseForm =
    part === lower && part !== upper
      ? "upper"
      : part === upper && part !== lower && title !== part
        ? "title"
        : "lower";
  let out = text.slice(0, e);
  for (const [a, b] of [...pieces].reverse())
    out =
      out.slice(0, a) +
      caseForm(text.slice(a, b), form, text[a - 1] ?? "") +
      out.slice(b);
  return { text: out + text.slice(e), start: s, end: out.length };
}
