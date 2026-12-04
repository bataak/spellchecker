import { test } from "node:test";
import assert from "node:assert/strict";
import { declareUtf8 } from "../src/archive/declare.ts";
import { decodeFileBytes } from "../src/archive/cp1251.ts";

const cp1251 = (text: string): Uint8Array =>
  Uint8Array.from([...text], (ch) => {
    const code = ch.codePointAt(0)!;
    if (code < 0x80) return code;
    if (code >= 0x410 && code <= 0x44f) return code - 0x410 + 0xc0;
    throw new Error(ch);
  });

test("declareUtf8: HTML, XML, CSS ба TeX-ийн тунхаглалыг UTF-8 болгоно", () => {
  assert.equal(
    declareUtf8('<?xml version="1.0" encoding="windows-1251"?>'),
    '<?xml version="1.0" encoding="UTF-8"?>',
  );
  assert.equal(
    declareUtf8('<meta charset="windows-1251">'),
    '<meta charset="utf-8">',
  );
  assert.equal(
    declareUtf8(
      '<meta http-equiv="Content-Type" content="text/html; charset=windows-1251">',
    ),
    '<meta http-equiv="Content-Type" content="text/html; charset=utf-8">',
  );
  assert.equal(declareUtf8('@charset "windows-1251";'), '@charset "UTF-8";');
  assert.equal(
    declareUtf8("\\usepackage[cp1251]{inputenc}\n\\inputencoding{cp1251}"),
    "\\usepackage[utf8]{inputenc}\n\\inputencoding{utf8}",
  );
  assert.equal(
    declareUtf8("% !TEX encoding = Windows Cyrillic\nx"),
    "% !TEX encoding = UTF-8\nx",
  );
  assert.equal(declareUtf8("plain text"), "plain text");
});

test("decodeFileBytes: cp1251 файлын тунхаглалыг шинэчилж, UTF-8-ыг хөндөхгүй", () => {
  const html = '<meta charset="windows-1251"><p>Привет</p>';
  assert.equal(
    decodeFileBytes(cp1251(html)),
    '<meta charset="utf-8"><p>Привет</p>',
  );
  const tex = "\\usepackage[cp1251]{inputenc}\nПривет";
  assert.equal(decodeFileBytes(new TextEncoder().encode(tex)), tex);
});
