import { caretInTable } from "../src/mdbar/mdcontext.ts";
import { cycleCase } from "../src/mdbar/mdcase.ts";
import { strict as assert } from "node:assert";
import { test } from "node:test";

import {
  enterInsert,
  toggleHeading,
  toggleList,
  toggleQuote,
  toggleWrap,
} from "../src/mdbar/mdedit.ts";
import {
  insertImage,
  insertPageBreak,
  insertTable,
  wrapLink,
} from "../src/mdbar/mdinsert.ts";
import { alignAt, toggleAlign } from "../src/mdbar/mdalign.ts";

const TABLE = "| Нэр | Нас |\n| --- | --- |\n| Бат | 20 |\n| Дорж | 30 |";

test("хуудас таслах, зураг хүснэгтийн доор орно (#353)", () => {
  const end = TABLE + "\n\n\\newpage\n\n";
  assert.equal(insertPageBreak(TABLE, 3).text, end);
  assert.equal(
    insertImage(TABLE, 3, "a.png").text,
    TABLE + "\n\n![](a.png)\n\n",
  );
});

test("ишлэл доторх жагсаалт ишлэлээ хадгална (#354)", () => {
  const text = "> 1. нэг\n> 2. хоёр";
  assert.equal(
    toggleList(text, 0, text.length, false).text,
    "> - нэг\n> - хоёр",
  );
  assert.equal(toggleList("> - нэг", 0, 7, false).text, "> нэг");
});

test("хүснэгтийн мөрөн дээр ишлэл бүтэн хүснэгтэд үйлчилнэ (#355)", () => {
  const quoted = TABLE.replace(/^/gm, "> ");
  assert.equal(toggleQuote(TABLE, 3, 3).text, quoted);
  assert.equal(toggleQuote(quoted, 20, 20).text, TABLE);
});

test("гарчиг, жагсаалт хүснэгтийн мөрийг өөрчлөхгүй (#356)", () => {
  assert.equal(toggleHeading(TABLE, 16, 16, 2).text, TABLE);
  assert.equal(toggleList(TABLE, 0, TABLE.length, false).text, TABLE);
  const text = "Гарчиг\n" + TABLE;
  assert.equal(
    toggleHeading(text, 0, text.length, 1).text,
    "# Гарчиг\n" + TABLE,
  );
});

test("үргэлжлэл догол мөртэй дугаарлалтыг арилгана (#357)", () => {
  const text = "1. нэг\n\n   үргэлжлэл\n2. хоёр";
  assert.equal(
    toggleList(text, 0, text.length, true).text,
    "нэг\n\nүргэлжлэл\nхоёр",
  );
  assert.equal(
    toggleList("- нэг\n\n  үргэлжлэл\n- хоёр", 0, 24, true).text,
    "1. нэг\n\n   үргэлжлэл\n2. хоёр",
  );
});

test("хүснэгтийн мөрийг нүд бүрээр тодруулна (#358)", () => {
  const text = "| Нэр | Нас |\n|---|---|\n| Бат | 20 |";
  const row = text.lastIndexOf("\n") + 1;
  const bold = toggleWrap(text, row, text.length, "**");
  assert.equal(bold.text, "| Нэр | Нас |\n|---|---|\n| **Бат** | **20** |");
  assert.equal(toggleWrap(bold.text, row, bold.text.length, "**").text, text);
  assert.equal(
    toggleWrap(text, 0, text.length, "*").text,
    "| *Нэр* | *Нас* |\n|---|---|\n| *Бат* | *20* |",
  );
});

test("Aa холбоосны хаягийг өөрчлөхгүй (#359)", () => {
  const text =
    "Тайланг [Монгол Улс](https://mn.wikipedia.org/wiki/Монгол_Улс) болон https://example.com/Docs/Report.PDF хаягаас";
  let e = cycleCase(text, 0, text.length);
  assert.equal(
    e.text,
    "тайланг [монгол улс](https://mn.wikipedia.org/wiki/Монгол_Улс) болон https://example.com/Docs/Report.PDF хаягаас",
  );
  e = cycleCase(e.text, 0, e.text.length);
  assert.equal(
    e.text,
    "ТАЙЛАНГ [МОНГОЛ УЛС](https://mn.wikipedia.org/wiki/Монгол_Улс) БОЛОН https://example.com/Docs/Report.PDF ХАЯГААС",
  );
  assert.equal(e.end, e.text.length);
});

test("код блок доторх мөрийг товчнууд өөрчлөхгүй (#360)", () => {
  const text = "```\nx = 1\ny = 2\n```";
  const at = text.indexOf("y");
  assert.equal(toggleHeading(text, at, at, 1).text, text);
  assert.equal(toggleList(text, at, at, false).text, text);
  assert.equal(toggleList(text, at, at, true).text, text);
  assert.equal(
    toggleQuote(text, at, at).text,
    "> ```\n> x = 1\n> y = 2\n> ```",
  );
});

test("код товч доторх backtick-ийг хадгална (#361)", () => {
  const text = "echo `date`";
  const e = toggleWrap(text, 0, text.length, "`");
  assert.equal(e.text, "`` echo `date` ``");
  assert.equal(e.text.slice(e.start, e.end), text);
  assert.equal(toggleWrap(e.text, e.start, e.end, "`").text, text);
  assert.equal(toggleWrap(e.text, 0, e.text.length, "`").text, text);
});

test("www хаягт https:// угтвар нэмнэ (#362)", () => {
  assert.equal(
    wrapLink("www.google.com", 0, 14).text,
    "[](https://www.google.com)",
  );
});

test("grid хүснэгтийг гаднаас нь голлуулна (#364)", () => {
  const text =
    '::: {width="100%" .grid}\n| Багана 1 | Багана 2 |\n| --- | --- |\n|     |     |\n:::';
  const at = text.indexOf("Багана 1");
  const e = toggleAlign(text, at, at, "center");
  assert.equal(e.text, "::: {.center}\n" + text + "\n:::");
  assert.equal(alignAt(e.text, e.start), "center");
  assert.equal(toggleAlign(e.text, e.start, e.end, "center").text, text);
  assert.equal(
    toggleAlign(e.text, e.start, e.end, "left").text,
    "::: {.left}\n" + text + "\n:::",
  );
});

test("зэрэгцүүлэлтийн ::: мөрийг товчнууд өөрчлөхгүй (#365)", () => {
  const text = "::: {.center}\nГолд байх мөр\n:::";
  assert.equal(toggleHeading(text, 3, 3, 2).text, text);
  assert.equal(toggleList(text, 3, 3, false).text, text);
  assert.equal(toggleQuote(text, 3, 3).text, text);
  assert.equal(
    toggleHeading(text, 0, text.length, 2).text,
    "::: {.center}\n## Голд байх мөр\n:::",
  );
  assert.equal(
    toggleQuote(text, 0, text.length).text,
    "::: {.center}\n> Голд байх мөр\n:::",
  );
});

test("холбоосны бичвэр доторх дөрвөлжин хаалтыг escape хийнэ (#366)", () => {
  const text = "Дэлгэрэнгүйг [1]-с үзнэ";
  const e = wrapLink(text, 0, text.length);
  assert.equal(e.text, "[Дэлгэрэнгүйг \\[1\\]-с үзнэ]()");
  assert.equal(e.start, e.text.length - 1);
  assert.equal(wrapLink("a \\[b\\]", 0, 7).text, "[a \\[b\\]]()");
});

test("код блок дотор хуудас таслах, хүснэгт блокийн доор орно (#368)", () => {
  const text = "```\nнэг\nхоёр\n```";
  assert.equal(insertPageBreak(text, 5).text, text + "\n\n\\newpage\n\n");
  assert.ok(insertTable(text, 5).text.startsWith(text + "\n\n::: {"));
});

const PAGES =
  "Эхний хуудас ба $x^2$ томьёо.\n\n::: {.center}\nголлуулсан бичвэр\n:::\n\n\\newpage\n\nХоёр дахь хуудас.";

test("бүгдийг тодруулахад хуудас таслалт, голлуулах хашлага хөндөгдөхгүй (#377)", () => {
  const e = toggleWrap(PAGES, 0, PAGES.length, "**");
  assert.equal(
    e.text,
    "**Эхний хуудас ба $x^2$ томьёо.**\n\n::: {.center}\n**голлуулсан бичвэр**\n:::\n\n\\newpage\n\n**Хоёр дахь хуудас.**",
  );
});

test("бүгдийг гарчиг, жагсаалт, ишлэл болгоход хуудас таслалт хэвээр (#378)", () => {
  const h = toggleHeading(PAGES, 0, PAGES.length, 1).text;
  assert.ok(h.includes("\n\\newpage\n") && h.startsWith("# Эхний"), h);
  for (const ordered of [false, true]) {
    const l = toggleList(PAGES, 0, PAGES.length, ordered).text;
    assert.ok(l.includes("\n\\newpage\n"), l);
  }
  const q = toggleQuote(PAGES, 0, PAGES.length).text;
  assert.ok(q.includes("\n\\newpage\n") && q.startsWith("> Эхний"), q);
});

test("том, жижиг үсэгт LaTeX команд, томьёо, хашлагын шинж өөрчлөгдөхгүй (#379)", () => {
  let e = cycleCase(PAGES, 0, PAGES.length);
  e = cycleCase(e.text, 0, e.text.length);
  assert.equal(
    e.text,
    "ЭХНИЙ ХУУДАС БА $x^2$ ТОМЬЁО.\n\n::: {.center}\nГОЛЛУУЛСАН БИЧВЭР\n:::\n\n\\newpage\n\nХОЁР ДАХЬ ХУУДАС.",
  );
});

test("дэд зүйлтэй жагсаалтыг гарчиг болгоход дэд зүйлийн тэмдэг ч арилна (#380)", () => {
  const text = "- нэг\n  - дэд нэг\n- хоёр";
  assert.equal(
    toggleHeading(text, 0, text.length, 1).text,
    "# нэг\n# дэд нэг\n# хоёр",
  );
});

test("үг бүрийн эхний үсэг том: тод, налуу, холбоос доторх үг ч (#381)", () => {
  const text =
    "монгол **улсын** нийслэл *улаанбаатар* хот [холбоос](https://x.com) ба үг";
  let e = cycleCase(text, 0, text.length);
  e = cycleCase(e.text, 0, e.text.length);
  assert.equal(
    e.text,
    "Монгол **Улсын** Нийслэл *Улаанбаатар* Хот [Холбоос](https://x.com) Ба Үг",
  );
});

test("олон мөрийн код тэмдэглэгээг дахин дарахад арилгана (#382)", () => {
  const text = "Нэг мөр.\n\nХоёр мөр.";
  const on = toggleWrap(text, 0, text.length, "`");
  assert.equal(on.text, "`Нэг мөр.`\n\n`Хоёр мөр.`");
  assert.equal(toggleWrap(on.text, on.start, on.end, "`").text, text);
});

test("ишлэл доторх код блокийн ишлэлийг бүтнээр нь арилгана (#383)", () => {
  const text = "Өмнөх мөр.\n\n```\nprint(1)\nx = 1\n```";
  const at = text.indexOf("x = 1");
  const on = toggleQuote(text, at, at);
  assert.equal(on.text, "Өмнөх мөр.\n\n> ```\n> print(1)\n> x = 1\n> ```");
  assert.equal(toggleQuote(on.text, on.start, on.end).text, text);
});

test("жагсаалтын зүйл доторх ишлэл ишлэх, арилгахад хадгалагдана (#384)", () => {
  const text = "- нэг\n\n  > ишлэл\n- хоёр";
  const on = toggleQuote(text, 0, text.length);
  assert.equal(on.text, "> - нэг\n>\n>   > ишлэл\n> - хоёр");
  assert.equal(toggleQuote(on.text, 0, on.text.length).text, text);
});

const MATH = "Томьёо:\n\n$$\nx^2 + y^2\n$$\n\nДараа.";

test("томьёоны блок дотор хуудас таслах, хүснэгт блокийн доор орно (#385)", () => {
  const at = MATH.indexOf("x^2");
  const head = "Томьёо:\n\n$$\nx^2 + y^2\n$$\n\n";
  assert.equal(insertPageBreak(MATH, at).text, head + "\\newpage\n\nДараа.");
  assert.ok(insertTable(MATH, at).text.startsWith(head + "::: {"));
  const quoted = MATH.replace(/^/gm, "> ");
  const end = quoted.lastIndexOf("> $$") + 4;
  assert.equal(
    insertPageBreak(quoted, quoted.indexOf("x^2")).text.slice(0, end + 12),
    quoted.slice(0, end) + "\n\n\\newpage\n\n",
  );
});

test("томьёоны блокийн мөрүүдийг жагсаалт, гарчиг болгохгүй (#386)", () => {
  const n = MATH.length;
  const block = "\n\n$$\nx^2 + y^2\n$$\n\n";
  assert.equal(
    toggleList(MATH, 0, n, false).text,
    "- Томьёо:" + block + "- Дараа.",
  );
  assert.equal(
    toggleList(MATH, 0, n, true).text,
    "1. Томьёо:" + block + "2. Дараа.",
  );
  assert.equal(
    toggleHeading(MATH, 0, n, 1).text,
    "# Томьёо:" + block + "# Дараа.",
  );
  const at = MATH.indexOf("x^2");
  assert.equal(
    toggleQuote(MATH, at, at).text,
    "Томьёо:\n\n> $$\n> x^2 + y^2\n> $$\n\nДараа.",
  );
});

test("alignment ignores div examples nested inside code fences", () => {
  const example = ["```md", "::: {.center}", "Example", ":::", "```"].join(
    "\n",
  );
  const at = example.indexOf("Example");
  assert.equal(alignAt(example, at), null);
  assert.equal(
    toggleAlign(example, at, at, "right").text,
    "::: {.right}\n" + example + "\n:::",
  );
});
test("case cycling includes combining marks when finding a word at the caret", () => {
  const word = "мо\u0301нгол";
  assert.equal(cycleCase(word, 4, 4).text, word.toUpperCase());
});
test("Enter in a later row of a table without exterior pipes preserves the next row", () => {
  const text = ["A | B", "--- | ---", "a | b", "c | d", "e | f"].join("\n");
  const at = text.indexOf("d") + 1;
  assert.equal(caretInTable(text, at), true);
  assert.equal(enterInsert(text, at), "\n");
});

test("heading on a leading empty line preserves the number of lines", () => {
  assert.equal(toggleHeading("\nBody", 0, 0, 1).text, "\nBody");
});

test("Italic preserves arithmetic inside literal code and surrounding prose", async () => {
  const { parse, toHtml } = await import("../src/markdown.ts");
  const source = "Area is `2 * 3 * 4`.";
  const edit = toggleWrap(source, 0, source.length, "*");
  assert.equal(edit.text, "*" + source + "*");
  assert.match(
    toHtml(parse(edit.text)),
    /<em>Area is <code>2 \* 3 \* 4<\/code>\.<\/em>/,
  );
  const prose = "Area is 2 * 3 * 4.";
  const proseEdit = toggleWrap(prose, 0, prose.length, "*");
  assert.equal(proseEdit.text, "*" + prose + "*");
  assert.ok(toHtml(parse(proseEdit.text)).includes("<em>" + prose + "</em>"));
});

test("formatting text with a literal pipe only affects its selected table cells", () => {
  const cell = String.raw`east\|west`;
  const row = "| " + cell + " | next |";
  const start = row.indexOf(cell);
  const bold = toggleWrap(row, start, start + cell.length, "**");
  assert.equal(bold.text, "| **" + cell + "** | next |");
  assert.equal(toggleWrap(bold.text, bold.start, bold.end, "**").text, row);

  const code = "| `x|y` | next |";
  assert.equal(
    toggleWrap(code, 0, code.length, "**").text,
    "| **`x|y`** | **next** |",
  );
  assert.equal(
    toggleWrap(row, 0, row.length, "*").text,
    "| *" + cell + "* | *next* |",
  );
});
