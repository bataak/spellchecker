import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isTextFile,
  looksBinary,
  looksOffice,
  restoredName,
  savedTextName,
  saveTypes,
  sizeVerdict,
  stampName,
  textMime,
  textName,
  OPEN_LABEL,
  OPEN_TYPES,
} from "../src/core/filetypes.ts";

const file = (name: string, type = "") => ({ name, type });

test("stampName огноо, өргөтгөлтэй нэр үүсгэнэ", () => {
  const now = new Date(2026, 9, 19, 8, 5);
  assert.equal(stampName("md", false, now), "бичвэр-2026-10-19-0805.md");
  assert.equal(stampName("tex", true, now), "2026-10-19-0805.tex");
});

test("textName өргөтгөлгүй нэрт өргөтгөл нэмж, хоосонд огноо өгнө", () => {
  const stamp = () => "огноо.txt";
  assert.equal(textName("тайлан", "md", stamp), "тайлан.md");
  assert.equal(textName(" a.tex ", "md", stamp), "a.tex");
  assert.equal(textName("  ", "md", stamp), "огноо.txt");
  assert.equal(textName("terms.csv", "md", stamp), "terms.csv");
});

test("textMime өргөтгөлөөр төрөл сонгоно", () => {
  assert.equal(textMime("a.tex"), "text/x-tex;charset=utf-8");
  assert.equal(textMime("a.md"), "text/markdown;charset=utf-8");
  assert.equal(textMime("a.txt"), "text/plain;charset=utf-8");
});

test("saveTypes өргөтгөлд тохирох сонголтыг өгнө", () => {
  assert.deepEqual(Object.values(saveTypes("tex")[0]!.accept), [[".tex"]]);
  assert.deepEqual(Object.values(saveTypes("md")[0]!.accept), [[".md"]]);
  assert.deepEqual(Object.values(saveTypes("other")[0]!.accept), [[".txt"]]);
});

test("looksOffice болон isTextFile файлын төрлийг ялгана", () => {
  assert.equal(looksOffice(file("a.DOCX")), true);
  assert.equal(looksOffice(file("x", "application/pdf")), true);
  assert.equal(looksOffice(file("a.txt", "text/plain")), false);
  assert.equal(isTextFile(file("a.md")), true);
  assert.equal(isTextFile(file("a.bin", "text/csv")), true);
  assert.equal(isTextFile(file("a.png", "image/png")), false);
  assert.equal(isTextFile(file("terms.json", "application/json")), true);
  assert.equal(isTextFile(file("a.xml", "application/xml")), true);
  assert.equal(isTextFile(file("a.yaml", "application/x-yaml")), true);
  assert.equal(isTextFile(file("a.svg", "image/svg+xml")), false);
  assert.equal(isTextFile(null), false);
});

test("sizeVerdict файлын хэмжээг ангилна", () => {
  assert.equal(sizeVerdict(1024), "ok");
  assert.equal(sizeVerdict(3 * 1024 * 1024), "big");
  assert.equal(sizeVerdict(11 * 1024 * 1024), "too-big");
});

test("restoredName Word файлын нэрийг бичвэрийн нэр болгоно", () => {
  assert.equal(
    restoredName({ name: "тайлан.docx", kind: "office" }),
    "тайлан.txt",
  );
  assert.equal(restoredName({ name: "a.md", kind: "text" }), "a.md");
});

test("OPEN_LABEL: жагсаасан өргөтгөл бүрийг файл сонгогч хүлээн авна", () => {
  const accepted = new Set(
    OPEN_TYPES.flatMap((type) => Object.values(type.accept).flat()),
  );
  for (const ext of OPEN_LABEL.split(", "))
    assert.ok(accepted.has("." + ext), ext);
});

test("looksBinary: zip болон NUL байттай файлыг таньж, UTF-16 BOM-той бичвэрийг зөвшөөрнө", () => {
  assert.equal(looksBinary(new Uint8Array([0x50, 0x4b, 0x03, 0x04, 1])), true);
  assert.equal(looksBinary(new Uint8Array([0x61, 0x00, 0x62])), true);
  assert.equal(looksBinary(new Uint8Array([0xff, 0xfe, 0x61, 0x00])), false);
  assert.equal(looksBinary(new TextEncoder().encode("Сайн байна уу")), false);
});

test("savedTextName: PDF-ийн нэрийг хадгалж -zassan.txt болгоно (#406)", () => {
  assert.equal(savedTextName("туршилт.pdf"), "туршилт-zassan.txt");
  assert.equal(savedTextName("туршилт-zassan.PDF"), "туршилт-zassan.txt");
  assert.equal(savedTextName("a.b.pdf"), "a.b-zassan.txt");
  assert.equal(savedTextName(".pdf"), "бичвэр-zassan.txt");
});
