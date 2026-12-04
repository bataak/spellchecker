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

export function parseOdfPart(name: string, xml: string): DocxPart {
  const paragraphs: Paragraph[] = [];
  const stack: string[] = [];
  const skipMarks: number[] = [];
  const styleStack: string[] = [];

  let navigation: ReturnType<typeof pageNavigation> | null = null;
  let paragraphDepth = -1;
  let paragraphStart = -1;
  let buffer = "";
  let nodes: TextNode[] = [];
  let styleId: string | null = null;

  const skipping = (): boolean => skipMarks.length > 0;
  const collecting = (): boolean => paragraphDepth >= 0 && !skipping();
  const currentStyle = (): string =>
    styleStack.length > 0 ? styleStack[styleStack.length - 1]! : "";

  const pushGlyph = (tag: TagInfo, char: string): void => {
    const at = { start: tag.end, end: tag.end };
    nodes.push(odfNode(tag, at, true, currentStyle(), char, buffer.length));
    buffer += char;
  };

  const onSelf = (tag: TagInfo): void => {
    const tagName = tag.name;
    if (SKIPPED_ELEMENTS.has(tagName) || !collecting()) return;
    if (tagName === "text:s") pushGlyph(tag, spaces(xml, tag));
    else if (tagName === "text:tab") pushGlyph(tag, "\t");
    else buffer += SEPARATORS[tagName] ?? "";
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
    if (tagName === "draw:page" && stack.at(-2) === "office:presentation") {
      const ids = readAttr(xml, tag, "draw:nav-order");
      if (ids) navigation = pageNavigation(ids, stack.length);
    } else navigation?.enter(xml, tag, stack.length);
    if (paragraph) openParagraph(tag);
    else if (tagName === "text:span" && paragraphDepth >= 0)
      styleStack.push(spanStyle(xml, tag));
  };

  const closeParagraph = (tag: TagInfo): void => {
    const paragraph: Paragraph = {
      part: name,
      index: paragraphs.length,
      rawStart: paragraphStart,
      rawEnd: tag.end,
      text: buffer,
      nodes,
      styleId,
      stale: [],
    };
    if (navigation) navigation.add(paragraph);
    else paragraphs.push(paragraph);
    paragraphDepth = -1;
    styleStack.length = 0;
  };

  const onClose = (tag: TagInfo): void => {
    const tagName = tag.name;
    if (skipMarks[skipMarks.length - 1] === stack.length) {
      skipMarks.pop();
      stack.pop();
      return;
    }
    if (!skipping()) {
      if (tagName === "text:span" && styleStack.length > 0) styleStack.pop();
      else if (PARAGRAPHS.has(tagName) && paragraphDepth === stack.length)
        closeParagraph(tag);
      if (navigation?.close(stack.length, paragraphs)) navigation = null;
    }
    stack.pop();
  };

  const onTag = (tag: TagInfo): void => {
    if (tag.kind === "self") onSelf(tag);
    else if (tag.kind === "open") onOpen(tag);
    else onClose(tag);
  };

  const onText = (start: number, end: number, text: string): void => {
    if (!collecting() || text === "") return;

    const tag = { start, end: start };
    const content = { start, end };
    nodes.push(
      odfNode(tag, content, false, currentStyle(), text, buffer.length),
    );

    buffer += text;
  };

  scanXml(xml, onTag, onText);

  return { name, xml, paragraphs };
}
