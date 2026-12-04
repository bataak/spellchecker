import { test } from "node:test";
import assert from "node:assert/strict";
import { memoryBytes } from "../src/dict/dictbytes.ts";
import {
  defineWord,
  findHeadword,
  hasEntry,
  resolveDefinitions,
  resolveTagged,
  findTaggedHeadword,
} from "../src/dict/stardict.ts";
import { parseDefinition, stripMarkup } from "../src/dict/stardictmarkup.ts";
import { isLatinDict } from "../src/dict/stardictstore.ts";
import { wordAt } from "../src/spell/lookup.ts";
import {
  hasLatinHeadwords,
  openStarDict,
  parseIfo,
  stardictCompare,
} from "../src/dict/stardictformat.ts";

const encoder = new TextEncoder();

function concat(chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const out = new Uint8Array(total);
  let pos = 0;
  for (const chunk of chunks) {
    out.set(chunk, pos);
    pos += chunk.length;
  }
  return out;
}

function buildDict(
  entries: [string, string][],
  options: {
    sametypesequence?: string;
    offsetBits?: 32 | 64;
    synonyms?: [string, string][];
    tagged?: boolean;
  } = {},
) {
  const offsetBits = options.offsetBits ?? 32;
  const sorted = [...entries].sort((left, right) =>
    stardictCompare(left[0], right[0]),
  );
  const dictChunks: Uint8Array[] = [];
  const idxChunks: Uint8Array[] = [];
  let offset = 0;
  for (const [word, definition] of sorted) {
    const body = options.sametypesequence
      ? encoder.encode(definition)
      : concat([encoder.encode("m" + definition), new Uint8Array([0])]);
    dictChunks.push(body);
    const tail = new Uint8Array(offsetBits / 8 + 4);
    const view = new DataView(tail.buffer);
    if (offsetBits === 64) {
      view.setBigUint64(0, BigInt(offset));
      view.setUint32(8, body.length);
    } else {
      view.setUint32(0, offset);
      view.setUint32(4, body.length);
    }
    idxChunks.push(encoder.encode(word), new Uint8Array([0]), tail);
    offset += body.length;
  }
  const synChunks: Uint8Array[] = [];
  const synonyms = [...(options.synonyms ?? [])].sort((left, right) =>
    stardictCompare(left[0], right[0]),
  );
  for (const [alias, target] of synonyms) {
    const position = sorted.findIndex(([word]) => word === target);
    const tail = new Uint8Array(4);
    new DataView(tail.buffer).setUint32(0, position);
    synChunks.push(encoder.encode(alias), new Uint8Array([0]), tail);
  }
  const ifo = [
    "StarDict's dict ifo file",
    "version=3.0.0",
    "bookname=Туршилт",
    "wordcount=" + String(sorted.length),
    options.offsetBits === 64 ? "idxoffsetbits=64" : "",
    options.sametypesequence
      ? "sametypesequence=" + options.sametypesequence
      : "",
    synonyms.length ? "synwordcount=" + String(synonyms.length) : "",
    options.tagged ? "x-pos-tags=1" : "",
  ].join("\n");
  return openStarDict(
    ifo,
    concat(idxChunks),
    memoryBytes(concat(dictChunks)),
    synonyms.length ? concat(synChunks) : null,
  );
}

test("parseIfo нь magic мөргүй файлыг татгалзана", () => {
  assert.equal(parseIfo("<!doctype html>"), null);
});

test("parseIfo нь талбаруудыг уншина", () => {
  const info = parseIfo(
    "\uFEFFStarDict's dict ifo file\nbookname=Толь\nwordcount=3\nsametypesequence=m\n",
  );
  assert.deepEqual(info, {
    bookname: "Толь",
    wordcount: 3,
    idxoffsetbits: 32,
    sametypesequence: "m",
    synwordcount: 0,
    posTagged: false,
  });
});

test("stardictCompare нь ASCII-г том жижгээр ялгахгүй эрэмбэлнэ", () => {
  assert.ok(stardictCompare("apple", "Banana") < 0);
  assert.ok(stardictCompare("Apple", "apple") < 0);
  assert.ok(stardictCompare("ном", "номын") < 0);
});

test("defineWord нь яг таарсан толгой үгийг олно", async () => {
  const dict = buildDict([
    ["ном", "бичиг, судар"],
    ["номын", "номд холбогдох"],
    ["луу", "үлгэрийн амьтан"],
  ]);
  assert.deepEqual(await defineWord(dict, "ном"), [
    { headword: "ном", text: "бичиг, судар", pos: [] },
  ]);
  assert.deepEqual(await defineWord(dict, "но"), []);
});

test("том үсгээр эхэлсэн саналыг жижиг үсгээр хайна", () => {
  const dict = buildDict([["ном", "бичиг"]], { sametypesequence: "m" });
  assert.equal(hasEntry(dict, "Ном"), true);
  assert.equal(hasEntry(dict, "Номын"), false);
});

test("бүтэн том үсэгтэй толгой үгийг жижиг үсгээр олно", async () => {
  const dict = buildDict([
    ["НОМ", "бичиг"],
    ["байх аргагүй", "хэлц"],
  ]);
  assert.equal(hasEntry(dict, "ном"), true);
  assert.equal(hasEntry(dict, "Ном"), true);
  assert.deepEqual(await defineWord(dict, "ном"), [
    { headword: "НОМ", text: "бичиг", pos: [] },
  ]);
});

test("яг таарахгүй бол язгуураар хайна", async () => {
  const dict = buildDict([
    ["НОМ", "бичиг"],
    ["ДЭВТЭР", "цаас"],
  ]);
  const stems = (word: string) => () =>
    word === "номын" ? ["ном"] : word === "дэвтрийг" ? ["дэвтэр"] : [];
  assert.equal(findHeadword(dict, "номын", stems("номын")), "НОМ");
  assert.equal(findHeadword(dict, "ааа", stems("ааа")), null);
  assert.deepEqual(
    await resolveDefinitions(dict, "дэвтрийг", stems("дэвтрийг")),
    [{ headword: "ДЭВТЭР", text: "цаас", pos: [] }],
  );
});

test("яг таарсан үгийн араас язгуурын тайлбарыг нэмнэ", async () => {
  const dict = buildDict([
    ["ИТГЭЛ", "итгэх сэтгэл"],
    ["ИТГЭЛТЭЙ", "бат найдлагатай"],
  ]);
  const stems = () => ["итгэлтэй", "итгэл"];
  assert.equal(findHeadword(dict, "итгэлтэй", stems), "ИТГЭЛТЭЙ");
  assert.deepEqual(
    (await resolveDefinitions(dict, "итгэлтэй", stems)).map(
      (entry) => entry.headword,
    ),
    ["ИТГЭЛТЭЙ", "ИТГЭЛ"],
  );
});

test("оноосон нэрийг зөвхөн том үсгээр эхэлсэн толгой үгээс хайна", async () => {
  const dict = buildDict([
    ["ЗЭРЭГ", "хамт цуг"],
    ["Зэрэг", "газрын нэр"],
    ["НОМ", "бичиг"],
  ]);
  const stems = () => ["зэрэг"];
  assert.equal(findHeadword(dict, "Зэрэгээр", stems, "proper"), "Зэрэг");
  assert.deepEqual(
    await resolveDefinitions(dict, "Зэрэгээр", stems, "proper"),
    [{ headword: "Зэрэг", text: "газрын нэр", pos: [] }],
  );
  assert.equal(hasEntry(dict, "Ном", "proper"), false);
  assert.equal(hasEntry(dict, "Ном"), true);
});

test("давхардсан толгой үгийг бүгдийг нь буцаана", async () => {
  const dict = buildDict([
    ["хаан", "эзэн"],
    ["хаан", "шатрын хүү"],
  ]);
  assert.equal((await defineWord(dict, "хаан")).length, 2);
});

test("64 битийн offset-той idx-ийг уншина", async () => {
  const dict = buildDict([["тагтаа", "шувуу"]], { offsetBits: 64 });
  assert.deepEqual(await defineWord(dict, "тагтаа"), [
    { headword: "тагтаа", text: "шувуу", pos: [] },
  ]);
});

test("ifo-ийн wordcount зөрвөл алдаа шиднэ", () => {
  const good = buildDict([["ном", "бичиг"]]);
  assert.throws(() =>
    openStarDict(
      "StarDict's dict ifo file\nwordcount=2\n",
      good.index.bytes,
      good.dict,
    ),
  );
});

test("parseDefinition нь sametypesequence доторх binary талбарыг алгасна", () => {
  const binary = new Uint8Array([0, 0, 0, 2, 9, 9]);
  const data = concat([binary, encoder.encode("тайлбар")]);
  assert.deepEqual(parseDefinition(data, "Wm"), [
    { type: "m", text: "тайлбар" },
  ]);
});

test("stripMarkup нь HTML-ийг аюулгүй текст болгоно", () => {
  assert.equal(
    stripMarkup(
      "<b>луу</b><br>амьтан &amp; <script>alert(1)</script>ургамал&#x21;",
    ),
    "луу\nамьтан & ургамал!",
  );
});

test("syn файлаар холбогдсон язгуураар оруулгыг олно", () => {
  const dict = buildDict([["ОРОХ", "дотогш явах"]], {
    synonyms: [["ор", "ОРОХ"]],
  });
  assert.equal(hasEntry(dict, "ор"), true);
  assert.equal(dict.info.synwordcount, 1);
});

test("a Latin synonym in a bilingual glossary can be looked up from the editor", async () => {
  const dict = buildDict([["ном", "бичиг, судар"]], {
    synonyms: [["book", "ном"]],
  });
  assert.equal((await defineWord(dict, "book"))[0]?.headword, "ном");
  assert.equal(wordAt("a book", 4, isLatinDict(dict))?.word, "book");
});

function taggedDict() {
  return buildDict(
    [
      ["ОР", "<gr>нэр</gr> унтах тавцан"],
      ["ОРОХ", "<gr>үйл.</gr> дотогш явах"],
      ["ТЭГШЛЭХ", "<gr>үйл</gr> тэгш болгох"],
    ],
    {
      sametypesequence: "x",
      tagged: true,
      synonyms: [
        ["ор", "ОРОХ"],
        ["тэгшил", "ТЭГШЛЭХ"],
      ],
    },
  );
}

test("tag-тай толь ifo-оос танигдаж, <gr>-ийг задална", async () => {
  const dict = taggedDict();
  assert.equal(dict.info.posTagged, true);
  assert.deepEqual(await defineWord(dict, "орох"), [
    { headword: "ОРОХ", text: "үйл. дотогш явах", pos: ["үйл."] },
  ]);
});

test("tag-тай толинд үйл үгийн язгуураар зөвхөн үйл үгийг авна", async () => {
  const dict = taggedDict();
  const verb = () => [{ stem: "ор", verb: true }];
  const noun = () => [{ stem: "ор", verb: false }];
  assert.equal(await findTaggedHeadword(dict, "орсон", verb), "ОРОХ");
  assert.equal(await findTaggedHeadword(dict, "орыг", noun), "ОР");
  assert.deepEqual(
    (
      await resolveTagged(dict, "тэгшилсэн", () => [
        { stem: "тэгшил", verb: true },
      ])
    ).map((entry) => entry.headword),
    ["ТЭГШЛЭХ"],
  );
});

test("tag-тай толинд үйл үгийн tag-гүй оруулгыг үйл үгэнд өгөхгүй", async () => {
  const dict = taggedDict();
  assert.equal(
    await findTaggedHeadword(dict, "нэрсэн", () => [
      { stem: "ор", verb: false },
    ]),
    "ОР",
  );
  assert.equal(
    await findTaggedHeadword(dict, "ааасан", () => [
      { stem: "ааа", verb: true },
    ]),
    null,
  );
});

test("латин толгой үгтэй толийг танина", () => {
  const english = buildDict(
    ["apple", "attention", "book", "matrix", "zebra"].map(
      (word): [string, string] => [word, "тайлбар"],
    ),
  );
  assert.equal(hasLatinHeadwords(english.index), true);
  const mongolian = buildDict(
    ["ном", "ус", "үг", "хэл", "эх"].map((word): [string, string] => [
      word,
      "тайлбар",
    ]),
  );
  assert.equal(hasLatinHeadwords(mongolian.index), false);
});

test("цөөн латин товчлолтой монгол толийг англи гэж үзэхгүй", () => {
  const words = Array.from({ length: 199 }, (_, i) => "үг" + String(i));
  const dict = buildDict(
    [...words, "DNA"].map((word): [string, string] => [word, "тайлбар"]),
  );
  assert.equal(hasLatinHeadwords(dict.index), false);
});
