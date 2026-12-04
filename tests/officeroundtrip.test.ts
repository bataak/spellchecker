import test from "node:test";
import assert from "node:assert/strict";
import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";

import { parse } from "../src/markdown.ts";
import { findTemplate } from "../src/doc/templates.ts";
import { applyTemplate } from "../src/office/apply.ts";
import { splitSlides } from "../src/doc/slides.ts";
import { deckDoc } from "../src/office/deck.ts";
import { buildDocx } from "../src/office/docx/create.ts";
import { buildOdt } from "../src/office/odt/create.ts";
import { buildOdp } from "../src/office/odp/create.ts";
import { buildPptx } from "../src/office/pptx/create.ts";
import { openDocx, saveDocx } from "../src/office/docx/index.ts";
import {
  openOdf,
  readOdf,
  saveOdf,
  writeOdf,
} from "../src/office/odf/index.ts";
import { openPptx, savePptx } from "../src/office/pptx/index.ts";
import type { SaveResult, TextEdit, TextIndex } from "../src/office/textdoc.ts";

const MD = "# Гарчиг\n\nМонгол улс\n\n## Хоёр\n\nХоёрдугаар мөр";
const doc = () => applyTemplate(parse(MD), findTemplate("report")!);
const deck = () => deckDoc(splitSlides(parse(MD)));

function roundTrip<D extends TextIndex>(
  bytes: Uint8Array,
  open: (bytes: Uint8Array) => D,
  save: (doc: D, edits: TextEdit[]) => SaveResult,
): void {
  const before = open(bytes);
  const start = before.text.indexOf("Монгол");
  assert.ok(start >= 0, before.text);

  const result = save(before, [
    { start, end: start + 6, text: "МОНГОЛ" },
    { start: before.text.length + 5, end: before.text.length + 6, text: "x" },
  ]);

  assert.equal(result.applied.length, 1);
  assert.deepEqual(
    result.skipped.map((item) => item.reason),
    ["crosses-boundary"],
  );
  const after = open(result.bytes);
  assert.ok(after.text.includes("МОНГОЛ улс"), after.text);
  assert.equal(after.text.length, before.text.length);
}

test("docx: засвар хадгалж дахин нээгдэнэ", () => {
  roundTrip(buildDocx(doc(), { toc: false }), openDocx, saveDocx);
});

test("odt: засвар хадгалж дахин нээгдэнэ", () => {
  roundTrip(buildOdt(doc(), { toc: false }), openOdf, saveOdf);
});

test("odp: засвар хадгалж дахин нээгдэнэ", () => {
  roundTrip(buildOdp(deck()), openOdf, saveOdf);
});

test("pptx: засвар хадгалж дахин нээгдэнэ", () => {
  roundTrip(buildPptx(deck()), openPptx, savePptx);
});

test("odf: mimetype эхэнд шахалтгүй бичигдэнэ", () => {
  const bytes = saveOdf(openOdf(buildOdt(doc(), { toc: false })), []).bytes;
  assert.equal(Object.keys(unzipSync(bytes))[0], "mimetype");
  assert.equal(new TextDecoder().decode(bytes.subarray(30, 38)), "mimetype");
});

test("odp: follows slide navigation order when editing grouped shapes and table cells", () => {
  const pkg = readOdf(buildOdp(deck()));
  const textBox = (text: string, y = 1): string =>
    `<draw:frame svg:x="1cm" svg:y="${y}cm" svg:width="5cm" svg:height="1cm"><draw:text-box><text:p>` +
    text +
    "</text:p></draw:text-box></draw:frame>";
  const cell = (text: string): string =>
    "<table:table-cell><text:p>" + text + "</text:p></table:table-cell>";
  const slides =
    '<draw:page draw:name="Results" draw:master-page-name="Default" draw:nav-order="heading figures">' +
    '<draw:frame xml:id="figures" svg:x="1cm" svg:y="4cm" svg:width="8cm" svg:height="2cm"><table:table>' +
    '<table:table-column table:number-columns-repeated="2"/><table:table-row>' +
    cell("North") +
    cell("Soth") +
    '</table:table-row></table:table></draw:frame><draw:g xml:id="heading">' +
    textBox("Results") +
    textBox("By region", 2) +
    "</draw:g></draw:page>" +
    '<draw:page draw:name="Summary" draw:master-page-name="Default">' +
    textBox("Summary") +
    "</draw:page>";
  const xml = new TextDecoder()
    .decode(pkg.entries["content.xml"])
    .replace(
      /<office:presentation>.*?<\/office:presentation>/s,
      "<office:presentation>" + slides + "</office:presentation>",
    );
  pkg.entries["content.xml"] = new TextEncoder().encode(xml);
  const before = openOdf(writeOdf(pkg));
  const order = ["Results", "By region", "North", "Soth", "Summary"].join(
    "\n\n",
  );
  assert.equal(before.text, order);

  const edit = (word: string, text: string): TextEdit => {
    const start = order.indexOf(word);
    return { start, end: start + word.length, text };
  };
  const edits = [edit("Results", "Regional results"), edit("Soth", "South")];
  const saved = saveOdf(before, edits);
  assert.deepEqual(saved.applied, edits);
  assert.deepEqual(saved.skipped, []);
  const after = openOdf(saved.bytes);
  assert.equal(
    after.text,
    order.replace("Results", "Regional results").replace("Soth", "South"),
  );
  for (const entry of pkg.order) {
    if (entry === "content.xml")
      assert.equal(
        new TextDecoder().decode(after.pkg.entries[entry]),
        xml.replace(">Results<", ">Regional results<").replace("Soth", "South"),
      );
    else assert.deepEqual(after.pkg.entries[entry], pkg.entries[entry]);
  }
});

test("PPTX: дугааргүй нэртэй слайд болон илтгэгчийн тэмдэглэлийг уншиж засна", () => {
  const md =
    "## Нэгдүгээр слайд\n\nЗорилго\n\n## Хоёрдугаар слайд\n\nСанл\n\n::: notes\nТайлбр\n:::\n";
  const files = unzipSync(buildPptx(deckDoc(splitSlides(parse(md)))));
  const renames = [
    ["ppt/slides/slide2.xml", "ppt/slides/conclusion.xml"],
    [
      "ppt/slides/_rels/slide2.xml.rels",
      "ppt/slides/_rels/conclusion.xml.rels",
    ],
    ["ppt/notesSlides/notesSlide2.xml", "ppt/notesSlides/closing-notes.xml"],
    [
      "ppt/notesSlides/_rels/notesSlide2.xml.rels",
      "ppt/notesSlides/_rels/closing-notes.xml.rels",
    ],
  ] as const;
  for (const [oldName, newName] of renames) {
    files[newName] = files[oldName]!;
    delete files[oldName];
  }
  for (const name of [
    "[Content_Types].xml",
    "ppt/_rels/presentation.xml.rels",
    renames[1][1],
    renames[3][1],
  ]) {
    files[name] = strToU8(
      strFromU8(files[name]!)
        .replaceAll("slides/slide2.xml", "slides/conclusion.xml")
        .replaceAll(
          "notesSlides/notesSlide2.xml",
          "notesSlides/closing-notes.xml",
        ),
    );
  }
  const presentation = "ppt/presentation.xml";
  files[presentation] = strToU8(
    strFromU8(files[presentation]!)
      .replaceAll("xmlns:p=", "xmlns:deck=")
      .replaceAll("<p:", "<deck:")
      .replaceAll("</p:", "</deck:")
      .replaceAll("xmlns:r=", "xmlns:rel=")
      .replaceAll(" r:id=", " rel:id = "),
  );
  const before = openPptx(zipSync(files));
  assert.equal(
    before.text,
    "Нэгдүгээр слайд\n\nЗорилго\n\nХоёрдугаар слайд\n\nСанл\n\nТайлбр",
  );
  const edits = [
    ["Санл", "Санал"],
    ["Тайлбр", "Тайлбар"],
  ].map(([word, text]) => {
    const start = before.text.indexOf(word!);
    return { start, end: start + word!.length, text: text! };
  });
  const result = savePptx(before, edits);
  assert.deepEqual(result.applied, edits);
  assert.deepEqual(result.skipped, []);
  assert.equal(
    openPptx(result.bytes).text,
    before.text.replace("Санл", "Санал").replace("Тайлбр", "Тайлбар"),
  );
  const updated = unzipSync(result.bytes);
  for (const name of Object.keys(files)) {
    if (name !== renames[0][1] && name !== renames[2][1])
      assert.deepEqual(updated[name], files[name]);
  }
});

test("PPTX: холбоосын жагсаалт дутуу үед дугаартай слайд болон тэмдэглэлийг уншина", () => {
  const md =
    "## Эхлэл\n\n::: notes\nНээлт\n:::\n\n## Төгсгөл\n\n::: notes\nАсуулт\n:::\n";
  const files = unzipSync(buildPptx(deckDoc(splitSlides(parse(md)))));
  const deckRels = "ppt/_rels/presentation.xml.rels";
  files[deckRels] = strToU8(
    strFromU8(files[deckRels]!).replace(
      /<Relationship [^>]*Target="slides\/slide2\.xml"[^>]*\/>/,
      "",
    ),
  );
  delete files["ppt/slides/_rels/slide1.xml.rels"];
  assert.equal(
    openPptx(zipSync(files)).text,
    "Эхлэл\n\nТөгсгөл\n\nНээлт\n\nАсуулт",
  );
});
