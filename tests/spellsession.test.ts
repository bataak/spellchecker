import { resetStorage } from "./helpers/mock-storage.ts";
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { addIgnored, clearIgnored } from "../src/spell/ignore.ts";
import { createSpellSession, tokenizeAll } from "../src/spell/spellsession.ts";

beforeEach(() => {
  resetStorage();
  clearIgnored();
});

function session(wrong: readonly string[], markup = false) {
  const asked: string[][] = [];
  const progress: string[] = [];
  const spell = createSpellSession({
    checker: {
      checkWords: async (words) => {
        asked.push(words);
        return Object.fromEntries(words.map((w) => [w, !wrong.includes(w)]));
      },
    },
    markup: () => markup,
    isLatex: () => false,
    progress: async (message) => {
      progress.push(message);
    },
  });
  return { spell, asked, progress };
}

test("computeBad: шалгаагүй үгийг зөв гэж үзнэ", () => {
  const { spell } = session(["алдаа"]);
  const { bad, total } = spell.computeBad("сайн алдаа үг");
  assert.equal(total, 3);
  assert.deepEqual(bad, []);
});

test("computeBad: холбоос, имэйл, цаг, COVID-19-ийг нэг үг гэж тоолно (#409)", () => {
  const { spell } = session([]);
  const count = (text: string): number => spell.computeBad(text).total;
  assert.equal(count("https://example.com"), 1);
  assert.equal(count("https://www.num.edu.mn/mn/news/2025"), 1);
  assert.equal(count("bat@gmail.com"), 1);
  assert.equal(count("www.example.com"), 1);
  assert.equal(count("12:30"), 1);
  assert.equal(count("COVID-19"), 1);
  assert.equal(count("цаг 12:30-д bat@gmail.com уруу https://a.mn/b c"), 6);
  assert.equal(count("Тэмдэглэл: 12 сар"), 3);
  assert.equal(count("12 : 30"), 2);
});

test("computeBad: таслал, налуу зураастай тоог нэг үг гэж тоолно (#413)", () => {
  const { spell } = session([]);
  const count = (text: string): number => spell.computeBad(text).total;
  assert.equal(count("1,000,000 төгрөг"), 2);
  assert.equal(count("1,5 кг"), 2);
  assert.equal(count("1/2"), 1);
  assert.equal(count("1.000.000"), 1);
  assert.equal(count("1, 2, 3"), 3);
  assert.equal(count("ном,дэвтэр"), 2);
  assert.equal(count("ба/эсвэл"), 2);
});

test("computeBad: шалгасны дараа буруу үгийг байрлалтай нь буцаана", async () => {
  const { spell } = session(["алдаа"]);
  const text = "сайн алдаа үг";
  const tokens = tokenizeAll(text);
  await spell.ensureChecked(text, tokens);
  const { bad } = spell.computeBad(text, tokens);
  assert.deepEqual(
    bad.map(({ word, start, end }) => ({ word, start, end })),
    [{ word: "алдаа", start: 5, end: 10 }],
  );
});

test("computeBad: алгасах жагсаалтын үгийг тооцохгүй", async () => {
  const { spell } = session(["алдаа"]);
  addIgnored("алдаа");
  await spell.ensureChecked("алдаа");
  assert.deepEqual(spell.computeBad("алдаа").bad, []);
});

test("ensureChecked: нэг үгийг дахин асуухгүй, clear дараа дахин асууна", async () => {
  const { spell, asked } = session([]);
  await spell.ensureChecked("үг үг");
  await spell.ensureChecked("үг");
  assert.deepEqual(asked, [["үг"]]);
  spell.clear();
  await spell.ensureChecked("үг");
  assert.equal(asked.length, 2);
});

test("correctNow: кэшээс эсвэл шалгагчаас хариулна", async () => {
  const { spell, asked } = session(["алдаа"]);
  assert.equal(await spell.correctNow("алдаа"), false);
  assert.equal(await spell.correctNow("алдаа"), false);
  assert.equal(asked.length, 1);
});

test("plainFences: markup горимд эсвэл латин биш үгэнд хоосон", () => {
  const text = "```\ncode\n```";
  assert.deepEqual(session([]).spell.plainFences(text, "үг"), []);
  assert.deepEqual(session([], true).spell.plainFences(text, "code"), []);
  assert.ok(session([]).spell.plainFences(text, "code").length > 0);
});

test("computeBad: алгассан зураастай товчлолын нөхцөлийг тусад нь тэмдэглэхгүй", async () => {
  const { spell } = session(["ых", "МУИС–ых", "МУИС-ых"]);
  const text = "МУИС–ых";
  await spell.ensureChecked(text);
  assert.ok(spell.computeBad(text).bad.length > 0);
  addIgnored("МУИС–ых");
  assert.deepEqual(spell.computeBad(text).bad, []);
});

test("clear-ийн өмнө эхэлсэн шалгалт шинэ кэшийг бохирдуулахгүй", async () => {
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => (release = resolve));
  let answer = true;
  const spell = createSpellSession({
    checker: {
      checkWords: async (words) => {
        const correct = answer;
        await gate;
        return Object.fromEntries(words.map((w) => [w, correct]));
      },
    },
    markup: () => false,
    isLatex: () => false,
    progress: async () => {},
  });
  const old = spell.ensureChecked("colour");
  spell.clear();
  answer = false;
  release();
  await old;
  await spell.ensureChecked("colour");
  assert.equal(spell.computeBad("colour").bad.length, 1);
});
