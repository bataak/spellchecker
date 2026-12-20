import { attempt } from "../core/attempt.ts";
import { declareUtf8 } from "./declare.ts";

const CP1252_HIGH =
  "\u20AC\uFFFF\u201A\u0192\u201E\u2026\u2020\u2021" +
  "\u02C6\u2030\u0160\u2039\u0152\uFFFF\u017D\uFFFF" +
  "\uFFFF\u2018\u2019\u201C\u201D\u2022\u2013\u2014" +
  "\u02DC\u2122\u0161\u203A\u0153\uFFFF\u017E\u0178";

const CP1251_BASE =
  "\u0402\u0403\u201A\u0453\u201E\u2026\u2020\u2021" +
  "\u20AC\u2030\u0409\u2039\u040A\u040C\u040B\u040F" +
  "\u0452\u2018\u2019\u201C\u201D\u2022\u2013\u2014" +
  "\uFFFD\u2122\u0459\u203A\u045A\u045C\u045B\u045F" +
  "\u00A0\u040E\u045E\u0408\u00A4\u0490\u00A6\u00A7" +
  "\u0401\u00A9\u0404\u00AB\u00AC\u00AD\u00AE\u0407" +
  "\u00B0\u00B1\u0406\u0456\u0491\u00B5\u00B6\u00B7" +
  "\u0451\u2116\u0454\u00BB\u0458\u0405\u0455\u0457" +
  "\u0410\u0411\u0412\u0413\u0414\u0415\u0416\u0417" +
  "\u0418\u0419\u041A\u041B\u041C\u041D\u041E\u041F" +
  "\u0420\u0421\u0422\u0423\u0424\u0425\u0426\u0427" +
  "\u0428\u0429\u042A\u042B\u042C\u042D\u042E\u042F" +
  "\u0430\u0431\u0432\u0433\u0434\u0435\u0436\u0437" +
  "\u0438\u0439\u043A\u043B\u043C\u043D\u043E\u043F" +
  "\u0440\u0441\u0442\u0443\u0444\u0445\u0446\u0447" +
  "\u0448\u0449\u044A\u044B\u044C\u044D\u044E\u044F";

export type CyrVariant = "cp1251" | "t2a";

const VARIANT_SLOTS: Record<CyrVariant, Record<number, string>> = {
  cp1251: {
    0xaa: "\u04E8",
    0xaf: "\u04AE",
    0xba: "\u04E9",
    0xbf: "\u04AF",
  },
  t2a: {
    0x90: "\u04E8",
    0x93: "\u04AE",
    0x9c: "\u0401",
    0xb0: "\u04E9",
    0xb3: "\u04AF",
    0xbc: "\u0451",
  },
};

function buildTable(variant: CyrVariant): string[] {
  const table: string[] = [];
  for (let i = 0; i < 128; i++) table.push(CP1251_BASE[i]!);
  for (const byte of Object.keys(VARIANT_SLOTS[variant])) {
    table[Number(byte) - 0x80] = VARIANT_SLOTS[variant][Number(byte)]!;
  }
  return table;
}

const TABLES: Record<CyrVariant, string[]> = {
  cp1251: buildTable("cp1251"),
  t2a: buildTable("t2a"),
};

const UTF16_CONTROL_SHARE = 0.2;

function isControlByte(byte: number): boolean {
  return byte < 0x20 && byte !== 0x09 && byte !== 0x0a && byte !== 0x0d;
}

function plainShare(text: string): number {
  if (!text) return 0;
  let plain = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0)!;
    if (code < 0x20 && code !== 0x09 && code !== 0x0a && code !== 0x0d)
      return -1;
    if (code < 0x250 || (code >= 0x400 && code <= 0x4ff)) plain++;
  }
  return plain / text.length;
}

function bomlessUtf16(bytes: Uint8Array): string | null {
  if (bytes.length < 2 || bytes.length % 2) return null;
  let control = 0;
  for (const byte of bytes) if (isControlByte(byte)) control++;
  if (control / bytes.length < UTF16_CONTROL_SHARE) return null;
  let best: string | null = null;
  let bestShare = 0;
  for (const label of ["utf-16le", "utf-16be"]) {
    const text = attempt(
      () => new TextDecoder(label, { fatal: true }).decode(bytes),
      null,
    );
    if (text === null) continue;
    const share = plainShare(text);
    if (share > bestShare) {
      best = text;
      bestShare = share;
    }
  }
  return bestShare >= 0.9 ? best : null;
}

export function decodeFileBytes(bytes: Uint8Array): string {
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf)
    return new TextDecoder("utf-8").decode(bytes.subarray(3));
  if (bytes[0] === 0xff && bytes[1] === 0xfe)
    return declareUtf8(new TextDecoder("utf-16le").decode(bytes.subarray(2)));
  if (bytes[0] === 0xfe && bytes[1] === 0xff)
    return declareUtf8(new TextDecoder("utf-16be").decode(bytes.subarray(2)));
  const utf16 = bomlessUtf16(bytes);
  if (utf16 !== null) return declareUtf8(utf16);
  const utf8 = attempt(
    () => new TextDecoder("utf-8", { fatal: true }).decode(bytes),
    null,
  );
  if (utf8 !== null) return utf8;
  const table = TABLES.cp1251;
  let out = "";
  for (const byte of bytes)
    out += byte < 0x80 ? String.fromCharCode(byte) : table[byte - 0x80]!;
  return declareUtf8(out);
}

function isCyrillic(ch: string): boolean {
  const code = ch.codePointAt(0)!;
  return code >= 0x0400 && code <= 0x04ff;
}

export function charToByte(ch: string): number | null {
  const code = ch.codePointAt(0)!;
  if (code <= 0xff) return code;
  const index = CP1252_HIGH.indexOf(ch);
  return index >= 0 ? 0x80 + index : null;
}

export function decodeWith(text: string, variant: CyrVariant): string {
  const table = TABLES[variant];
  let out = "";
  for (const ch of text) {
    const byte = charToByte(ch);
    out += byte !== null && byte >= 0x80 ? table[byte - 0x80]! : ch;
  }
  return out;
}

export function detectVariant(text: string): CyrVariant {
  let cp1251Hits = 0;
  let t2aHits = 0;
  for (const ch of text) {
    const byte = charToByte(ch);
    if (byte === null) continue;
    if (VARIANT_SLOTS.cp1251[byte] !== undefined) cp1251Hits++;
    if (VARIANT_SLOTS.t2a[byte] !== undefined) t2aHits++;
  }
  return t2aHits > cp1251Hits ? "t2a" : "cp1251";
}

const CYRILLIC_BYTE = new Uint8Array(256);
const HIGH_CHAR_BYTE = new Map<number, number>();

for (let byte = 0x80; byte <= 0xff; byte++) {
  const index = byte - 0x80;
  if (isCyrillic(TABLES.cp1251[index]!) || isCyrillic(TABLES.t2a[index]!))
    CYRILLIC_BYTE[byte] = 1;
  const latin1 = String.fromCharCode(byte);
  const cp1252 = byte < 0xa0 ? CP1252_HIGH[index]! : latin1;
  if (cp1252 !== "\uFFFF" && cp1252.charCodeAt(0) > 0xff)
    HIGH_CHAR_BYTE.set(cp1252.charCodeAt(0), byte);
}

const MIN_MOJIBAKE_RUN = 3;

export function hasMojibake(text: string): boolean {
  if (hasUtf8Mojibake(text)) return true;
  let run = 0;
  for (let index = 0; index < text.length; index++) {
    const code = text.charCodeAt(index);
    let byte = -1;
    if (code >= 0x80 && code <= 0xff) byte = code;
    else if (code > 0xff) {
      const mapped = HIGH_CHAR_BYTE.get(code);
      if (mapped !== undefined) byte = mapped;
    }
    if (byte >= 0 && CYRILLIC_BYTE[byte]) {
      run++;
      if (run >= MIN_MOJIBAKE_RUN) return true;
    } else {
      run = 0;
    }
  }
  return false;
}

const MIN_WORD_LETTERS = 3;

function isMojibakeLetter(ch: string, table: string[]): boolean {
  const byte = charToByte(ch);
  if (byte === null || byte < 0x80) return false;
  return isCyrillic(table[byte - 0x80]!);
}

export function countMojibakeLetters(
  text: string,
  variant: CyrVariant,
): number {
  const table = TABLES[variant];
  let count = 0;
  for (const ch of text) if (isMojibakeLetter(ch, table)) count++;
  return count;
}

export function countMojibakeWords(text: string, variant: CyrVariant): number {
  const table = TABLES[variant];
  let words = 0;
  let run = 0;
  for (const ch of text) {
    if (isMojibakeLetter(ch, table)) {
      run++;
      if (run === MIN_WORD_LETTERS) words++;
    } else {
      run = 0;
    }
  }
  return words;
}

const SLOT_TO_MN: Record<string, string> = {
  "\u00AA": "\u04E8",
  "\u00AF": "\u04AE",
  "\u00BA": "\u04E9",
  "\u00BF": "\u04AF",
  "\u0404": "\u04E8",
  "\u0407": "\u04AE",
  "\u0454": "\u04E9",
  "\u0457": "\u04AF",
};

const WORD_RE = /[\p{Script=Cyrillic}\u00AA\u00AF\u00BA\u00BF]+/gu;

export function fixSlotsInWords(text: string): string {
  return text.replace(WORD_RE, (word) => {
    let hasCyrillic = false;
    let hasSlot = false;
    for (const ch of word) {
      if (SLOT_TO_MN[ch] !== undefined) hasSlot = true;
      else if (isCyrillic(ch)) hasCyrillic = true;
    }
    if (!hasCyrillic || !hasSlot) return word;
    let out = "";
    for (const ch of word) out += SLOT_TO_MN[ch] ?? ch;
    return out;
  });
}

export interface RepairResult {
  text: string;
  applied: "none" | "slots" | "utf8" | CyrVariant;
  words: number;
}

function buildRunPattern(): string {
  const chars = new Set<string>();
  for (let byte = 0x80; byte <= 0xff; byte++) {
    const latin1 = String.fromCharCode(byte);
    const cp1252 = byte < 0xa0 ? CP1252_HIGH[byte - 0x80]! : latin1;
    for (const ch of [latin1, cp1252]) {
      if (ch === "\uFFFF") continue;
      if (charToByte(ch) !== byte) continue;
      const cp1251Char = TABLES.cp1251[byte - 0x80]!;
      const t2aChar = TABLES.t2a[byte - 0x80]!;
      if (isCyrillic(cp1251Char) || isCyrillic(t2aChar)) chars.add(ch);
    }
  }
  let pattern = "";
  for (const ch of chars) {
    pattern +=
      "\\u" + ch.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0");
  }
  return pattern;
}

const RUN_RE = new RegExp("[\\p{L}" + buildRunPattern() + "]+", "gu");

const UNIT_POWER_RE = /^(?:[кмсдКМСД]?[мМ]|[сС]|сек)[\u00B2\u00B3]$/u;

function repairWord(
  word: string,
  variant: CyrVariant,
): { text: string; changed: boolean } {
  if (UNIT_POWER_RE.test(word)) return { text: word, changed: false };
  const table = TABLES[variant];
  let mojibake = 0;
  let cyrillic = 0;
  let latin = 0;
  for (const ch of word) {
    if (isMojibakeLetter(ch, table)) mojibake++;
    else if (isCyrillic(ch)) cyrillic++;
    else {
      const code = ch.codePointAt(0)!;
      if ((code >= 0x41 && code <= 0x5a) || (code >= 0x61 && code <= 0x7a))
        latin++;
    }
  }
  if (!mojibake) return { text: word, changed: false };
  if (cyrillic === 0 && latin >= mojibake)
    return { text: word, changed: false };
  if (cyrillic === 0 && mojibake < 2) return { text: word, changed: false };
  let out = "";
  let touched = false;
  for (const ch of word) {
    const byte = charToByte(ch);
    const typographic = cyrillic > 0 && ch.codePointAt(0)! > 0xff;
    if (
      byte !== null &&
      byte >= 0x80 &&
      !typographic &&
      isMojibakeLetter(ch, table)
    ) {
      out += table[byte - 0x80]!;
      touched = true;
    } else {
      out += ch;
    }
  }
  return { text: out, changed: touched };
}

function utf8RunPattern(): RegExp {
  let continuation = "";
  for (let byte = 0x80; byte <= 0xbf; byte++) {
    continuation += "\\u" + byte.toString(16).padStart(4, "0");
    const high = byte < 0xa0 ? CP1252_HIGH[byte - 0x80]! : "\uFFFF";
    if (high !== "\uFFFF")
      continuation += "\\u" + high.charCodeAt(0).toString(16).padStart(4, "0");
  }
  return new RegExp("(?:[\\u00C2-\\u00DF][" + continuation + "])+", "gu");
}

const UTF8_RUN_RE = utf8RunPattern();
const MIN_UTF8_PAIRS = 2;

function decodeUtf8Run(run: string): string | null {
  const bytes: number[] = [];
  for (const ch of run) {
    const byte = charToByte(ch);
    if (byte === null) return null;
    bytes.push(byte);
  }
  return attempt(
    () =>
      new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(bytes)),
    null,
  );
}

export function hasUtf8Mojibake(text: string): boolean {
  for (const match of text.matchAll(UTF8_RUN_RE))
    if (match[0].length >= MIN_UTF8_PAIRS * 2 && decodeUtf8Run(match[0]))
      return true;
  return false;
}

function repairUtf8(text: string): { text: string; words: number } {
  let words = 0;
  let lastEnd = -1;
  const out = text.replace(UTF8_RUN_RE, (run, offset: number) => {
    const decoded = decodeUtf8Run(run);
    if (decoded === null) return run;
    if (offset !== lastEnd) words++;
    lastEnd = offset + run.length;
    return decoded;
  });
  return { text: out, words };
}

export function repairCyrillicDetailed(
  text: string,
  forcedVariant?: CyrVariant,
): RepairResult {
  if (!text) return { text, applied: "none", words: 0 };
  if (hasUtf8Mojibake(text)) {
    const utf8 = repairUtf8(text);
    if (utf8.words > 0)
      return {
        text: fixSlotsInWords(utf8.text),
        applied: "utf8",
        words: utf8.words,
      };
  }
  const variant = forcedVariant ?? detectVariant(text);
  let changedWords = 0;
  let sawCyrillic = false;
  const repaired = text.replace(RUN_RE, (word) => {
    const result = repairWord(word, variant);
    if (result.changed) changedWords++;
    else {
      for (const ch of word) {
        if (isCyrillic(ch)) {
          sawCyrillic = true;
          break;
        }
      }
    }
    return result.text;
  });
  if (changedWords > 0) {
    let final = repaired;
    if (changedWords >= 3) {
      const table = TABLES[variant];
      final = final.replace(RUN_RE, (word) => {
        let mojibake = 0;
        let other = 0;
        for (const ch of word) {
          if (isMojibakeLetter(ch, table)) {
            const byte = charToByte(ch)!;
            if (byte >= 0xc0) mojibake++;
            else other++;
          } else other++;
        }
        if (!mojibake || other) return word;
        let out = "";
        for (const ch of word) {
          const byte = charToByte(ch)!;
          out += table[byte - 0x80]!;
        }
        return out;
      });
    }
    const slotFixed = fixSlotsInWords(final);
    return { text: slotFixed, applied: variant, words: changedWords };
  }
  if (sawCyrillic) {
    const fixed = fixSlotsInWords(text);
    return {
      text: fixed,
      applied: fixed === text ? "none" : "slots",
      words: 0,
    };
  }
  return { text, applied: "none", words: 0 };
}

export function repairCyrillic(text: string): string {
  return repairCyrillicDetailed(text).text;
}
