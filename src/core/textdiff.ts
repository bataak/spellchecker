export interface Patch {
  readonly from: number;
  readonly to: number;
  readonly insert: string;
}

export function minimalDiff(before: string, after: string): Patch | null {
  if (before === after) return null;

  const max = Math.min(before.length, after.length);
  let a = 0;
  while (a < max && before.charCodeAt(a) === after.charCodeAt(a)) a += 1;
  // Avoid cutting a UTF-16 surrogate pair when the two characters share a half.
  const splitsPair = (text: string, offset: number): boolean =>
    text.charCodeAt(offset - 1) >= 0xd800 &&
    text.charCodeAt(offset - 1) <= 0xdbff &&
    text.charCodeAt(offset) >= 0xdc00 &&
    text.charCodeAt(offset) <= 0xdfff;
  if (splitsPair(before, a) || splitsPair(after, a)) a -= 1;

  let b = 0;
  while (
    b < max - a &&
    before.charCodeAt(before.length - 1 - b) ===
      after.charCodeAt(after.length - 1 - b)
  )
    b += 1;
  if (
    splitsPair(before, before.length - b) ||
    splitsPair(after, after.length - b)
  )
    b -= 1;

  return {
    from: a,
    to: before.length - b,
    insert: after.slice(a, after.length - b),
  };
}
