import test from "node:test";
import assert from "node:assert/strict";

import { format, parse, toHtml } from "../src/markdown.ts";
import { caretInTable } from "../src/mdbar/mdcontext.ts";

test("parse: ишлэлийн мөр U+2028-аар төгсвөл гацахгүй", () => {
  for (const text of [">  ", "> а ", "> а \n> б", "# г\n\n> "]) {
    const blocks = parse(text);
    assert.equal(blocks.at(-1)?.type, "quote", JSON.stringify(text));
  }
});

test("parse: олон хаагаагүй томьёо нээгч шугаман хугацаанд задлагдана", () => {
  for (const unit of ["$$x\n", "\\[x\n"]) {
    const text = unit.repeat(6000);
    const started = performance.now();
    const blocks = parse(text);
    assert.ok(performance.now() - started < 2000, unit);
    assert.ok(blocks.length > 0);
  }
});

test("format: хаагаагүй олон [ бүхий догол шугаман хугацаанд цэгцлэгдэнэ", () => {
  for (const unit of ["\\[x\n", "[x\n", "![x\n"]) {
    const text = unit.repeat(12000);
    const started = performance.now();
    format(text);
    assert.ok(performance.now() - started < 2000, unit);
  }
  assert.equal(format("[a](b) ба [c\n"), format(format("[a](b) ба [c\n")));
});

test("parse: баганын тоо таарахгүй тусгаарлагч хүснэгт үүсгэхгүй", () => {
  assert.deepEqual(
    parse("Сонголт: a | b\n---\nДараах мөр.").map((b) => b.type),
    ["paragraph", "rule", "paragraph"],
  );
  assert.equal(parse("| a | b |\n|---|---|\n| 1 | 2 |")[0]?.type, "table");
});

test("parse: код, томьёо доторх | хүснэгтийн нүдийг хуваахгүй", () => {
  for (const text of [
    "| $|x|$ | y |\n|---|---|\n| 1 | 2 |",
    "| `a|b` | c |\n|---|---|\n| 1 | 2 |",
    "| a \\| b | c |\n|---|---|\n| 1 | 2 |",
  ]) {
    const [table] = parse(text);
    assert.equal(table?.type, "table", text);
    assert.equal(table?.type === "table" && table.rows[0]?.length, 2, text);
  }
  const [open] = parse("| `a | b |\n|---|---|\n| 1 | 2 |");
  assert.equal(open?.type === "table" && open.rows[0]?.length, 2);
});

test("a table directly following its introductory paragraph keeps its columns", () => {
  const md = "Totals for May.\nName | Amount\n--- | ---:\nAna | 120";
  const blocks = parse(md);
  assert.deepEqual(
    blocks.map((block) => block.type),
    ["paragraph", "table"],
  );
  assert.match(toHtml(blocks), /<td[^>]*>120<\/td>/);
  assert.deepEqual(
    parse("Totals.\nA | B\n---").map((b) => b.type),
    ["paragraph", "rule"],
  );
});

test("a block starting after a table keeps its own pipe-bearing text", () => {
  const table = "| Name | Count |\n| --- | --- |\n| A | 1 |\n";
  for (const [marker, type] of [
    ["# ", "heading"],
    ["> ", "quote"],
    ["- ", "list"],
  ]) {
    const md = table + marker + "East | West";
    const blocks = parse(md);
    assert.deepEqual(
      blocks.map((b) => b.type),
      ["table", type],
    );
    assert.equal(blocks[0]?.type === "table" && blocks[0].rows.length, 2);
    assert.equal(caretInTable(md, md.length), false);
    assert.equal(caretInTable(md, table.indexOf("A | 1")), true);
  }
});
