import { cycleCase } from "../src/mdbar/mdcase.ts";
import { strict as assert } from "node:assert";
import { test } from "node:test";

import {
  headingDepthAt,
  toggleHeading,
  toggleList,
  toggleWrap,
  enterInsert,
  toggleQuote,
} from "../src/mdbar/mdedit.ts";
import { caretInTable } from "../src/mdbar/mdcontext.ts";
import { minimalDiff } from "../src/core/textdiff.ts";
import {
  imageSizeAt,
  insertImage,
  insertPageBreak,
  insertTable,
  setImageSize,
  wrapLink,
} from "../src/mdbar/mdinsert.ts";
import {
  alignAt,
  insertSignature,
  toggleAlign,
  type AlignKind,
} from "../src/mdbar/mdalign.ts";

function at(marked: string): { text: string; start: number; end: number } {
  const start = marked.indexOf("|");
  const rest = marked.slice(0, start) + marked.slice(start + 1);
  const end = rest.indexOf("|");
  return end < 0
    ? { text: rest, start, end: start }
    : { text: rest.slice(0, end) + rest.slice(end + 1), start, end };
}

function show(e: { text: string; start: number; end: number }): string {
  return e.start === e.end
    ? e.text.slice(0, e.start) + "|" + e.text.slice(e.start)
    : e.text.slice(0, e.start) +
        "|" +
        e.text.slice(e.start, e.end) +
        "|" +
        e.text.slice(e.end);
}

function wrap(marked: string, marker: string): string {
  const { text, start, end } = at(marked);
  return show(toggleWrap(text, start, end, marker));
}

function heading(marked: string, depth: 1 | 2 | 3): string {
  const { text, start, end } = at(marked);
  return show(toggleHeading(text, start, end, depth));
}

function list(marked: string, ordered: boolean): string {
  const { text, start, end } = at(marked);
  return show(toggleList(text, start, end, ordered));
}

test("тэмдэглэсэн үгийг тодруулна", () => {
  assert.equal(wrap("энэ |үг| тод", "**"), "энэ **|үг|** тод");
});

test("гадна талын маркерыг тайлна", () => {
  assert.equal(wrap("энэ **|үг|** тод", "**"), "энэ |үг| тод");
});

test("дотор талын маркерыг тайлна", () => {
  assert.equal(wrap("энэ |**үг**| тод", "**"), "энэ |үг| тод");
});

test("тэмдэглэлийн захын зайг гадуур үлдээнэ", () => {
  assert.equal(wrap("энэ |үг |тод", "**"), "энэ **|үг|** тод");
});

test("хоосон тэмдэглэлд хос маркер оруулна", () => {
  assert.equal(wrap("энэ | тод", "**"), "энэ **|** тод");
});

test("хоосон тэмдэглэл маркерын дунд байвал тайлна", () => {
  assert.equal(wrap("энэ **|** тод", "**"), "энэ | тод");
});

test("налуу нь тодын маркерыг хазахгүй", () => {
  assert.equal(wrap("энэ **|үг|** тод", "*"), "энэ ***|үг|*** тод");
});

test("олон үгийг нэг дор хүрээлнэ", () => {
  assert.equal(wrap("|энэ бол| тод", "**"), "**|энэ бол|** тод");
});

test("налуу маркер тусад нь ажиллана", () => {
  assert.equal(wrap("энэ |үг| налуу", "*"), "энэ *|үг|* налуу");
  assert.equal(wrap("энэ *|үг|* налуу", "*"), "энэ |үг| налуу");
});

test("доголыг гарчиг болгоно", () => {
  assert.equal(heading("Оршил|", 1), "# Оршил|");
});

test("гарчгийн төвшнийг солино", () => {
  assert.equal(heading("# Оршил|", 2), "## Оршил|");
});

test("ижил төвшин дахин дарахад гарчиг арилна", () => {
  assert.equal(heading("# Оршил|", 1), "Оршил|");
});

test("гарчиг болгоход жагсаалтын тэмдэглэгээ арилна", () => {
  assert.equal(heading("- Оршил|", 1), "# Оршил|");
});

test("олон мөрөнд нэг дор үйлчилнэ", () => {
  assert.equal(heading("|Нэг\nХоёр|", 2), "|## Нэг\n## Хоёр|");
});

test("хоосон мөрийг алгасна", () => {
  assert.equal(heading("|Нэг\n\nХоёр|", 1), "|# Нэг\n\n# Хоёр|");
});

test("бүх мөр ижил төвшинтэй бол бүгдээс нь авна", () => {
  assert.equal(heading("|## Нэг\n## Хоёр|", 2), "|Нэг\nХоёр|");
});

test("зарим мөр өөр төвшинтэй бол бүгдийг тэгшитгэнэ", () => {
  assert.equal(heading("|# Нэг\nХоёр|", 2), "|## Нэг\n## Хоёр|");
});

test("угтварын дотор байсан заагч угтварын ард гарна", () => {
  const { text, start, end } = at("#| Оршил");
  const e = toggleHeading(text, start, end, 3);
  assert.equal(e.text, "### Оршил");
  assert.equal(e.start, 4);
});

test("сүүлийн мөрөнд үйлчлэхэд өмнөх мөр хөндөгдөхгүй", () => {
  assert.equal(heading("Эхний мөр\nХоёр|", 1), "Эхний мөр\n# Хоёр|");
});

test("цэгт жагсаалт болгоно", () => {
  assert.equal(list("Нэг|", false), "- Нэг|");
});

test("дугаарласан жагсаалт дараалан дугаарлана", () => {
  assert.equal(list("|Нэг\nХоёр\nГурав|", true), "|1. Нэг\n2. Хоёр\n3. Гурав|");
});

test("ижил төрөл дахин дарахад жагсаалт арилна", () => {
  assert.equal(list("|- Нэг\n- Хоёр|", false), "|Нэг\nХоёр|");
});

test("цэгтэй жагсаалтаас дугаарласан уруу шилжинэ", () => {
  assert.equal(list("|- Нэг\n- Хоёр|", true), "|1. Нэг\n2. Хоёр|");
});

test("дугаарлалт хоосон мөрийг тоолохгүй", () => {
  assert.equal(list("|Нэг\n\nХоёр|", true), "|1. Нэг\n\n2. Хоёр|");
});

test("гарчгийн төвшнийг заана", () => {
  assert.equal(headingDepthAt("## Оршил", 4), 2);
  assert.equal(headingDepthAt("Оршил", 2), 0);
  assert.equal(headingDepthAt("#Оршил", 3), 0);
});

test("олон мөрт зөв мөрийг үзнэ", () => {
  const text = "# Нэг\nэнгийн\n### Гурав";
  assert.equal(headingDepthAt(text, 0), 1);
  assert.equal(headingDepthAt(text, 8), 0);
  assert.equal(headingDepthAt(text, 16), 3);
});

function ins(marked: string): string {
  const start = marked.indexOf("\u2038");
  return enterInsert(marked.slice(0, start) + marked.slice(start + 1), start);
}

test("ердийн доголд хоёр мөр оруулна", () => {
  assert.equal(ins("Хүндэт захирал аа,\u2038"), "\n\n");
});

test("мөрийн дунд ч хоёр мөр", () => {
  assert.equal(ins("Эхний өгүүлбэр.\u2038 Хоёр дахь."), "\n\n");
});

test("хоосон мөрөнд нэг мөр", () => {
  assert.equal(ins("Догол\n\u2038"), "\n");
});

test("зөвхөн зайтай мөрөнд нэг мөр", () => {
  assert.equal(ins("Догол\n   \u2038"), "\n");
});

test("цэгт жагсаалтад нэг мөр", () => {
  assert.equal(ins("- Нэг дэх зүйл\u2038"), "\n");
});

test("дугаарласан жагсаалтад нэг мөр", () => {
  assert.equal(ins("1. Нэг дэх зүйл\u2038"), "\n");
});

test("ухарсан жагсаалтад нэг мөр", () => {
  assert.equal(ins("  - Дэд зүйл\u2038"), "\n");
});

test("ишлэлд нэг мөр", () => {
  assert.equal(ins("> Иш татсан үг\u2038"), "\n");
});

test("хүснэгтийн сүүлийн эгнээнд нэг мөр", () => {
  assert.equal(ins("| a | b |\n|---|---|\n| 1 | 2 |\u2038"), "\n");
});

test("хүснэгтийн толгойн мөрөнд нэг мөр", () => {
  assert.equal(ins("| a | b |\u2038\n|---|---|"), "\n");
});

test("шугамгүй хүснэгтийн эгнээнд нэг мөр", () => {
  assert.equal(ins("a | b\u2038\n---|---"), "\n");
});

test("хоолойтой ердийн өгүүлбэрт хоёр мөр", () => {
  assert.equal(ins("Сонголт нь тийм | үгүй хоёр байна\u2038"), "\n\n");
});

test("кодын хашлаганд нэг мөр", () => {
  assert.equal(ins("```\nconst a = 1;\u2038\n```"), "\n");
});

test("хашлагын гадна хоёр мөр", () => {
  assert.equal(ins("```\nкод\n```\n\nДараах догол\u2038"), "\n\n");
});

test("томьёоны $$ нээлтийн дараа нэг мөр", () => {
  assert.equal(ins("Тэмдэглэл\n\n$$\u2038"), "\n");
});

test("томьёоны дотор нэг мөр", () => {
  assert.equal(ins("$$\nE = mc^2\u2038"), "\n");
  assert.equal(ins("\\[\nE = mc^2\u2038"), "\n");
});

test("хаагдаагүй томьёо хоосон мөрөөр тасарна", () => {
  assert.equal(ins("$$\nx\n\nДогол\u2038"), "\n\n");
});

test("томьёоны мөрийн эхэнд нэг мөр", () => {
  assert.equal(ins("$$\n\u2038E = mc^2\n$$"), "\n");
});

test("хаагдсан томьёоны дараа хоёр мөр", () => {
  assert.equal(ins("$$\nE = mc^2\n$$\n\nДогол\u2038"), "\n\n");
  assert.equal(ins("$$x$$ гэж\u2038"), "\n\n");
});

test("гарчгийн дараа хоёр мөр", () => {
  assert.equal(ins("# Оршил\u2038"), "\n\n");
});

test("ижил бичвэрт өөрчлөлт байхгүй", () => {
  assert.equal(minimalDiff("нэг", "нэг"), null);
});

test("оруулга", () => {
  assert.deepEqual(minimalDiff("энэ үг", "энэ тод үг"), {
    from: 4,
    to: 4,
    insert: "тод ",
  });
});

test("устгалт", () => {
  assert.deepEqual(minimalDiff("энэ тод үг", "энэ үг"), {
    from: 4,
    to: 8,
    insert: "",
  });
});

test("орлуулга", () => {
  assert.deepEqual(minimalDiff("# Оршил", "### Оршил"), {
    from: 1,
    to: 1,
    insert: "##",
  });
});

test("давхацсан төгсгөл", () => {
  assert.deepEqual(minimalDiff("аа", "ааа"), { from: 2, to: 2, insert: "а" });
});

test("бүхэлдээ өөр", () => {
  assert.deepEqual(minimalDiff("нэг", "хоёр"), {
    from: 0,
    to: 3,
    insert: "хоёр",
  });
});

test("хоосноос эхлэх", () => {
  assert.deepEqual(minimalDiff("", "шинэ"), { from: 0, to: 0, insert: "шинэ" });
});

test("доголыг ишлэл болгоно", () => {
  const { text, start, end } = at("Иш татсан үг|");
  assert.equal(show(toggleQuote(text, start, end)), "> Иш татсан үг|");
});

test("ишлэлийг буцаана", () => {
  const { text, start, end } = at("> Иш татсан үг|");
  assert.equal(show(toggleQuote(text, start, end)), "Иш татсан үг|");
});

test("олон мөрийг нэг дор ишилнэ", () => {
  const { text, start, end } = at("|Нэг\nХоёр|");
  assert.equal(show(toggleQuote(text, start, end)), "|> Нэг\n> Хоёр|");
});

test("зарим мөр ишлэлгүй бол бүгдийг ишилнэ", () => {
  const { text, start, end } = at("|> Нэг\nХоёр|");
  assert.equal(show(toggleQuote(text, start, end)), "|> Нэг\n> Хоёр|");
});

test("тэмдэглэсэн үгийг холбоосын нэр болгоно", () => {
  const { text, start, end } = at("энэ |нэр| холбоос");
  const e = wrapLink(text, start, end);
  assert.equal(e.text, "энэ [нэр]() холбоос");
  assert.equal(e.start, 10);
  assert.equal(e.end, 10);
});

test("тэмдэглэсэн хаягийг хаягийн байранд тавина", () => {
  const { text, start, end } = at("|https://bichig.dev|");
  const e = wrapLink(text, start, end);
  assert.equal(e.text, "[](https://bichig.dev)");
  assert.equal(e.start, 1);
});

test("хоосон тэмдэглэлд араг яс оруулна", () => {
  const { text, start, end } = at("энэ |");
  const e = wrapLink(text, start, end);
  assert.equal(e.text, "энэ []()");
  assert.equal(e.start, 5);
});

test("хоосон мөрөнд хүснэгт оруулна", () => {
  const e = insertTable("", 0);
  assert.equal(
    e.text,
    '::: {width="100%" .grid}\n| Багана 1 | Багана 2 |\n| --- | --- |\n|     |     |\n:::',
  );
  assert.equal(e.text.slice(e.start, e.end), "Багана 1");
});

test("бичвэртэй мөрийн ард хоосон мөр үлдээнэ", () => {
  const e = insertTable("Догол", 5);
  assert.equal(
    e.text.startsWith('Догол\n\n::: {width="100%" .grid}\n| Багана 1'),
    true,
  );
  assert.equal(e.text.slice(e.start, e.end), "Багана 1");
});

test("оруулсан хүснэгт задлан шинжлэгдэнэ", async () => {
  const { parse } = await import("../src/markdown.ts");
  const e = insertTable("Догол", 5);
  const kinds = parse(e.text).map((b) => b.type);
  assert.deepEqual(kinds, ["paragraph", "div"]);
  const div = parse(e.text)[1] as {
    keys: Record<string, string>;
    children: { type: string }[];
  };
  assert.equal(div.keys["width"], "100%");
  assert.deepEqual(
    div.children.map((b) => b.type),
    ["table"],
  );
});

test("тод, налуу ээлжлэн дарахад од хуримтлагдахгүй", () => {
  let text = "энэ үг тод";
  let start = 4;
  let end = 6;
  for (const marker of ["**", "*", "**", "*", "**", "*", "**", "*"]) {
    const e = toggleWrap(text, start, end, marker);
    text = e.text;
    start = e.start;
    end = e.end;
    assert.equal(text.slice(start, end), "үг");
    assert.equal(/\*{4,}/.test(text), false, text);
  }
  assert.equal(text, "энэ үг тод");
});

test("тодыг налуу болгож нэмнэ", () => {
  const e = toggleWrap("энэ **үг** тод", 6, 8, "*");
  assert.equal(e.text, "энэ ***үг*** тод");
});

test("аль алинаас нь тодыг авна", () => {
  const e = toggleWrap("энэ ***үг*** тод", 7, 9, "**");
  assert.equal(e.text, "энэ *үг* тод");
});

test("аль алинаас нь налууг авна", () => {
  const e = toggleWrap("энэ ***үг*** тод", 7, 9, "*");
  assert.equal(e.text, "энэ **үг** тод");
});

test("дарж зурахыг тайлна", () => {
  const e = toggleWrap("энэ ~~үг~~ тод", 6, 8, "~~");
  assert.equal(e.text, "энэ үг тод");
});

test("кодыг тайлна", () => {
  const e = toggleWrap("энэ `үг` тод", 5, 7, "`");
  assert.equal(e.text, "энэ үг тод");
});

test("үсгийн хэлбэрийг ээлжлэх: жижиг, том, эхний том", () => {
  let e = { text: "өргөдөл гаргах нь", start: 0, end: 17 };
  e = cycleCase(e.text, e.start, e.end);
  assert.equal(e.text, "ӨРГӨДӨЛ ГАРГАХ НЬ");
  e = cycleCase(e.text, e.start, e.end);
  assert.equal(e.text, "Өргөдөл Гаргах Нь");
  e = cycleCase(e.text, e.start, e.end);
  assert.equal(e.text, "өргөдөл гаргах нь");
  assert.equal(e.text.slice(e.start, e.end), "өргөдөл гаргах нь");
});

test("сонголтгүй бол курсор дээрх үгийг хөрвүүлнэ", () => {
  const e = cycleCase("энэ үгийг солино", 6, 6);
  assert.equal(e.text, "энэ ҮГИЙГ солино");
  assert.equal(e.text.slice(e.start, e.end), "ҮГИЙГ");
});

function align(marked: string, kind: AlignKind): string {
  const { text, start, end } = at(marked);
  return show(toggleAlign(text, start, end, kind));
}

test("зэрэгцүүлэх товч курсортой доголыг div-ээр бүрхэнэ", () => {
  assert.equal(
    align("Өмнө\n\nНэг\nХо|ёр\n\nДараа", "left"),
    "Өмнө\n\n::: {.left}\nНэг\nХо|ёр\n:::\n\nДараа",
  );
  assert.equal(align("|Нэг", "right"), "::: {.right}\n|Нэг\n:::");
  assert.equal(align("Нэг|", "center"), "::: {.center}\nНэг|\n:::");
});

test("хоосон мөрөнд зэрэгцүүлэхэд нээх, хаах тэмдэг зөв дарааллаар орно", () => {
  assert.equal(
    align("Эхний мөр.\n\n|", "center"),
    "Эхний мөр.\n\n::: {.center}\n|\n:::",
  );
  assert.equal(align("|", "right"), "::: {.right}\n|\n:::");
});

test("зэрэгцүүлэх товч сонгосон хэдэн доголыг нэг div-ээр бүрхэнэ", () => {
  assert.equal(
    align("|Нэг\n\nХоёр|", "center"),
    "::: {.center}\n|Нэг\n\nХоёр|\n:::",
  );
});

test("ижил товчийг дахин дарвал div арилна", () => {
  assert.equal(
    align("А\n\n::: {.left}\nНэ|г\n:::\n\nБ", "left"),
    "А\n\nНэ|г\n\nБ",
  );
  assert.equal(align("::: {.right}\nНэг|\n:::", "right"), "Нэг|");
  assert.equal(align(":::right\nНэг|\n:::", "right"), "Нэг|");
});

test("өөр товч дарвал зэрэгцүүлэлтийг сольж, дотоод div-ийг хадгална", () => {
  assert.equal(
    align("::: {.left}\nНэ|г\n:::", "right"),
    "::: {.right}\nНэ|г\n:::",
  );
  assert.equal(
    align("::: {.left}\n::: notes\nН\n:::\n\nХо|ёр\n:::", "center"),
    "::: {.center}\n::: notes\nН\n:::\n\nХо|ёр\n:::",
  );
});

test("зэрэгцүүлэлтгүй div доторх доголыг бүрхэнэ", () => {
  assert.equal(
    align("::: notes\nНэ|г\n:::", "left"),
    "::: notes\n::: {.left}\nНэ|г\n:::\n:::",
  );
});

test("alignAt курсорын байрлах зэрэгцүүлэлтийг олно", () => {
  const text = "А\n\n::: {.center}\nБ\n:::\n\nВ";
  assert.equal(alignAt(text, text.indexOf("Б")), "center");
  assert.equal(alignAt(text, text.indexOf("В")), null);
  assert.equal(alignAt(text, 0), null);
});

test("гарын үсгийн товч signature div-ээр бүрхэж, дахин дарвал арилгана", () => {
  assert.equal(
    align("Захирал: Бат|", "signature"),
    "::: {.signature}\nЗахирал: Бат|\n:::",
  );
  assert.equal(align("::: {.signature}\nБ|\n:::", "signature"), "Б|");
  assert.equal(
    align("::: {.right}\nБ|\n:::", "signature"),
    "::: {.signature}\nБ|\n:::",
  );
});

test("хоосон мөрөнд гарын үсгийн бэлэн хүснэгт оруулж, нэрийг сонгоно", () => {
  const { text, start } = at("Догол.\n|\nДараа");
  const e = insertSignature(text, start, new Date(2026, 8, 28))!;
  assert.equal(
    e.text,
    [
      "Догол.",
      "",
      "::: {.signature}",
      "|                   |            |",
      "| ----------------: | :--------- |",
      "| Өргөдөл гаргасан: | Овог Нэр   |",
      "|       Гарын үсэг: | ____       |",
      "|             Утас: | ____       |",
      "|                   | 2026/09/28 |",
      ":::",
      "",
      "Дараа",
    ].join("\n"),
  );
  assert.equal(e.text.slice(e.start, e.end), "Овог Нэр");
});

test("тексттэй мөр эсвэл div дотор гарын үсгийн хүснэгт оруулахгүй", () => {
  assert.equal(insertSignature("Нэг", 1, new Date()), null);
  assert.equal(insertSignature("::: {.right}\n\n:::", 13, new Date()), null);
});

test("хуудас таслалтыг мөрийн ард хоосон мөрөөр тусгаарлан оруулна", () => {
  const e = insertPageBreak("Өргөдөл\nБие", 3);
  assert.equal(e.text, "Өргөдөл\n\n\\newpage\n\nБие");
  assert.equal(e.start, e.text.indexOf("Бие"));
});

test("хоосон бичвэрт хуудас таслалт оруулна", () => {
  const e = insertPageBreak("", 0);
  assert.equal(e.text, "\\newpage\n\n");
  assert.equal(e.start, e.text.length);
});

test("зургийг тусдаа догол болгон оруулна", () => {
  const e = insertImage("Хавсралт:", 9, "id.jpg");
  assert.equal(e.text, "Хавсралт:\n\n![](id.jpg)\n\n");
  assert.equal(e.start, e.text.length);
});

test("n дахь зургийн хэмжээг өөрчилж, кодын доторхыг тоолохгүй", () => {
  const text = "`![](code.png)` ![](a.png)\n\n![Б](b.png){width=30%} үг";
  const e = setImageSize(text, 1, { width: 55 }, text.length);
  assert.equal(
    e?.text,
    "`![](code.png)` ![](a.png)\n\n![Б](b.png){width=55%} үг",
  );
  assert.equal(e?.start, e!.text.length);
  assert.deepEqual(imageSizeAt(e!.text, 1), { width: 55 });
});

test("эргэлтийг нэмж, 0 болоход шинжийг арилгана", () => {
  const turned = setImageSize("![](a.png)", 0, { rotate: 90 }, 0)!;
  assert.equal(turned.text, "![](a.png){rotate=90}");
  assert.equal(
    setImageSize(turned.text, 0, { rotate: 0 }, 0)!.text,
    "![](a.png)",
  );
  assert.equal(setImageSize("![](a.png)", 3, { width: 10 }, 0), null);
});

test("олон мөрт жагсаалтын мөр бүрийг тусад нь тодруулна", () => {
  assert.equal(
    wrap("|- Нэгдүгээр мөр\n- Хоёрдугаар мөр|", "**"),
    "- **|Нэгдүгээр мөр**\n- **Хоёрдугаар мөр|**",
  );
  assert.equal(
    wrap("- **|Нэгдүгээр мөр**\n- **Хоёрдугаар мөр|**", "**"),
    "- |Нэгдүгээр мөр\n- Хоёрдугаар мөр|",
  );
});

test("олон мөрт гарчиг, хоосон мөр, хэсэгчлэн тодотголтой", () => {
  assert.equal(
    wrap("|## Гарчиг\n\n1. **Нэг**\n> Ишлэл|", "**"),
    "## **|Гарчиг**\n\n1. **Нэг**\n> **Ишлэл|**",
  );
  assert.equal(
    wrap("- Нэг|дүгээр\n- Хоёр|дугаар", "*"),
    "- Нэг*|дүгээр*\n- *Хоёр|*дугаар",
  );
});

test("олон мөрт зөвхөн тэмдэглэгээ сонгосон бол өөрчлөхгүй", () => {
  assert.equal(wrap("|## \n- |", "**"), "|## \n-| ");
});

test("caretInTable: хүснэгтийн мөрийг таньж, энгийн мөрийг алгасна", () => {
  const text = "Догол | биш\n\n| а | б |\n|---|---|\n1 | 2\n\nТөгсгөл";
  assert.equal(caretInTable(text, text.indexOf("биш")), false);
  assert.equal(caretInTable(text, text.indexOf("| а")), true);
  assert.equal(caretInTable(text, text.indexOf("1 | 2")), true);
  assert.equal(caretInTable(text, text.indexOf("Төгсгөл")), false);
});

test("нэг үсгийн хэлбэр том, жижгээр ээлжилнэ", () => {
  let e = cycleCase("а б в", 0, 1);
  assert.equal(e.text, "А б в");
  e = cycleCase(e.text, e.start, e.end);
  assert.equal(e.text, "а б в");
  e = cycleCase(e.text, e.start, e.end);
  assert.equal(e.text, "А б в");
});

test("эхэн, төгсгөлдөө тод үгтэй мөрийг бүхэлд нь тодруулна", () => {
  assert.equal(wrap("|**Сайн** байна **уу**|", "**"), "**|Сайн байна уу|**");
  assert.equal(wrap("**|Сайн байна уу|**", "**"), "|Сайн байна уу|");
});

test("тод үгсийн дотрох сонголтыг бүхэлд нь тодруулна", () => {
  assert.equal(wrap("**|Сайн** байна **уу|**", "**"), "**|Сайн байна уу|**");
});

test("олон мөрөнд холимог тодыг бүхэлд нь тодруулна", () => {
  assert.equal(
    wrap("|**Сайн** байна **уу**\nдахин|", "**"),
    "**|Сайн байна уу**\n**дахин|**",
  );
});

test("эхэн, төгсгөлдөө налуу үгтэй мөрийг бүхэлд нь налуу болгоно", () => {
  assert.equal(wrap("|*Сайн* байна *уу*|", "*"), "*|Сайн байна уу|*");
  assert.equal(wrap("|*Сайн **маш** сайн*|", "*"), "|Сайн **маш** сайн|");
});

test("доголтой жагсаалтын тэмдгийг арилгаж, доголыг үлдээнэ", () => {
  assert.equal(
    list("- нэг\n|  - хоёр\n  - гурав|", false),
    "- нэг\n|  хоёр\n  гурав|",
  );
  assert.equal(
    list("|- нэг\n  - хоёр\n  - гурав|", false),
    "|нэг\n  хоёр\n  гурав|",
  );
});

test("доголтой мөрийг жагсаалт болгоход тэмдгийг доголын ард тавина", () => {
  assert.equal(
    list("|- нэг\n  - хоёр\n  - гурав\n- дөрөв|", true),
    "|1. нэг\n  1. хоёр\n  2. гурав\n2. дөрөв|",
  );
});

test("toggleHeading: ишлэл мөрөнд «>» тэмдгийг хадгалж гарчиг болгоно (#349)", () => {
  const e = toggleHeading("> Ишлэл мөр", 3, 3, 1);
  assert.equal(e.text, "> # Ишлэл мөр");
  assert.equal(headingDepthAt(e.text, 5), 1);
  assert.equal(toggleHeading(e.text, 5, 5, 1).text, "> Ишлэл мөр");
});

test("toggleAlign: гарчгийг доорх догол мөрөөс тусад нь голлуулна (#350)", () => {
  const text = "## Шалтгаан\nЭнгийн догол мөр.";
  assert.equal(
    toggleAlign(text, 3, 3, "center").text,
    "::: {.center}\n## Шалтгаан\n:::\nЭнгийн догол мөр.",
  );
  assert.equal(
    toggleAlign(text, 15, 15, "center").text,
    "## Шалтгаан\n::: {.center}\nЭнгийн догол мөр.\n:::",
  );
});

test("toggleAlign: кодын блок доторх мөрөнд зөвхөн блокийг голлуулна (#350)", () => {
  const text = "Өмнөх\n```\nкод\n```\nДараах";
  assert.equal(
    toggleAlign(text, 11, 11, "center").text,
    "Өмнөх\n::: {.center}\n```\nкод\n```\n:::\nДараах",
  );
});

test("insertTable: байгаа хүснэгт дотор шинэ хүснэгтийг доор нь оруулна (#351)", () => {
  const table = "| Нэр | Нас |\n| --- | --- |\n| Бат | 20 |";
  for (const caret of [2, 16, 30]) {
    const e = insertTable(table, caret);
    assert.ok(e.text.startsWith(table + "\n\n::: {"), String(caret));
  }
  const grid = '::: {width="100%" .grid}\n' + table + "\n:::\nДараа";
  const e = insertTable(grid, 30);
  assert.ok(e.text.startsWith(grid.slice(0, -6) + "\n\n::: {"));
  assert.ok(e.text.endsWith("\n:::\n\nДараа"));
});

test("setImageSize: хаалт агуулсан файлын нэрийг эвдэхгүй", () => {
  const text = "![](figure(1).png)";
  const e = setImageSize(text, 0, { rotate: 90 }, 0);
  assert.equal(e?.text, "![](figure(1).png){rotate=90}");
});

test("setImageSize: олон мөртэй тайлбартай зургийг алгасахгүй (#408)", () => {
  const text =
    "![Эхний зургийн урт\nтайлбар](улаан.png)\n\n![Хоёр дахь](улаан.png)";
  const first = setImageSize(text, 0, { rotate: 90 }, 0)!;
  assert.equal(
    first.text,
    "![Эхний зургийн урт\nтайлбар](улаан.png){rotate=90}\n\n![Хоёр дахь](улаан.png)",
  );
  const second = setImageSize(text, 1, { rotate: 90 }, 0)!;
  assert.equal(
    second.text,
    "![Эхний зургийн урт\nтайлбар](улаан.png)\n\n![Хоёр дахь](улаан.png){rotate=90}",
  );
  assert.equal(setImageSize("![а\n\nб](x.png)", 0, { rotate: 90 }, 0), null);
});
