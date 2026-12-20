import type { SkipRange } from "./skipranges.ts";

export interface WordCounter {
  add(word: string, index: number): void;
  readonly total: number;
}

function rangeAt(ranges: SkipRange[], offset: number): SkipRange | null {
  let low = 0;
  let high = ranges.length - 1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    const range = ranges[mid]!;
    if (offset < range.start) high = mid - 1;
    else if (offset >= range.end) low = mid + 1;
    else return range;
  }
  return null;
}

const ENDS_DIGIT = /\p{N}$/u;
const STARTS_DIGIT = /^\p{N}/u;
const NUMBER_JOINERS = new Set([":", ",", "/"]);

export function createWordCounter(
  text: string,
  skip: SkipRange[],
): WordCounter {
  const solid = new Map<SkipRange, boolean>();
  let total = 0;
  let prevEnd = -1;
  let prevWord = "";
  let prevRange: SkipRange | null = null;

  const isSolid = (range: SkipRange): boolean => {
    let known = solid.get(range);
    if (known === undefined) {
      known = !/\s/.test(text.slice(range.start, range.end));
      solid.set(range, known);
    }
    return known;
  };

  const glued = (word: string, index: number): boolean => {
    if (prevEnd < 0) return false;
    const gap = text.slice(prevEnd, index);
    if (gap === "-") return true;
    return (
      NUMBER_JOINERS.has(gap) &&
      ENDS_DIGIT.test(prevWord) &&
      STARTS_DIGIT.test(word)
    );
  };

  return {
    add(word, index) {
      const range = skip.length ? rangeAt(skip, index) : null;
      const sameLink = !!range && range === prevRange && isSolid(range);
      if (!sameLink && !glued(word, index)) total++;
      prevEnd = index + word.length;
      prevWord = word;
      prevRange = range;
    },
    get total() {
      return total;
    },
  };
}
