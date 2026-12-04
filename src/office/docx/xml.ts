import { dropControls } from "../sanitize.ts";

export interface TagInfo {
  name: string;
  kind: "open" | "close" | "self";
  start: number;
  end: number;
  attrStart: number;
}

export type TagHandler = (tag: TagInfo) => void;
export type TextHandler = (start: number, end: number, text: string) => void;

function isNameEnd(code: number): boolean {
  return (
    code === 32 ||
    code === 9 ||
    code === 10 ||
    code === 13 ||
    code === 47 ||
    code === 62
  );
}

const SKIPPED: readonly [string, string][] = [
  ["<!--", "-->"],
  ["<?", "?>"],
  ["<!", ">"],
];

function skipSpecial(xml: string, lt: number, onText: TextHandler): number {
  if (xml.startsWith("<![CDATA[", lt)) {
    const close = xml.indexOf("]]>", lt + 9);
    if (close < 0) return xml.length;
    onText(lt, close + 3, normalizeLines(xml.slice(lt + 9, close)));
    return close + 3;
  }
  for (const [open, closing] of SKIPPED) {
    if (!xml.startsWith(open, lt)) continue;
    const close = xml.indexOf(closing, lt + open.length);
    return close < 0 ? xml.length : close + closing.length;
  }
  return -1;
}

function tagEnd(xml: string, from: number): number {
  let quote = 0;
  for (let scan = from; scan < xml.length; scan += 1) {
    const code = xml.charCodeAt(scan);
    if (quote !== 0) {
      if (code === quote) quote = 0;
    } else if (code === 34 || code === 39) quote = code;
    else if (code === 62) return scan + 1;
  }
  return xml.length;
}

function readTag(xml: string, lt: number): TagInfo {
  let pointer = lt + 1;
  const closing = xml.charCodeAt(pointer) === 47;
  if (closing) pointer += 1;
  const nameStart = pointer;
  while (pointer < xml.length && !isNameEnd(xml.charCodeAt(pointer)))
    pointer += 1;
  const end = tagEnd(xml, pointer);
  const kind = closing
    ? "close"
    : xml.charCodeAt(end - 2) === 47
      ? "self"
      : "open";
  return {
    name: xml.slice(nameStart, pointer),
    kind,
    start: lt,
    end,
    attrStart: pointer,
  };
}

function emitText(
  xml: string,
  start: number,
  end: number,
  onText: TextHandler,
): void {
  onText(start, end, normalizeLines(decodeXmlText(xml.slice(start, end))));
}

const OOXML = "http://schemas.openxmlformats.org/";
const ODF = "urn:oasis:names:tc:opendocument:xmlns:";

const KNOWN_PREFIX: Readonly<Record<string, string>> = {
  [OOXML + "wordprocessingml/2006/main"]: "w",
  "http://purl.oclc.org/ooxml/wordprocessingml/main": "w",
  [OOXML + "drawingml/2006/main"]: "a",
  "http://purl.oclc.org/ooxml/drawingml/main": "a",
  [OOXML + "presentationml/2006/main"]: "p",
  "http://purl.oclc.org/ooxml/presentationml/main": "p",
  [OOXML + "officeDocument/2006/relationships"]: "r",
  [OOXML + "officeDocument/2006/math"]: "m",
  [OOXML + "markup-compatibility/2006"]: "mc",
  [OOXML + "drawingml/2006/chart"]: "c",
  [OOXML + "drawingml/2006/wordprocessingDrawing"]: "wp",
  [ODF + "office:1.0"]: "office",
  [ODF + "text:1.0"]: "text",
  [ODF + "drawing:1.0"]: "draw",
  [ODF + "table:1.0"]: "table",
  [ODF + "style:1.0"]: "style",
  [ODF + "presentation:1.0"]: "presentation",
  [ODF + "svg-compatible:1.0"]: "svg",
  [ODF + "xsl-fo-compatible:1.0"]: "fo",
};

const FOREIGN = "\u0000";

const XMLNS = /\sxmlns(?::([\w.-]+))?\s*=\s*(["'])(.*?)\2/g;

type Scope = ReadonlyMap<string, string>;

function scopeOf(xml: string, tag: TagInfo, outer: Scope): Scope {
  const region = xml.slice(tag.attrStart, tag.end);
  if (!region.includes("xmlns")) return outer;
  const next = new Map(outer);
  for (const match of region.matchAll(XMLNS)) {
    const prefix = match[1] ?? "";
    const uri = match[3]!;
    const before = outer.get(prefix);
    const rebound =
      before !== undefined &&
      KNOWN_PREFIX[before] !== undefined &&
      KNOWN_PREFIX[uri] === undefined;
    next.set(prefix, rebound ? FOREIGN + uri : uri);
  }
  return next;
}

function canonical(name: string, scope: Scope): string {
  if (scope.size === 0) return name;
  const colon = name.indexOf(":");
  const prefix = colon < 0 ? "" : name.slice(0, colon);
  const uri = scope.get(prefix);
  if (uri === undefined) return name;
  const local = name.slice(colon + 1);
  if (uri.startsWith(FOREIGN)) return "{" + uri.slice(1) + "}" + local;
  const known = KNOWN_PREFIX[uri];
  return known === undefined ? name : known + ":" + local;
}

export function scanXml(
  xml: string,
  onTag: TagHandler,
  onText: TextHandler,
): void {
  const length = xml.length;
  const scopes: Scope[] = [new Map()];
  let cursor = 0;
  while (cursor < length) {
    const lt = xml.indexOf("<", cursor);
    if (lt < 0) {
      emitText(xml, cursor, length, onText);
      return;
    }
    if (lt > cursor) emitText(xml, cursor, lt, onText);
    const skipped = skipSpecial(xml, lt, onText);
    if (skipped >= 0) {
      cursor = skipped;
      continue;
    }
    const tag = readTag(xml, lt);
    const outer = scopes.at(-1)!;
    const scope = tag.kind === "close" ? outer : scopeOf(xml, tag, outer);
    if (tag.kind === "open") scopes.push(scope);
    else if (tag.kind === "close" && scopes.length > 1) scopes.pop();
    onTag({ ...tag, name: canonical(tag.name, scope) });
    cursor = tag.end;
  }
}

export function readAttr(
  xml: string,
  tag: TagInfo,
  name: string,
): string | null {
  const region = xml.slice(tag.attrStart, tag.end);
  let from = 0;

  for (;;) {
    const found = region.indexOf(name, from);
    if (found < 0) return null;

    const before = found === 0 ? 32 : region.charCodeAt(found - 1);
    const after = region.charCodeAt(found + name.length);
    const boundary =
      before === 32 || before === 9 || before === 10 || before === 13;

    if (boundary && after === 61) {
      const quote = region.charCodeAt(found + name.length + 1);
      if (quote === 34 || quote === 39) {
        const valueStart = found + name.length + 2;
        const valueEnd = region.indexOf(String.fromCharCode(quote), valueStart);
        if (valueEnd < 0) return null;
        return decodeXmlText(region.slice(valueStart, valueEnd));
      }
    }

    from = found + name.length;
  }
}

const NAMED_ENTITIES: Record<string, string> = {
  lt: "<",
  gt: ">",
  amp: "&",
  quot: '"',
  apos: "'",
};

export function decodeXmlText(value: string): string {
  if (value.indexOf("&") < 0) return value;

  return value.replace(
    /&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g,
    (match, body: string) => {
      if (body.charCodeAt(0) === 35) {
        const hex = body.charCodeAt(1) === 120 || body.charCodeAt(1) === 88;
        const code = Number.parseInt(
          hex ? body.slice(2) : body.slice(1),
          hex ? 16 : 10,
        );
        if (Number.isNaN(code) || code < 0 || code > 0x10ffff) return match;
        return String.fromCodePoint(code);
      }
      const named = NAMED_ENTITIES[body];
      return named === undefined ? match : named;
    },
  );
}

function normalizeLines(value: string): string {
  return value.replace(/\r\n?/g, "\n");
}

export function encodeXmlText(value: string): string {
  const clean = dropControls(value);
  let result = "";

  for (let index = 0; index < clean.length; index += 1) {
    const char = clean[index];
    if (char === "&") result += "&amp;";
    else if (char === "<") result += "&lt;";
    else if (char === ">") result += "&gt;";
    else result += char;
  }

  return result;
}
