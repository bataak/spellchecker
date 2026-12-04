import { readAttr, scanXml } from "../docx/xml.ts";
import { decodeXml } from "../xmlencoding.ts";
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

function slideOrder(names: string[]): string[] {
  const rank = (name: string): number =>
    name.startsWith("ppt/slides/") ? 0 : 1;
  const num = (name: string): number => {
    const match = /(\d+)\.xml$/.exec(name);
    return match === null ? 0 : Number.parseInt(match[1]!, 10);
  };

  return [...names].sort((left, right) => {
    const byRank = rank(left) - rank(right);
    return byRank !== 0 ? byRank : num(left) - num(right);
  });
}

function relationships(
  pkg: ZipPackage,
  source: string,
  type: string,
): Map<string, string> {
  const slash = source.lastIndexOf("/");
  const folder = source.slice(0, slash + 1);
  const raw =
    pkg.entries[folder + "_rels/" + source.slice(slash + 1) + ".rels"];
  const targets = new Map<string, string>();
  if (!raw) return targets;
  const xml = decodeXml(raw);
  scanXml(
    xml,
    (tag) => {
      if (
        tag.kind === "close" ||
        (tag.name !== "Relationship" && tag.name !== "rels:Relationship")
      )
        return;
      if (
        readAttr(xml, tag, "TargetMode") === "External" ||
        !readAttr(xml, tag, "Type")?.endsWith("/" + type)
      )
        return;
      const id = readAttr(xml, tag, "Id");
      const target = readAttr(xml, tag, "Target");
      if (!id || !target) return;
      const resolved = new URL(target, "https://package.invalid/" + source);
      const path = decodeURIComponent(resolved.pathname.slice(1));
      if (Object.hasOwn(pkg.entries, path)) targets.set(id, path);
    },
    () => {},
  );
  return targets;
}

function presentationOrder(pkg: ZipPackage): string[] {
  const main = "ppt/presentation.xml";
  const raw = pkg.entries[main];
  if (!raw || !pkg.entries["ppt/_rels/presentation.xml.rels"])
    return slideOrder(pkg.order.filter((name) => SLIDE_PARTS.test(name)));
  const xml = decodeXml(raw);
  const targets = relationships(pkg, main, "slide");
  const slides: string[] = [];
  let inList = false;
  scanXml(
    xml,
    (tag) => {
      if (tag.name === "p:sldIdLst") inList = tag.kind === "open";
      else if (inList && tag.name === "p:sldId" && tag.kind !== "close") {
        const path = targets.get(readAttr(xml, tag, "r:id") ?? "");
        if (path) slides.push(path);
      }
    },
    () => {},
  );
  return [
    ...slides,
    ...slides.flatMap((path) => [
      ...relationships(pkg, path, "notesSlide").values(),
    ]),
  ];
}

export function openPptx(bytes: Uint8Array): PptxDoc {
  const pkg = readZip(bytes);
  const names = presentationOrder(pkg);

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
