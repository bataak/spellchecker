import { decodeXml } from "../xmltext.ts";
import { readAttr, scanXml } from "../docx/xml.ts";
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

const PACKAGE = "https://package.invalid";

function partPath(target: string, source: string): string | null {
  try {
    const url = new URL(target, PACKAGE + "/" + source);
    return url.origin === PACKAGE
      ? decodeURIComponent(url.pathname.slice(1))
      : null;
  } catch {
    return null;
  }
}

function relationships(
  pkg: ZipPackage,
  source: string,
  type: string,
): Map<string, string> {
  const slash = source.lastIndexOf("/") + 1;
  const dir = source.slice(0, slash);
  const data = pkg.entries[dir + "_rels/" + source.slice(slash) + ".rels"];
  const targets = new Map<string, string>();
  if (!data) return targets;
  const xml = decodeXml(data);
  scanXml(
    xml,
    (tag) => {
      if (
        tag.kind === "close" ||
        (tag.name !== "pkg:Relationship" && tag.name !== "Relationship")
      )
        return;
      const kind = readAttr(xml, tag, "Type");
      if (
        (kind && !kind.endsWith("/" + type)) ||
        readAttr(xml, tag, "TargetMode") === "External"
      )
        return;
      const id = readAttr(xml, tag, "Id");
      const target = readAttr(xml, tag, "Target");
      if (!id || !target) return;
      const path = partPath(target, source);
      if (path !== null && Object.hasOwn(pkg.entries, path))
        targets.set(id, path);
    },
    () => {},
  );
  return targets;
}

function orderedParts(pkg: ZipPackage): string[] {
  const source = "ppt/presentation.xml";
  const data = pkg.entries[source];
  const slides = new Set<string>();
  if (data) {
    const targets = relationships(pkg, source, "slide");
    const xml = decodeXml(data);
    scanXml(
      xml,
      (tag) => {
        if (tag.kind === "close" || tag.name !== "p:sldId") return;
        const id = readAttr(xml, tag, "r:id");
        const slide = id && targets.get(id);
        if (slide) slides.add(slide);
      },
      () => {},
    );
  }

  const numbered = pkg.order
    .filter((name) => SLIDE_PARTS.test(name))
    .sort((left, right) =>
      left.localeCompare(right, undefined, { numeric: true }),
    );
  for (const name of numbered)
    if (name.startsWith("ppt/slides/")) slides.add(name);
  const notes = new Set(
    numbered.filter((name) => name.startsWith("ppt/notesSlides/")),
  );
  for (const slide of slides)
    for (const name of relationships(pkg, slide, "notesSlide").values())
      notes.add(name);
  return [...slides, ...notes];
}

export function openPptx(bytes: Uint8Array): PptxDoc {
  const pkg = readZip(bytes);
  const names = orderedParts(pkg);
  if (names.length === 0) throw new Error("ppt/slides not found");

  const parts: DocxPart[] = [];
  for (const name of names) {
    const data = pkg.entries[name];
    if (data !== undefined)
      parts.push(parsePart(name, decodeXml(data), SLIDE_VOCAB));
  }

  return { pkg, ...buildIndex(parts, 2) };
}

export function savePptx(doc: PptxDoc, edits: TextEdit[]): SaveResult {
  return applyEdits(doc.pkg, doc, edits, (pkg) => writeZip(pkg));
}
