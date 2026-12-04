import { narrowEdit } from "./docx/editdiff.ts";
import type { ParagraphEdit } from "./docx/editdiff.ts";

function spanEdits(
  before: string,
  after: string,
  offset: number,
): ParagraphEdit[] {
  const edits: ParagraphEdit[] = [];
  let index = 0;

  while (index < before.length) {
    if (before[index] === after[index]) {
      index += 1;
      continue;
    }
    const start = index;
    while (index < before.length && before[index] !== after[index]) {
      index += 1;
    }
    edits.push({
      start: offset + start,
      end: offset + index,
      text: after.slice(start, index),
    });
  }

  return edits;
}

const TOKEN = /[\p{L}\p{M}\p{N}]+|\s+|[^\p{L}\p{M}\p{N}\s]+/gu;
const TOKEN_BUDGET = 250_000;

function common(left: string[], right: string[]): number[][] {
  const table = Array.from({ length: left.length + 1 }, () =>
    new Array<number>(right.length + 1).fill(0),
  );
  for (let i = left.length - 1; i >= 0; i -= 1)
    for (let j = right.length - 1; j >= 0; j -= 1)
      table[i]![j] =
        left[i] === right[j]
          ? table[i + 1]![j + 1]! + 1
          : Math.max(table[i + 1]![j]!, table[i]![j + 1]!);
  return table;
}

function tokenEdits(
  before: string,
  after: string,
  offset: number,
): ParagraphEdit[] {
  const left = before.match(TOKEN) ?? [];
  const right = after.match(TOKEN) ?? [];
  if (left.length * right.length > TOKEN_BUDGET)
    return [narrowEdit(before, after, offset)];
  const table = common(left, right);
  const edits: ParagraphEdit[] = [];
  let i = 0;
  let j = 0;
  let at = 0;
  let gap: { from: number; text: string; old: string } | null = null;
  const flush = (): void => {
    if (gap) edits.push(narrowEdit(gap.old, gap.text, offset + gap.from));
    gap = null;
  };
  while (i < left.length || j < right.length) {
    if (i < left.length && j < right.length && left[i] === right[j]) {
      flush();
      at += left[i]!.length;
      i += 1;
      j += 1;
      continue;
    }
    gap ??= { from: at, text: "", old: "" };
    if (
      j < right.length &&
      (i >= left.length || table[i]![j + 1]! >= table[i + 1]![j]!)
    ) {
      gap.text += right[j]!;
      j += 1;
    } else {
      gap.old += left[i]!;
      at += left[i]!.length;
      i += 1;
    }
  }
  flush();
  return edits;
}

export function lineDiff(
  oldText: string,
  newText: string,
): ParagraphEdit[] | null {
  if (oldText === newText) return [];

  const before = oldText.split("\n");
  const after = newText.split("\n");

  if (before.length !== after.length) return null;

  const spans: ParagraphEdit[] = [];
  let offset = 0;

  for (let index = 0; index < before.length; index += 1) {
    if (before[index] !== after[index]) {
      if (before[index]!.length === after[index]!.length) {
        spans.push(...spanEdits(before[index]!, after[index]!, offset));
      } else {
        spans.push(...tokenEdits(before[index]!, after[index]!, offset));
      }
    }
    offset += before[index]!.length + 1;
  }

  return spans;
}
