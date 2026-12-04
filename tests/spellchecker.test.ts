import { test } from "node:test";
import assert from "node:assert/strict";
import { checkWordsBatched, tokenize } from "../src/spell/spellchecker.ts";

function fakeChecker(dict: Record<string, boolean>) {
  const batches: string[][] = [];
  return {
    batches,
    checkWords: (words: string[]) => {
      batches.push(words);
      const out: Record<string, boolean> = {};
      for (const word of words) out[word] = dict[word] ?? false;
      return Promise.resolve(out);
    },
  };
}

test("checkWordsBatched: үгсийг batch хэмжээгээр хуваана", async () => {
  const checker = fakeChecker({
    а: true,
    б: true,
    в: true,
    г: true,
    д: true,
  });
  await checkWordsBatched(checker, ["а", "б", "в", "г", "д"], 2);
  assert.deepEqual(checker.batches, [["а", "б"], ["в", "г"], ["д"]]);
});

test("checkWordsBatched: бүх үр дүнг нэгтгэнэ", async () => {
  const checker = fakeChecker({ зөв: true, буруу: false });
  const results = await checkWordsBatched(checker, ["зөв", "буруу"], 1);
  assert.equal(results.get("зөв"), true);
  assert.equal(results.get("буруу"), false);
  assert.equal(results.size, 2);
});

test("checkWordsBatched: onBatch явцын мэдээллийг batch бүрд дуудна", async () => {
  const checker = fakeChecker({});
  const calls: Array<[number, number]> = [];
  await checkWordsBatched(checker, ["а", "б", "в"], 2, (done, total) => {
    calls.push([done, total]);
  });
  assert.deepEqual(calls, [
    [0, 3],
    [2, 3],
  ]);
});

test("checkWordsBatched: хоосон жагсаалтад checkWords дуудагдахгүй", async () => {
  const checker = fakeChecker({});
  const results = await checkWordsBatched(checker, [], 10);
  assert.equal(results.size, 0);
  assert.equal(checker.batches.length, 0);
});

test("tokenize: тоо залгасан үгийг үсгийн хэсгээр нь салгана", () => {
  assert.deepEqual(
    [...tokenize("Конвенци-1982 онд")],
    [
      { word: "Конвенци", index: 0 },
      { word: "1982", index: 9 },
      { word: "онд", index: 14 },
    ],
  );
});

test("tokenize: цифрийн ард ирэх нөхцөл тоотойгоо хамт үлдэнэ", () => {
  assert.deepEqual([...tokenize("1982-онд")], [{ word: "1982-онд", index: 0 }]);
});

test("tokenize: тооны мужийг салгаад нөхцөлийг нь хамт үлдээнэ", () => {
  assert.deepEqual(
    [...tokenize("25-28-ны")],
    [
      { word: "25", index: 0 },
      { word: "28-ны", index: 3 },
    ],
  );
});

test("tokenize: үг-тоо хилээр таслаад нөхцөлийг тоонд үлдээнэ", () => {
  assert.deepEqual(
    [...tokenize("Конвенци-1982-ны")],
    [
      { word: "Конвенци", index: 0 },
      { word: "1982-ны", index: 9 },
    ],
  );
});

test("tokenize: үсгийн дагавартай зураас хэвээр үлдэнэ", () => {
  assert.deepEqual([...tokenize("e-mail")], [{ word: "e-mail", index: 0 }]);
});

test("tokenize: хаалттай товчлол салангид үлдэж, хамт шалгагдана", () => {
  assert.deepEqual(
    [...tokenize("(АЖМХ)-ны")],
    [
      { word: "АЖМХ", index: 1 },
      { word: "ны", index: 7, joined: "АЖМХ-ны" },
    ],
  );
});

test("tokenize: аравтын бутархай нөхцөлтэйгөө хамт үлдэнэ", () => {
  assert.deepEqual([...tokenize("3.5-ын")], [{ word: "3.5-ын", index: 0 }]);
});

test("tokenize: техникийн нэрийн үсгийн хэсэг тусдаа гарна", () => {
  assert.deepEqual(
    [...tokenize("Т-72")],
    [
      { word: "Т", index: 0 },
      { word: "72", index: 2 },
    ],
  );
});

test("tokenize: салгасан токенуудын байрлал эх бичвэртэй таарна", () => {
  const text = "Ан-24 нисэв, COVID-19-ийн дараа Конвенци-1982 гарав";
  for (const { word, index } of tokenize(text)) {
    assert.equal(text.slice(index, index + word.length), word);
  }
});

test("a fatal worker settles pending requests and makes checking unavailable", async (t) => {
  const { MultiSpellChecker } = await import("../src/spell/spellchecker.ts");
  const previous = globalThis.Worker;
  globalThis.Worker = class {
    postMessage() {}
  } as unknown as typeof Worker;
  t.after(() => {
    globalThis.Worker = previous;
  });
  const checker = new MultiSpellChecker();
  const init = checker.init("/");
  checker._onMessage({
    type: "ready",
    loaded: ["mn_MN"],
    failed: [],
    pending: ["en_US"],
    mnVersion: null,
    source: null,
    fallbackReason: null,
  });
  await init;
  const pending = checker.checkWords(["teh"]);
  checker._fatal("worker unavailable");
  assert.equal(checker.ready, false);
  assert.deepEqual(await pending, {});
  assert.deepEqual(await checker.checkWords(["teh"]), {});
  assert.deepEqual(
    (await checker.whenComplete()).failed.map((f) => f.id),
    ["en_US"],
  );
});

test("overlapping token iterators retain their own cursor", () => {
  const words = tokenize("one two three");
  assert.equal(words.next().value?.word, "one");
  assert.deepEqual(
    [...tokenize("new text")].map((t) => t.word),
    ["new", "text"],
  );
  assert.deepEqual(
    [...words].map((t) => t.word),
    ["two", "three"],
  );
});
