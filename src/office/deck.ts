import {
  isBlankRow,
  isFigure,
  parseInline,
  type Block,
  type Inline,
} from "../markdown.ts";
import type { Deck } from "../doc/slides.ts";
import { guillemets } from "./apply.ts";
import type { Align, IrImage, IrRun } from "./docir.ts";
import { flatten } from "./flatten.ts";
import {
  tableLook,
  tableStrokes,
  type TableLook,
  type TableStrokes,
} from "../markdown/tablelook.ts";

export type LineKind = "para" | "bullet" | "number";

export interface DeckLine {
  readonly kind: LineKind;
  readonly start?: number;
  readonly depth?: number;
  readonly runs: readonly IrRun[];
}

export interface DeckTable {
  readonly header: boolean;
  readonly align: readonly (Align | null)[];
  readonly rows: readonly (readonly (readonly IrRun[])[])[];
  readonly strokes: TableStrokes;
  readonly rule?: readonly number[];
  readonly share?: number;
  readonly rowCm?: number;
}

export type DeckPart =
  | { readonly kind: "text"; readonly lines: readonly DeckLine[] }
  | { readonly kind: "table"; readonly table: DeckTable }
  | { readonly kind: "image"; readonly images: readonly IrImage[] };

export interface DeckSlide {
  readonly title: readonly IrRun[] | null;
  readonly lines: readonly DeckLine[];
  readonly parts: readonly DeckPart[];
  readonly notes: readonly DeckLine[];
  readonly section?: boolean;
}

export interface DeckDoc {
  readonly title: readonly IrRun[] | null;
  readonly subtitle: readonly (readonly IrRun[])[];
  readonly slides: readonly DeckSlide[];
  readonly coverNotes: readonly DeckLine[];
}

function runs(children: readonly Inline[]): IrRun[] {
  return flatten(children).map((run) =>
    run.mono ? run : { ...run, text: guillemets(run.text) },
  );
}

function mark(list: readonly IrRun[], extra: Partial<IrRun>): IrRun[] {
  return list.map((run) => ({ ...run, ...extra }));
}

const ALIGN: Readonly<Record<string, Align>> = {
  left: "start",
  center: "center",
  right: "end",
};

function slideStrokes(
  rules: TableLook["rules"],
  header: boolean,
): TableStrokes {
  const strokes = tableStrokes(rules, header);
  return rules === null && !header
    ? { ...strokes, top: 2, bottom: 2 }
    : strokes;
}

function deckTable(
  block: Extract<Block, { type: "table" }>,
  look: TableLook | null,
): DeckTable {
  const blank = isBlankRow(block.rows[0]);
  return {
    header: !blank,
    strokes: slideStrokes(look?.rules ?? null, !blank),
    ...(block.rule ? { rule: block.rule } : {}),
    ...(look?.share ? { share: look.share } : {}),
    ...(look?.rowCm ? { rowCm: look.rowCm } : {}),
    align: block.align.map((value) => (value ? ALIGN[value]! : null)),
    rows: (blank ? block.rows.slice(1) : block.rows).map((row) =>
      row.map(runs),
    ),
  };
}

function imagesOf(children: readonly Inline[]): IrImage[] {
  return flatten(children).flatMap((run) => (run.image ? [run.image] : []));
}

function withoutImages(children: readonly Inline[]): Inline[] {
  const out: Inline[] = [];
  let cut = false;
  for (const node of children) {
    if (node.type === "image") {
      cut = true;
      continue;
    }
    const last = out.at(-1);
    if (
      cut &&
      node.type === "text" &&
      (last === undefined || (last.type === "text" && last.value.endsWith(" ")))
    )
      out.push({ ...node, value: node.value.replace(/^ +/, "") });
    else if (
      node.type === "strong" ||
      node.type === "em" ||
      node.type === "del" ||
      node.type === "link"
    )
      out.push({ ...node, children: withoutImages(node.children) });
    else out.push(node);
    cut = false;
  }
  return out;
}

function cellImages(cells: readonly (readonly Inline[])[]): IrImage[] {
  return cells.flatMap(imagesOf);
}

function parts(blocks: readonly Block[]): DeckPart[] {
  const out: DeckPart[] = [];
  let pending: Block[] = [];
  const flush = (): void => {
    const text = lines(pending);
    if (text.length) out.push({ kind: "text", lines: text });
    pending = [];
  };
  const visit = (list: readonly Block[], look: TableLook | null): void => {
    for (const b of list) {
      if (b.type === "table") {
        flush();
        const images = cellImages(b.rows.flat());
        const rows = b.rows.map((row) => row.map(withoutImages));
        out.push({ kind: "table", table: deckTable({ ...b, rows }, look) });
        if (images.length) out.push({ kind: "image", images });
      } else if (b.type === "list" && cellImages(b.items).length) {
        pending.push({ ...b, items: b.items.map(withoutImages) });
        flush();
        out.push({ kind: "image", images: cellImages(b.items) });
      } else if (b.type === "paragraph" && isFigure(b.children)) {
        flush();
        out.push({ kind: "image", images: imagesOf(b.children) });
      } else if (b.type === "paragraph" && imagesOf(b.children).length) {
        pending.push({ ...b, children: withoutImages(b.children) });
        flush();
        out.push({ kind: "image", images: imagesOf(b.children) });
      } else if (b.type === "div" && !b.classes.includes("notes"))
        visit(b.children, tableLook(b.classes, b.keys));
      else pending.push(b);
    }
  };
  visit(blocks, null);
  flush();
  return out;
}

function listLines(b: Extract<Block, { type: "list" }>): DeckLine[] {
  const counts: number[] = [];
  let prev: { depth: number; ordered: boolean } | null = null;
  return b.items.map((item, index) => {
    const level = b.levels?.[index];
    const depth = level?.depth ?? 0;
    const ordered = level?.ordered ?? b.ordered;
    counts.length = depth + 1;
    const fresh = !prev || prev.depth < depth;
    const at = fresh ? (level?.start ?? b.start) : (counts[depth] ?? 0) + 1;
    counts[depth] = at;
    const resumed = !fresh && (prev!.depth !== depth || !prev!.ordered);
    prev = { depth, ordered };
    const line: DeckLine = ordered
      ? {
          kind: "number",
          runs: runs(item),
          ...(fresh || resumed ? { start: at } : {}),
        }
      : { kind: "bullet", runs: runs(item) };
    return depth ? { ...line, depth } : line;
  });
}

function lines(blocks: readonly Block[]): DeckLine[] {
  const out: DeckLine[] = [];
  for (const b of blocks) {
    if (b.type === "paragraph")
      out.push({ kind: "para", runs: runs(b.children) });
    else if (b.type === "heading")
      out.push({ kind: "para", runs: mark(runs(b.children), { bold: true }) });
    else if (b.type === "list") out.push(...listLines(b));
    else if (b.type === "div") {
      if (!b.classes.includes("notes")) out.push(...lines(b.children));
    } else if (b.type === "quote")
      for (const line of lines(b.children))
        out.push({ ...line, runs: mark(line.runs, { italic: true }) });
    else if (b.type === "codeblock" || b.type === "math" || b.type === "latex")
      for (const text of b.value.split("\n"))
        out.push({ kind: "para", runs: [{ text, mono: true }] });
    else if (b.type === "table")
      b.rows.forEach((row, index) => {
        if (index === 0 && isBlankRow(row)) return;
        const cells: IrRun[] = [];
        row.forEach((cell, i) => {
          if (i > 0) cells.push({ text: " | " });
          cells.push(...runs(cell));
        });
        out.push({
          kind: "para",
          runs: index === 0 ? mark(cells, { bold: true }) : cells,
        });
      });
  }
  return out;
}

export interface DeckVisitor<T> {
  cover(title: readonly IrRun[]): T;
  section(slide: DeckSlide): T;
  content(slide: DeckSlide): T;
}

export function mapDeck<T>(doc: DeckDoc, visit: DeckVisitor<T>): T[] {
  const out: T[] = [];
  if (doc.title !== null) out.push(visit.cover(doc.title));
  for (const slide of doc.slides)
    out.push(slide.section ? visit.section(slide) : visit.content(slide));
  return out;
}

export function deckImages(doc: DeckDoc): IrImage[] {
  return doc.slides.flatMap((slide) =>
    slide.parts.flatMap((part) => (part.kind === "image" ? part.images : [])),
  );
}

export function deckDoc(deck: Deck): DeckDoc {
  const meta = [deck.meta.author, deck.meta.institute, deck.meta.date]
    .filter((value): value is string => value !== undefined && value !== "")
    .map((value) => runs(parseInline(value)));
  return {
    title: deck.title === null ? null : runs(deck.title),
    subtitle: [...deck.subtitle.map(runs), ...meta],
    coverNotes: lines(deck.coverNotes),
    slides: deck.slides.map((slide) => ({
      title: slide.title === null ? null : runs(slide.title),
      lines: lines(slide.blocks),
      parts: parts(slide.blocks),
      notes: lines(slide.notes),
      ...(slide.section ? { section: true } : {}),
    })),
  };
}
