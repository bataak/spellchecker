import assert from "node:assert/strict";
import { test } from "node:test";

import { parse } from "../src/markdown.ts";
import { applyTemplate } from "../src/office/apply.ts";
import { docImages, imageKey } from "../src/office/docir.ts";
import { printHtml } from "../src/office/print.ts";
import { splitStyles } from "../src/export/printframe.ts";
import { findTemplate } from "../src/doc/templates.ts";

function letter(md: string): string {
  const template = findTemplate("letter")!;
  return printHtml(applyTemplate(parse(md), template));
}

test("printHtml: өргөдлийн гарчиг мөр таслалттайгаар Title загвартай гарна", () => {
  const html = letter("# Тэнхимд\\\nӨргөдөл гаргах нь:\n\nБие.");
  assert.match(html, /<p class="s-Title">Тэнхимд<br>Өргөдөл гаргах нь:<\/p>/);
  assert.match(html, /<title>Тэнхимд Өргөдөл гаргах нь:<\/title>/);
  assert.match(html, /@page\{size:21\.000cm 29\.700cm;margin:0\}/);
  assert.match(html, /body\{padding:0 1\.500cm 0 3\.000cm;/);
  assert.match(html, /\.sheet>thead>tr>td\{height:2\.000cm\}/);
  assert.match(html, /\.sheet>tfoot>tr>td\{height:2\.000cm\}/);
  assert.match(html, /<body><table class="sheet"><thead>/);
  assert.doesNotMatch(html, /@bottom-center/);
});

test("printHtml: хүснэгт, жагсаалт, тэмдэгт", () => {
  const html = letter(
    "# А\n\n## Б\n\n- **нэг** <x>\n- хоёр\n\n| а | б |\n| - | -: |\n| 1 | 2 |",
  );
  assert.doesNotMatch(html, /@bottom-center/);
  assert.match(
    html,
    /<ul><li><p class="s-ListItem"><b>нэг<\/b> &lt;x&gt;<\/p><\/li>/,
  );
  assert.match(html, /<td class="c-head e-t2 e-b1">/);
  assert.match(
    html,
    /<td class="e-b2"><p class="s-TableCell" data-style="text-align:right">2<\/p><\/td>/,
  );
});

test("printHtml: гарын үсгийн зураасны доор тайлбар гарна", () => {
  const html = letter(
    "Бие.\n\n::: {.signature}\n| | |\n| -: | :- |\n| Хүлээн авсан: | ____ (нэр, албан тушаал, огноо) |\n:::",
  );
  assert.match(
    html,
    /<span class="fill"><\/span><br>\(нэр, албан тушаал, огноо\)<\/p>/,
  );
});

test("printHtml: хуудас таслалтаар баримтыг тусдаа sheet болгоно", () => {
  const html = letter("А\n\n\\newpage\n\nБ");
  assert.equal(html.match(/<table class="sheet/g)?.length, 2);
  assert.match(
    html,
    /А<\/p><\/td><\/tr><\/tbody><\/table><table class="sheet page-break">/,
  );
  assert.doesNotMatch(html, /<p class="page-break">/);
});

test("printHtml: бэлтгэсэн зургийг голлуулсан догол болгон гаргана", () => {
  const template = findTemplate("letter")!;
  const doc = applyTemplate(
    parse("Хавсралт:\n\n![](id.jpg){width=60% rotate=90}\n\n![](x.png)"),
    template,
  );
  const [shown, missing] = docImages(doc);
  assert.deepEqual(shown, { src: "id.jpg", widthPercent: 60, rotate: 90 });
  const images = new Map([
    [
      imageKey(shown!),
      { url: "blob:id", blob: null, widthPx: 300, heightPx: 400 },
    ],
  ]);
  const html = printHtml(doc, "fonts/", images);
  assert.match(
    html,
    /<p class="s-Figure"><img class="image" src="blob:id" alt="" data-style="width:60%"><\/p>/,
  );
  assert.equal(missing?.src, "x.png");
  assert.match(html, /<p class="s-Figure"><br><\/p>/);
});

test("printHtml: хэвлэлт аптай хамт ирсэн Times-тэй ижил өргөнтэй фонтыг эхэлж ашиглана", () => {
  const html = letter("Бие.");
  assert.match(
    html,
    /body\{[^}]*font-family:"Bichig Print Serif", "Times New Roman"/,
  );
  assert.match(html, /\.mono\{font-family:"Bichig Print Mono"/);
  for (const file of [
    "bichig-print-serif-mn-400-v1",
    "bichig-print-serif-mn-700-v1",
    "bichig-print-serif-mn-400i-v1",
    "bichig-print-serif-mn-700i-v1",
    "bichig-print-mono-mn-400-v1",
    "bichig-print-mono-mn-700-v1",
    "bichig-print-mono-mn-400i-v1",
    "bichig-print-mono-mn-700i-v1",
  ])
    assert.ok(html.includes('url("fonts/' + file + '.woff2")'), file);
});

test("splitStyles: CSS-ийг баримтаас салгаж, style блокгүй markup буцаана", () => {
  const { markup, css } = splitStyles(letter("# Гарчиг\n\nБие."));
  assert.doesNotMatch(markup, /<style>|<\/style>/);
  assert.match(markup, /<title>Гарчиг<\/title><\/head><body>/);
  assert.match(css, /@page\{/);
  assert.deepEqual(splitStyles("<p>a</p>"), { markup: "<p>a</p>", css: "" });
});

const FORM = [
  '::: {width="100%"}',
  "| №   | Овог, нэр | Тоот | Утас (заавал биш) | Гарын үсэг |",
  "| --- | --------- | ---- | ----------------- | ---------- |",
  "| 1   |           |      |                   |            |",
  ":::",
].join("\n");

test("printHtml: width=100% хүснэгтийг бичвэрийн бүтэн өргөнөөр сунгана", () => {
  const template = findTemplate("letter")!;
  const doc = applyTemplate(parse(FORM), template);
  const table = doc.blocks.find((block) => block.kind === "table")!;
  assert.equal(table.kind === "table" && table.share, 1);
  const width = (html: string): number =>
    Number(/<table data-style="width:([\d.]+)cm/.exec(html)![1]);
  const page =
    doc.page.widthCm - doc.page.marginInnerCm - doc.page.marginOuterCm;
  assert.ok(Math.abs(width(printHtml(doc)) - page) < 0.1);
  const plain = applyTemplate(
    parse(FORM.split("\n").slice(1, -1).join("\n")),
    template,
  );
  assert.ok(width(printHtml(plain)) < page - 3);
});

test("printHtml: width хашилт доторх хүснэгтийн багана зураасны харьцааг дагана", () => {
  const md = [
    '::: {width="100%"}',
    "| №   | Нэр                 |",
    "| --- | ------------------- |",
    "| 1   |                     |",
    ":::",
  ].join("\n");
  const html = printHtml(applyTemplate(parse(md), findTemplate("letter")!));
  const cols = [...html.matchAll(/<col data-style="width:([\d.]+)cm/g)].map(
    (m) => Number(m[1]),
  );
  assert.equal(cols.length, 2);
  assert.ok(Math.abs(cols[1]! / cols[0]! - 19 / 3) < 0.05, String(cols));
});
