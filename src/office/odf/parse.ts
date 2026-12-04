import { readAttr, scanXml } from "../docx/xml.ts";
import type { TagInfo } from "../docx/xml.ts";
import type { DocxPart, Paragraph, TextNode } from "../docx/parse.ts";

export const PARAGRAPHS: ReadonlySet<string> = new Set(["text:p", "text:h"]);

export const SKIPPED_ELEMENTS: ReadonlySet<string> = new Set([
  "office:annotation",
  "office:binary-data",
  "draw:image",
  "draw:object",
  "draw:object-ole",
  "svg:title",
  "svg:desc",
  "text:tracked-changes",
  "text:deletion",
  "text:note-citation",
  "text:index-body",
  "text:table-of-content",
]);

const SEPARATORS: Record<string, string> = {
  "text:line-break": "\n",
};

function spanStyle(xml: string, tag: TagInfo): string {
  return readAttr(xml, tag, "text:style-name") ?? "";
}

function spaces(xml: string, tag: TagInfo): string {
  const count = Number.parseInt(readAttr(xml, tag, "text:c") ?? "1", 10);
  return " ".repeat(Number.isFinite(count) && count > 0 ? count : 1);
}

interface Span {
  readonly start: number;
  readonly end: number;
}

function glyphOf(xml: string, tag: TagInfo): string | null {
  if (tag.name === "text:s") return spaces(xml, tag);
  if (tag.name === "text:tab") return "\t";
  return SEPARATORS[tag.name] ?? null;
}

function odfNode(
  tag: { start: number; end: number },
  content: { start: number; end: number },
  glyph: boolean,
  runProps: string,
  text: string,
  textStart: number,
): TextNode {
  return {
    tagStart: tag.start,
    tagEnd: tag.end,
    contentStart: content.start,
    contentEnd: content.end,
    selfClosing: glyph,
    glyph,
    wrap: null,
    attrs: "",
    preserve: true,
    runProps,
    text,
    textStart,
  };
}

function pageNavigation(ids: string, depth: number) {
  const shapes = new Map<string, Paragraph[]>();
  for (const id of ids.trim().split(/\s+/)) shapes.set(id, []);
  const other: Paragraph[] = [];
  let target = other;
  let shapeDepth = -1;

  return {
    enter(xml: string, tag: TagInfo, at: number) {
      if (shapeDepth !== -1 || !tag.name.startsWith("draw:")) return;
      const id = readAttr(xml, tag, "xml:id") ?? readAttr(xml, tag, "draw:id");
      const shape = id === null ? undefined : shapes.get(id);
      if (shape !== undefined) {
        target = shape;
        shapeDepth = at;
      }
    },
    add(paragraph: Paragraph) {
      target.push(paragraph);
    },
    close(at: number, paragraphs: Paragraph[]): boolean {
      if (shapeDepth === at) {
        target = other;
        shapeDepth = -1;
      }
      if (at !== depth) return false;
      for (const group of [...shapes.values(), other]) {
        for (const paragraph of group) {
          paragraph.index = paragraphs.length;
          paragraphs.push(paragraph);
        }
      }
      return true;
    },
  };
}

function slideOrder(xml: string, paragraphs: Paragraph[]) {
  let page: ReturnType<typeof pageNavigation> | null = null;
  return {
    open(tag: TagInfo, stack: readonly string[]): void {
      const presentation = stack.at(-2) === "office:presentation";
      if (tag.name !== "draw:page" || !presentation)
        return page?.enter(xml, tag, stack.length);
      const ids = readAttr(xml, tag, "draw:nav-order");
      if (ids) page = pageNavigation(ids, stack.length);
    },
    add(paragraph: Paragraph): void {
      if (page) page.add(paragraph);
      else paragraphs.push(paragraph);
    },
    close(depth: number): void {
      if (page?.close(depth, paragraphs)) page = null;
    },
  };
}

export function parseOdfPart(name: string, xml: string): DocxPart {
  const paragraphs: Paragraph[] = [];
  const stack: string[] = [];
  const skipMarks: number[] = [];
  const styleStack: string[] = [];

  const order = slideOrder(xml, paragraphs);
  let paragraphDepth = -1;
  let paragraphStart = -1;
  let buffer = "";
  let nodes: TextNode[] = [];
  let styleId: string | null = null;

  const skipping = (): boolean => skipMarks.length > 0;
  const collecting = (): boolean => paragraphDepth >= 0 && !skipping();
  const currentStyle = (): string =>
    styleStack.length > 0 ? styleStack[styleStack.length - 1]! : "";

  let pairedGlyph: { start: number; char: string; depth: number } | null = null;

  const placeGlyph = (span: Span, char: string | null): void => {
    if (char === null) return;
    const at = { start: span.end, end: span.end };
    if (char !== "\n")
      nodes.push(odfNode(span, at, true, currentStyle(), char, buffer.length));
    buffer += char;
  };

  const onSelf = (tag: TagInfo): void => {
    if (SKIPPED_ELEMENTS.has(tag.name) || !collecting()) return;
    placeGlyph(tag, glyphOf(xml, tag));
  };

  const openParagraph = (tag: TagInfo): void => {
    paragraphDepth = stack.length;
    paragraphStart = tag.start;
    buffer = "";
    nodes = [];
    styleId = readAttr(xml, tag, "text:style-name");
    styleStack.length = 0;
  };

  const onOpen = (tag: TagInfo): void => {
    const tagName = tag.name;
    stack.push(tagName);
    const paragraph = PARAGRAPHS.has(tagName);
    if (SKIPPED_ELEMENTS.has(tagName) || (paragraph && paragraphDepth >= 0)) {
      skipMarks.push(stack.length);
      return;
    }
    if (skipping()) return;
    const glyph = collecting() ? glyphOf(xml, tag) : null;
    if (glyph !== null) {
      pairedGlyph = { start: tag.start, char: glyph, depth: stack.length };
      skipMarks.push(stack.length);
      return;
    }
    order.open(tag, stack);
    if (paragraph) openParagraph(tag);
    else if (tagName === "text:span" && paragraphDepth >= 0)
      styleStack.push(spanStyle(xml, tag));
  };

  const closeParagraph = (tag: TagInfo): void => {
    order.add({
      part: name,
      index: paragraphs.length,
      rawStart: paragraphStart,
      rawEnd: tag.end,
      text: buffer,
      nodes,
      styleId,
      stale: [],
    });
    paragraphDepth = -1;
    styleStack.length = 0;
  };

  const onClose = (tag: TagInfo): void => {
    const tagName = tag.name;
    if (skipMarks[skipMarks.length - 1] === stack.length) {
      skipMarks.pop();
      const glyph = pairedGlyph?.depth === stack.length ? pairedGlyph : null;
      if (glyph) placeGlyph({ start: glyph.start, end: tag.end }, glyph.char);
      if (glyph) pairedGlyph = null;
      stack.pop();
      return;
    }
    if (!skipping()) {
      if (tagName === "text:span" && styleStack.length > 0) styleStack.pop();
      else if (PARAGRAPHS.has(tagName) && paragraphDepth === stack.length)
        closeParagraph(tag);
      order.close(stack.length);
    }
    stack.pop();
  };

  const handlers = { self: onSelf, open: onOpen, close: onClose };

  const onText = (start: number, end: number, text: string): void => {
    if (!collecting() || text === "") return;

    const tag = { start, end: start };
    const content = { start, end };
    nodes.push(
      odfNode(tag, content, false, currentStyle(), text, buffer.length),
    );

    buffer += text;
  };

  scanXml(xml, (tag) => handlers[tag.kind](tag), onText);

  return { name, xml, paragraphs };
}
