import test from "node:test";
import assert from "node:assert/strict";

import { format, parse, parseInline, print, toHtml } from "../src/markdown.ts";

test("кодын блок — info string-тэй мөр блокийг хаахгүй", () => {
  const blocks = parse("```python\nа\n```python\nб\n```\n\nдогол\n");
  assert.deepEqual(
    blocks.map((b) => b.type),
    ["codeblock", "paragraph"],
  );
  assert.equal((blocks[0] as { value: string }).value, "а\n```python\nб");
});

test("inline code preserves a literal indentation token and significant edge spaces", () => {
  for (const [source, value] of [
    ["`    `", "    "],
    ["` x`", " x"],
    ["`x `", "x "],
    ["`  x  `", " x "],
    ["`\tx\t`", "\tx\t"],
  ] as const) {
    const md = "| Token |\n| --- |\n| " + source + " |";
    assert.deepEqual(parseInline(source), [{ type: "code", value }]);
    const blocks = parse(md);
    for (const out of [md, format(md), print(blocks)])
      assert.ok(toHtml(parse(out)).includes("<code>" + value + "</code>"), out);
  }
});

test("кодын блок — урт fence-ийг богино fence хаахгүй", () => {
  const blocks = parse("````\nа\n```\nб\n````\n");
  assert.equal(blocks.length, 1);
  assert.equal((blocks[0] as { value: string }).value, "а\n```\nб");
});

test("inline код — дотор нь backslash escape ажиллахгүй, хаах backtick хэвээр", () => {
  const html = (src: string) =>
    toHtml(parse(src))
      .replace(/<p[^>]*>|<\/p>/g, "")
      .trim();
  assert.equal(html("`run.bat\\`"), "<code>run.bat\\</code>");
  assert.equal(html("`a\\`b` дараа"), "<code>a\\</code>b` дараа");
  assert.equal(html("``a\\``"), "<code>a\\</code>");
  assert.equal(html("`a\\*b`"), "<code>a\\*b</code>");
  assert.equal(html("\\`энгийн\\`"), "`энгийн`");
  assert.equal(html("`нэг` ба \\*од\\*"), "<code>нэг</code> ба *од*");
});
