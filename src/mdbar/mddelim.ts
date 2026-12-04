function markerPattern(marker: string): RegExp {
  if (marker === "*") return /(?<!\*)\*(?!\*)/g;
  return new RegExp(marker.replace(/[*`]/g, "\\$&"), "g");
}

function codeSpans(content: string): [number, number][] {
  const spans: [number, number][] = [];
  const runs = [...content.matchAll(/`+/g)];
  for (let i = 0; i < runs.length; i += 1) {
    const open = runs[i]!;
    const close = runs.findIndex(
      (run, j) => j > i && run[0].length === open[0].length,
    );
    if (close < 0) continue;
    spans.push([open.index, runs[close]!.index + open[0].length]);
    i = close;
  }
  return spans;
}

function delimiters(content: string, marker: string): number[] {
  if (marker === "`") return [...content.matchAll(/`/g)].map((m) => m.index);
  const code = codeSpans(content);
  const blank = (ch: string | undefined): boolean => !ch || /\s/.test(ch);
  return [...content.matchAll(markerPattern(marker))]
    .map((m) => m.index)
    .filter(
      (at) =>
        !code.some(([a, b]) => a <= at && at < b) &&
        !(blank(content[at - 1]) && blank(content[at + marker.length])),
    );
}

export function pairedInside(content: string, marker: string): boolean {
  const n = delimiters(content, marker).length;
  return n > 0 && n % 2 === 0;
}

export function withoutDelimiters(content: string, marker: string): string {
  let out = content;
  for (const at of delimiters(content, marker).reverse())
    out = out.slice(0, at) + out.slice(at + marker.length);
  return out;
}
