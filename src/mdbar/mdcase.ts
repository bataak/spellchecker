import { linkRanges } from "../spell/codeskip.ts";
import type { Edit } from "./mdedit.ts";

const WORD_CHAR = /[\p{L}\p{N}'’]/u;

const TITLE_START = /(^|[\s\-–—(«"„/])(\p{L})/gu;

type CaseForm = "upper" | "title" | "lower";

function caseForm(part: string, form: CaseForm): string {
  if (form === "upper") return part.toLocaleUpperCase("mn");
  const lower = part.toLocaleLowerCase("mn");
  if (form === "lower") return lower;
  return lower.replace(
    TITLE_START,
    (_, lead: string, letter: string) => lead + letter.toLocaleUpperCase("mn"),
  );
}

function plainPieces(text: string, s: number, e: number): [number, number][] {
  const out: [number, number][] = [];
  let at = s;
  for (const link of linkRanges(text)) {
    if (link.end <= at || link.start >= e) continue;
    if (link.start > at) out.push([at, link.start]);
    at = link.end;
  }
  if (at < e) out.push([at, e]);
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
    out = out.slice(0, a) + caseForm(text.slice(a, b), form) + out.slice(b);
  return { text: out + text.slice(e), start: s, end: out.length };
}
