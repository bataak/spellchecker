import { tokenize } from "./spellchecker.ts";
import { casePattern, type CasePattern } from "./caseform.ts";
import { inRanges } from "./codeskip.ts";
import { mergeRanges, type SkipRange } from "./skipranges.ts";
import { isDashSuffix, type Token } from "./textcheck.ts";
import { replaceAllWord, wordAtCaret } from "./wordfix.ts";

export interface Replaced {
  readonly text: string;
  readonly caret: number;
}

export interface PendingFix {
  readonly original: string;
  readonly originalPattern: CasePattern;
  readonly dashSuffix: boolean;
  readonly start: number;
}

export function planSuggestion(
  text: string,
  token: Token,
  replacement: string,
  base: SkipRange[],
  fences: SkipRange[],
  marked?: readonly Token[],
): Replaced | null {
  const skip = mergeRanges([...base, ...fences]);

  if (text.slice(token.start, token.end) !== token.word) return null;
  const inFence = inRanges(fences, token.start);
  const onlyAt = inFence || isDashSuffix(text, token) ? token.start : null;
  const targets =
    marked?.map(({ word, start }) => ({ word, index: start })) ??
    [...tokenize(text)].filter((hit) => hit.word === token.word);
  if (!marked && !targets.some((hit) => hit.index === token.start)) {
    targets.push({ word: token.word, index: token.start });
    targets.sort((a, b) => a.index - b.index);
  }
  const next = replaceAllWord(
    text,
    token.word.toLowerCase(),
    replacement,
    token.end,
    casePattern(token.word),
    onlyAt,
    inFence ? base : skip,
    targets,
    token,
  );
  return next.text === text ? null : next;
}

export function pendingFixFor(text: string, token: Token): PendingFix {
  return {
    original: token.word.toLowerCase(),
    originalPattern: casePattern(token.word),
    dashSuffix: isDashSuffix(text, token),
    start: token.start,
  };
}

export function editedWord(text: string, pos: number): Token | null {
  if (pos > 0 && /[\s\p{P}\p{S}]/u.test(text.charAt(pos - 1))) {
    const prev = wordAtCaret(text, pos - 1);
    if (prev && prev.end === pos - 1) return prev;
  }
  return wordAtCaret(text, pos);
}

export type FixStep =
  | { readonly kind: "drop" }
  | { readonly kind: "wait" }
  | { readonly kind: "check"; readonly word: string };

export function nextFixStep(
  fix: PendingFix,
  text: string,
  pos: number,
): FixStep {
  if (fix.dashSuffix) return { kind: "drop" };
  const edited = editedWord(text, pos);
  if (!edited) return { kind: "wait" };
  if (edited.start !== fix.start) return { kind: "drop" };
  if (edited.word.toLowerCase() === fix.original) return { kind: "wait" };
  if (fix.original.length - edited.word.length > 2) return { kind: "wait" };
  return { kind: "check", word: edited.word };
}

export function propagateFix(
  text: string,
  pos: number,
  fix: PendingFix,
  word: string,
  skip: SkipRange[],
  marked?: readonly Token[],
): Replaced | null {
  const next = replaceAllWord(
    text,
    fix.original,
    word,
    pos,
    fix.originalPattern || "lower",
    null,
    skip,
    marked?.map(({ word, start }) => ({ word, index: start })),
  );
  return next.text === text ? null : next;
}
