import { parsePart, SLIDE_VOCAB } from "../docx/parse.ts";
import { applyEdits, buildIndex } from "../textdoc.ts";
import type { SaveResult, TextEdit, TextIndex } from "../textdoc.ts";
import { readZip, writeZip } from "../zip.ts";
import type { ZipPackage } from "../zip.ts";
import type { DocxPart } from "../docx/parse.ts";

export interface PptxDoc extends TextIndex {
  pkg: ZipPackage;
}

export const SLIDE_PARTS = /^ppt\/(slides|notesSlides)\/[a-zA-Z]+\d+\.xml$/;

const decoder = new TextDecoder("utf-8");

function deckOrder(entries: Record<string, Uint8Array>): string[] {
  const deck = entries["ppt/presentation.xml"];
  const rels = entries["ppt/_rels/presentation.xml.rels"];
  if (!deck || !rels) return [];
  const targets = new Map<string, string>();
  for (const rel of decoder.decode(rels).matchAll(/<Relationship\b[^>]*>/g)) {
    const id = /\bId="([^"]+)"/.exec(rel[0])?.[1];
    const target = /\bTarget="([^"]+)"/.exec(rel[0])?.[1];
    if (id && target)
      targets.set(id, "ppt/" + target.replace(/^\/?(?:ppt\/)?/, ""));
  }
  const order: string[] = [];
  for (const slide of decoder.decode(deck).matchAll(/<p:sldId\b[^>]*>/g)) {
    const id = /\br:id="([^"]+)"/.exec(slide[0])?.[1];
    const target = id && targets.get(id);
    if (target) order.push(target);
  }
  return order;
}

function slideOrder(
  names: string[],
  entries: Record<string, Uint8Array>,
): string[] {
  const listed = deckOrder(entries);
  const rank = (name: string): number => {
    if (!name.startsWith("ppt/slides/")) return listed.length + 1;
    const at = listed.indexOf(name);
    return at < 0 ? listed.length : at;
  };
  const num = (name: string): number => {
    const match = /(\d+)\.xml$/.exec(name);
    return match === null ? 0 : Number.parseInt(match[1]!, 10);
  };

  return [...names].sort((left, right) => {
    const byRank = rank(left) - rank(right);
    return byRank !== 0 ? byRank : num(left) - num(right);
  });
}

export function openPptx(bytes: Uint8Array): PptxDoc {
  const pkg = readZip(bytes);
  const names = slideOrder(
    pkg.order.filter((name) => SLIDE_PARTS.test(name)),
    pkg.entries,
  );

  if (names.length === 0) throw new Error("ppt/slides not found");

  const parts: DocxPart[] = [];
  for (const name of names) {
    const data = pkg.entries[name];
    if (data !== undefined)
      parts.push(parsePart(name, decoder.decode(data), SLIDE_VOCAB));
  }

  return { pkg, ...buildIndex(parts, 2) };
}

export function savePptx(doc: PptxDoc, edits: TextEdit[]): SaveResult {
  return applyEdits(doc.pkg, doc, edits, (pkg) => writeZip(pkg));
}
