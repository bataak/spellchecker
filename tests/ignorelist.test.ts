import "./helpers/mock-storage.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeImport } from "../src/spellui/ignorelist.ts";
import { tokenize } from "../src/spell/spellchecker.ts";

test("normalizeImport: кирилл үгийг зөвшөөрнө", () => {
  assert.equal(normalizeImport("тест"), "тест");
  assert.equal(normalizeImport("  Улаанбаатар  "), "Улаанбаатар");
  assert.equal(normalizeImport("ТЕГ-аас"), "ТЕГ-аас");
});

test("normalizeImport: экспортолсон үгийг өөрчлөхгүй буцааж уншина", () => {
  for (const word of ["Бат'Уул", "ACME123", "мон123", "COVID-19"])
    assert.equal(normalizeImport(word), word);
  assert.equal(normalizeImport("«Улаанбаатар»"), "Улаанбаатар");
});

test("normalizeImport: латин үгт хашилт хасагдахгүй", () => {
  assert.equal(normalizeImport("don't"), "don't");
  assert.equal(normalizeImport("word"), "word");
});

test("normalizeImport: буруу оролтод null", () => {
  for (const w of ["", "  ", "а", "x", "123", "юм?", "a<b", "-аас"]) {
    assert.equal(normalizeImport(w), null, JSON.stringify(w));
  }
});

test("tokenize: үгсийг байрлалаар нь ялгана", () => {
  const tokens = [...tokenize("нэг хоёр")];
  assert.deepEqual(tokens, [
    { word: "нэг", index: 0 },
    { word: "хоёр", index: 4 },
  ]);
});

test("tokenize: зураастай үгийг бүтнээр нь авна", () => {
  const tokens = [...tokenize("ТЕГ-аас ирэв")];
  assert.equal(tokens[0]!.word, "ТЕГ-аас");
});

test("tokenize: цэг таслалаар зааглагдана", () => {
  const words = [...tokenize("нэг, хоёр. гурав!")].map((t) => t.word);
  assert.deepEqual(words, ["нэг", "хоёр", "гурав"]);
});

test("tokenize: тоо болон холимог токен", () => {
  const words = [...tokenize("50-ны 12 5а")].map((t) => t.word);
  assert.deepEqual(words, ["50-ны", "12", "5а"]);
});

test("tokenize: хоосон бичвэрээс юу ч буцахгүй", () => {
  assert.deepEqual([...tokenize("")], []);
  assert.deepEqual([...tokenize("  ... !")], []);
});

test("normalizeImport: задарсан й, ё-тэй үгийг нийлүүлж хүлээн авна", () => {
  assert.equal(normalizeImport("байна".normalize("NFD")), "байна");
  assert.equal(normalizeImport("Ёсоор".normalize("NFD")), "Ёсоор");
});

test("normalizeImport: латин үндэс ба кирилл нөхцөлтэй үгээс үндсийг авна", () => {
  assert.equal(normalizeImport("iPhone-ийн"), "iPhone");
  assert.equal(normalizeImport("Facebook-ээр"), "Facebook");
  assert.equal(normalizeImport("iPhoneийн"), null);
});

test("normalizeImport: овгийн эхний үсэгтэй нэрийг хүлээн авна", () => {
  for (const word of ["Ш.Нацагдорж", "Ж.Ш.Бат", "Д.Нацагдоржийн"])
    assert.equal(normalizeImport(word), word);
  for (const word of ["Нацагдорж.", ".Бат", "Ш..Бат", "т.г"])
    assert.equal(normalizeImport(word), null, word);
});
