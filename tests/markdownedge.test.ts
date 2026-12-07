import assert from "node:assert/strict";
import { test } from "node:test";

import { parse } from "../src/markdown/blocks.ts";
import { toHtml } from "../src/markdown/html.ts";
import { format } from "../src/markdown/serialize.ts";
import { enterInsert, toggleWrap } from "../src/mdbar/mdedit.ts";
import { wordAt } from "../src/spell/lookup.ts";

const types = (src: string): string[] => parse(src).map((b) => b.type);

test("налуу товч үржүүлэх тэмдэг болон inline code доторх *-ийг устгахгүй", () => {
  for (const text of ["Area is `2 * 3 * 4`.", "Area is 2 * 3 * 4."])
    assert.equal(toggleWrap(text, 0, text.length, "*").text, `*${text}*`);
  const marked = "a *b* c";
  assert.equal(toggleWrap(marked, 0, marked.length, "*").text, "*a b c*");
});

test("налуу бичвэр доторх * агуулсан inline code налууг эвдэхгүй", () => {
  assert.match(
    toHtml(parse("*Area is `2 * 3 * 4`.*")),
    /<em>Area is <code>2 \* 3 \* 4<\/code>\.<\/em>/,
  );
});

test("догол мөрийн яг доорх хүснэгтийг таниад, хүснэгтийн дараах блокийг залгихгүй", () => {
  assert.deepEqual(types("Totals.\nName | Amount\n--- | ---:\nAna | 120"), [
    "paragraph",
    "table",
  ]);
  assert.deepEqual(types("A | B\n--- | ---\n1 | 2\n# East | West\n> q | r"), [
    "table",
    "heading",
    "quote",
  ]);
});

test("inline code доторх утга учиртай хоосон зайг хадгална", () => {
  assert.equal(format("Indent `    ` here"), "Indent `    ` here\n");
  assert.equal(format("a ` x` b"), "a ` x` b\n");
  assert.match(toHtml(parse("a ` x` b")), /<code> x<\/code>/);
  assert.match(toHtml(parse("a ` x ` b")), /<code>x<\/code>/);
});

test("имэйл autolink mailto: хаягтай болж, эх бичвэр хэвээр үлдэнэ", () => {
  assert.match(toHtml(parse("<a@b.mn>")), /href="mailto:a@b\.mn"/);
  assert.equal(format("<a@b.mn>"), "<a@b.mn>\n");
});

test("хүснэгтийн гадна хоолойгүй дараагийн мөрөнд Enter хүснэгтийг таслахгүй", () => {
  const text = "a | b\n--- | ---\nx | y\nz | w\nq | r";
  assert.equal(enterInsert(text, text.indexOf("z | w") + 5), "\n");
  assert.equal(enterInsert("plain\n\nz | w", 12), "\n\n");
});

test("wordAt хурцлалын тэмдэгтэй үгийг бүхэлд нь сонгоно", () => {
  assert.equal(wordAt("мо́нгол", 4)?.word, "мо́нгол");
});

test("toggleWrap: `\\|` болон код доторх `|` бүхий нүдийг нэг удаа тодруулна", () => {
  const t = "| a | b |\n|---|---|\n| east\\|west | `x|y` z |\n";
  const bold = toggleWrap(t, t.indexOf("east"), t.indexOf("west") + 4, "**");
  assert.equal(bold.text, t.replace("east\\|west", "**east\\|west**"));
  assert.equal(toggleWrap(bold.text, bold.start, bold.end, "**").text, t);
  const both = toggleWrap(t, t.indexOf("east"), t.indexOf(" z") + 2, "*");
  assert.equal(
    both.text,
    t.replace("east\\|west", "*east\\|west*").replace("`x|y` z", "*`x|y` z*"),
  );
});

test("мөрийн төгсгөлд дараагийн мөр бичвэртэй бол Enter нэг мөр оруулна", () => {
  assert.equal(enterInsert("Жишээ текст\nдараагийн мөр", 11), "\n");
  assert.equal(enterInsert("Жишээ текст  \nдараагийн мөр", 11), "\n");
});

test("дараагийн мөр байхгүй эсвэл хоосон бол Enter хоёр мөр оруулна", () => {
  assert.equal(enterInsert("Жишээ текст", 11), "\n\n");
  assert.equal(enterInsert("Жишээ текст\n", 11), "\n\n");
  assert.equal(enterInsert("Жишээ текст\n\nдараагийн догол", 11), "\n\n");
});
