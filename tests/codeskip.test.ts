import assert from "node:assert/strict";
import { test } from "node:test";

import { fencedCode, inRanges, skipRanges } from "../src/spell/codeskip.ts";
import { hasTexSyntax, looksLatex } from "../src/spell/texskip.ts";
import { codeRanges, mergeRanges } from "../src/spell/skipranges.ts";

test("a percent sign inside inline TeX verbatim leaves following prose checkable", () => {
  const text = String.raw`\begin{document}
Type \verb|10%| then correct this sentense. % actual comment
\end{document}`;
  const ranges = skipRanges(text, { latex: true });
  assert.ok(inRanges(ranges, text.indexOf("10%")));
  assert.ok(inRanges(ranges, text.indexOf("actual comment")));
  assert.equal(inRanges(ranges, text.indexOf("sentense")), false);
});

function skipped(text: string, word: string): boolean {
  return inRanges(codeRanges(text), text.indexOf(word));
}

test("returns nothing for plain prose", () => {
  assert.deepEqual(codeRanges("Энэ бол энгийн бичвэр."), []);
});

test("skips a fenced block", () => {
  const text = "Өмнөх мөр.\n```js\nconst foo = bar;\n```\nДараах мөр.";

  assert.ok(skipped(text, "const"));
  assert.ok(skipped(text, "foo"));
  assert.ok(!skipped(text, "Өмнөх"));
  assert.ok(!skipped(text, "Дараах"));
});

test("skips a tilde fence", () => {
  const text = "Мөр.\n~~~\nnpm install\n~~~\nТөгсгөл.";

  assert.ok(skipped(text, "install"));
  assert.ok(!skipped(text, "Төгсгөл"));
});

test("an unterminated fence does not hide the rest of the text", () => {
  const text = "Алдааа угг байна.\n\n~~~~~~~~~~\n\nДараагийн мөр алдаааа.";

  assert.ok(!skipped(text, "Дараагийн"));
  assert.ok(!skipped(text, "алдаааа"));
  assert.ok(!skipped("Мөр.\n```\nnpm run build", "build"));
});

test("does not treat a longer fence as a different marker", () => {
  const text = "a\n````\ncode here\n````\nb";
  assert.ok(skipped(text, "code"));
  assert.ok(!skipped(text, "b"));
});

test("skips inline code", () => {
  const text = "Энд `npm install` гэж бичнэ.";

  assert.ok(skipped(text, "npm"));
  assert.ok(skipped(text, "install"));
  assert.ok(!skipped(text, "Энд"));
  assert.ok(!skipped(text, "бичнэ"));
});

test("matches double backtick delimiters", () => {
  const text = "Тэмдэг ``a ` b`` дотор.";

  assert.ok(skipped(text, "a `"));
  assert.ok(!skipped(text, "дотор"));
});

test("leaves an unmatched backtick alone", () => {
  const text = "Энэ ` ганц тэмдэг байна.";
  assert.ok(!skipped(text, "ганц"));
});

test("does not let inline code cross a blank line", () => {
  const text = "Эхлэл `нээсэн\n\nхоёрдугаар` мөр.";
  assert.ok(!skipped(text, "хоёрдугаар"));
});

test("skips html code elements", () => {
  const text =
    "Үзүүлбэр <code>getElementById</code> ба <pre>npm test</pre> дуусав.";

  assert.ok(skipped(text, "getElementById"));
  assert.ok(skipped(text, "npm"));
  assert.ok(!skipped(text, "Үзүүлбэр"));
  assert.ok(!skipped(text, "дуусав"));
});

test("merges touching ranges", () => {
  assert.deepEqual(
    mergeRanges([
      { start: 0, end: 5 },
      { start: 3, end: 9 },
      { start: 20, end: 25 },
    ]),
    [
      { start: 0, end: 9 },
      { start: 20, end: 25 },
    ],
  );
});

test("binary search reports membership correctly", () => {
  const ranges = [
    { start: 10, end: 20 },
    { start: 40, end: 45 },
  ];

  assert.ok(!inRanges(ranges, 9));
  assert.ok(inRanges(ranges, 10));
  assert.ok(inRanges(ranges, 19));
  assert.ok(!inRanges(ranges, 20));
  assert.ok(inRanges(ranges, 44));
  assert.ok(!inRanges(ranges, 100));
});

test("an indented paragraph is not treated as code", () => {
  const text = "Энгийн мөр.\n    Догол мөр эхэлсэн бичвэр.";
  assert.ok(!skipped(text, "Догол"));
});

test("skips a markdown link target but keeps the label", () => {
  const text =
    "Толь нь [Hunspell](http://hunspell.github.io) дээр тулгуурлана.";
  const ranges = skipRanges(text);

  assert.ok(inRanges(ranges, text.indexOf("hunspell.github")));
  assert.ok(!inRanges(ranges, text.indexOf("Hunspell")));
  assert.ok(!inRanges(ranges, text.indexOf("Толь")));
  assert.ok(!inRanges(ranges, text.indexOf("тулгуурлана")));
});

test("keeps label words that also appear in the url", () => {
  const text =
    "[LibreOffice extensions](https://extensions.libreoffice.org/en/show/1980)";
  const ranges = skipRanges(text);

  assert.ok(!inRanges(ranges, text.indexOf("extensions")));
  assert.ok(inRanges(ranges, text.indexOf("extensions.libreoffice")));
  assert.ok(inRanges(ranges, text.indexOf("libreoffice.org")));
});

test("skips a relative link target", () => {
  const text = "Заавар [энд](./docs/hunspell-guide.md) байна.";
  const ranges = skipRanges(text);

  assert.ok(inRanges(ranges, text.indexOf("docs")));
  assert.ok(!inRanges(ranges, text.indexOf("энд")));
  assert.ok(!inRanges(ranges, text.indexOf("байна")));
});

test("skips bare urls, www hosts and autolinks", () => {
  const text =
    "Үз https://zuv.bichig.dev/core/ бас www.bichig.dev мөн <https://a.example.org/x>.";
  const ranges = skipRanges(text);

  assert.ok(inRanges(ranges, text.indexOf("zuv")));
  assert.ok(inRanges(ranges, text.indexOf("www.bichig")));
  assert.ok(inRanges(ranges, text.indexOf("a.example")));
  assert.ok(!inRanges(ranges, text.indexOf("Үз")));
  assert.ok(!inRanges(ranges, text.indexOf("бас")));
  assert.ok(!inRanges(ranges, text.indexOf("мөн")));
});

test("skips an email address", () => {
  const text = "Холбоо барих: bataa@example.com хаягаар.";
  const ranges = skipRanges(text);

  assert.ok(inRanges(ranges, text.indexOf("bataa@")));
  assert.ok(!inRanges(ranges, text.indexOf("Холбоо")));
  assert.ok(!inRanges(ranges, text.indexOf("хаягаар")));
});

test("skips a reference definition target but keeps its title", () => {
  const text = '[toli]: https://zuv.bichig.dev/book/ "Монгол толь"';
  const ranges = skipRanges(text);

  assert.ok(inRanges(ranges, text.indexOf("zuv")));
  assert.ok(!inRanges(ranges, text.indexOf("Монгол")));
});

test("leaves ordinary sentences with brackets alone", () => {
  const text = "Тэр (2026 онд) ирсэн бөгөөд [тэмдэглэл] үлдээв.";
  assert.deepEqual(skipRanges(text), []);
});

test("links can be disabled independently of code", () => {
  const text = "Үз https://a.example.org/x бас `npm run build` гэж.";

  const codeOnly = skipRanges(text, { links: false });
  assert.ok(!inRanges(codeOnly, text.indexOf("a.example")));
  assert.ok(inRanges(codeOnly, text.indexOf("npm")));

  const linksOnly = skipRanges(text, { code: false });
  assert.ok(inRanges(linksOnly, text.indexOf("a.example")));
  assert.ok(!inRanges(linksOnly, text.indexOf("npm")));
});

test("skips a bare domain written without a scheme", () => {
  const text = "Дэлгэрэнгүйг aldaa.bichig.dev дээрээс үзнэ үү.";
  const ranges = skipRanges(text);

  assert.ok(inRanges(ranges, text.indexOf("aldaa")));
  assert.ok(!inRanges(ranges, text.indexOf("Дэлгэрэнгүйг")));
  assert.ok(!inRanges(ranges, text.indexOf("дээрээс")));
});

test("skips a domain regardless of letter case", () => {
  for (const domain of ["EXAMPLE.COM", "Example.Com", "example.COM"]) {
    const text = "Хаяг " + domain + " байна.";
    const ranges = skipRanges(text);
    assert.ok(inRanges(ranges, text.indexOf(domain)), domain);
    assert.ok(!inRanges(ranges, text.indexOf("байна")), domain);
  }
});

test("skips fenced div attributes", () => {
  const text = '::: {.grid width="60%" row="2cm"}\n| а | б |\n:::';
  const ranges = skipRanges(text);

  assert.ok(inRanges(ranges, text.indexOf("2cm")));
  assert.ok(inRanges(ranges, text.indexOf("grid")));
  assert.ok(!inRanges(ranges, text.indexOf("а |")));
});

test("skips a link label that is itself a domain", () => {
  const text = "Хаяг: [zuv.bichig.dev](https://zuv.bichig.dev/) байна.";
  const ranges = skipRanges(text);

  assert.ok(inRanges(ranges, text.indexOf("zuv")));
  assert.ok(!inRanges(ranges, text.indexOf("Хаяг")));
  assert.ok(!inRanges(ranges, text.indexOf("байна")));
});

test("keeps an ordinary link label that only looks technical", () => {
  const text =
    "[Sublime Text](https://packagecontrol.io/packages/Dictionaries)";
  const ranges = skipRanges(text);

  assert.ok(!inRanges(ranges, text.indexOf("Sublime")));
  assert.ok(!inRanges(ranges, text.indexOf("Text")));
  assert.ok(inRanges(ranges, text.indexOf("packagecontrol")));
});

test("does not treat file names as domains", () => {
  for (const name of [
    "README.md",
    "index.html",
    "style.css",
    "Node.js",
    "mn_MN.aff",
    "main.ts",
    "script.py",
    "build.rs",
    "archive.zip",
    "clip.mov",
    "run.pl",
  ]) {
    const text = "Файл нь " + name + " нэртэй.";
    assert.deepEqual(skipRanges(text), [], name);
  }
});

test("does not treat a missing space after a full stop as a domain", () => {
  const text = "Ажил дууслаа.Дараа нь шалгана.";
  assert.deepEqual(skipRanges(text), []);
});

test("does not treat decimal numbers as domains", () => {
  const text = "Хувилбар 2.5 болон 1.3.3 гарсан.";
  assert.deepEqual(skipRanges(text), []);
});

test("inline code spans lines inside one paragraph, as in the preview", () => {
  const text = "Тэр `тэмдэгт\nДараа` дахин бичив.";
  const ranges = skipRanges(text);

  assert.ok(inRanges(ranges, text.indexOf("тэмдэгт")));
  assert.ok(inRanges(ranges, text.indexOf("Дараа")));
  assert.ok(!inRanges(ranges, text.indexOf("дахин")));
});

test("inline code stops where the preview starts a new block", () => {
  for (const text of [
    "# Гарчиг `код\nДараа` дахин",
    "- нэг `код\n- хоёр` дахин",
    "- нэг `код\n  үргэлжлэл` дахин",
    "өмнө `код\n> ишлэл` дахин",
    "| а `б |\n|---|\n| в` г |",
    "өмнө `код\n```\nблок` дахин\n```",
  ]) {
    const after = text.indexOf("`") + 1;
    assert.ok(!inRanges(codeRanges(text), after), text);
  }
});

test("inline code still works within one line", () => {
  const text = "Эхлээд `npm test` дараа нь `npm run build` ажиллуулна.";
  const ranges = skipRanges(text);

  assert.equal(ranges.length, 2);
  assert.ok(inRanges(ranges, text.indexOf("npm")));
  assert.ok(!inRanges(ranges, text.indexOf("дараа")));
});

test("томьёог алгасна", () => {
  assert.equal(skipped("Томьёо $\\alpha + бета$ энд.", "бета"), true);
  assert.equal(skipped("$$\nгамма\n$$\nдараа", "гамма"), true);
  assert.equal(skipped("$$\nгамма\n$$\nдараа", "дараа"), false);
  assert.equal(skipped("Үнэ 100$ ба 200$ болно.", "ба"), false);
  assert.equal(skipped("Үнэ нь 100$, ашигг нь 20$ байна.", "ашигг"), false);
  assert.equal(skipped("Үнэ $5, ашигг нь 20$ байна.", "ашигг"), false);
  assert.equal(skipped("(50$) ба үнэ 5$.", "үнэ"), false);
  assert.equal(skipped("Хэмжээ $x^2$ байна.", "x"), true);
  assert.equal(skipped("Тэнцэл $a = б$ байна.", "б"), true);
  assert.equal(skipped("Нэр $\\text{хурд}$ гэх.", "хурд"), true);
});

test("\\[ \\] ба томьёоны орчныг алгасна", () => {
  assert.equal(skipped("\\[\nгамма\n\\]\nдараа", "гамма"), true);
  assert.equal(skipped("\\[\nгамма\n\\]\nдараа", "дараа"), false);
  assert.equal(
    skipped("\\begin{align}\nдельта\n\\end{align}\nдараа", "дельта"),
    true,
  );
  assert.equal(skipped("Үг \\[холбоос\\] энд", "холбоос"), false);
});

test("хаагдаагүй томьёо бусад бичвэрийг алгасуулахгүй", () => {
  assert.equal(skipped("$$ хаагдаагүй\n\nдараа", "дараа"), false);
  assert.equal(skipped("\\[1\\] ном\n\nдараа \\]", "дараа"), false);
  assert.equal(skipped("\\[Нэр\\] ном", "Нэр"), false);
});

test("LaTeX командыг алгасаж, бичвэрийн орчны текстийг шалгана", () => {
  const text = "\\begin{itemize}\n\\item Монгол үг\n\\end{itemize}";
  assert.equal(skipped(text, "itemize"), true);
  assert.equal(skipped(text, "item "), true);
  assert.equal(skipped(text, "Монгол"), false);
  assert.equal(skipped("\\begin{verbatim}\nүг\n\\end{verbatim}", "үг"), true);
  assert.equal(skipped("\\begin{pmatrix}\nабв\n\\end{pmatrix}", "абв"), true);
});

test("бусад томьёоны хязгаарлагчийг алгасна", () => {
  assert.equal(skipped("Үг \\(альфа\\) энд", "альфа"), true);
  assert.equal(skipped("Үг \\(альфа\\) энд", "энд"), false);
  assert.equal(skipped("Үг \\begin{math}бета\\end{math} энд", "бета"), true);
  assert.equal(
    skipped("\\begin{displaymath}\nгамма\n\\end{displaymath}", "гамма"),
    true,
  );
});

test("зургийн зам болон шинжийг алгасна", () => {
  const text = "![Лого](logo.png){width=40% rotate=90} үг";
  const ranges = skipRanges(text);
  assert.equal(inRanges(ranges, text.indexOf("logo")), true);
  assert.equal(inRanges(ranges, text.indexOf("rotate")), true);
  assert.equal(inRanges(ranges, text.indexOf("Лого")), false);
  assert.equal(inRanges(ranges, text.indexOf("үг")), false);
});

function texSkipped(text: string, word: string): boolean {
  return inRanges(skipRanges(text, { latex: true }), text.indexOf(word));
}

test("latex: skips the preamble and the closing tail", () => {
  const text =
    "\\documentclass{article}\n\\usepackage[mongolian]{babel}\n\\title{Гарчиг}\n\\begin{document}\nЭнгийн бичвэр.\n\\end{document}\nхаягдал";

  assert.ok(texSkipped(text, "mongolian"));
  assert.ok(texSkipped(text, "Гарчиг"));
  assert.ok(texSkipped(text, "хаягдал"));
  assert.ok(!texSkipped(text, "Энгийн"));
});

test("latex: skips comments but not escaped percent", () => {
  const text = "Хувь 50\\% байна. % тайлбар мөр\nДараах.";

  assert.ok(texSkipped(text, "тайлбар"));
  assert.ok(!texSkipped(text, "байна"));
  assert.ok(!texSkipped(text, "Дараах"));
});

test("latex: a comment right after a \\\\ line break is skipped", () => {
  const text = "Эхний мөр\\\\% энэ тайлбар алдаатй\nХувь 5\\\\\\% үлдэнэ";

  assert.ok(texSkipped(text, "алдаатй"));
  assert.ok(!texSkipped(text, "Эхний"));
  assert.ok(!texSkipped(text, "үлдэнэ"));
});

test("latex: skips bibitem keys but keeps the reference text", () => {
  const text = "\\bibitem{hunspell} Hunspell толь бичиг";

  assert.ok(texSkipped(text, "hunspell"));
  assert.ok(!texSkipped(text, "толь"));
});

test("latex: skips key arguments but keeps prose arguments", () => {
  const text =
    "\\section{Оршил}\\label{sec:orshil} Зураг \\ref{fig:neg} харна уу \\cite[х.~5]{bat2020}. \\textcolor{red}{Улаан} \\href{https://x.mn}{Холбоос}";

  assert.ok(!texSkipped(text, "Оршил"));
  assert.ok(texSkipped(text, "orshil"));
  assert.ok(texSkipped(text, "neg"));
  assert.ok(texSkipped(text, "bat2020"));
  assert.ok(texSkipped(text, "red"));
  assert.ok(!texSkipped(text, "Улаан"));
  assert.ok(!texSkipped(text, "Холбоос"));
});

test("latex: skips both arguments of length and rule commands", () => {
  const text =
    "\\setlength{\\parindent}{0pt} \\setlength\\parskip{6pt} \\addtolength{\\textwidth}{2cm} \\rule{5cm}{0.4pt} \\rule[-1ex]{3mm}{7mm} \\textbf{Энгийн}{бичвэр}";

  for (const word of ["0pt", "6pt", "2cm", "5cm", "0.4pt", "3mm", "7mm"])
    assert.ok(texSkipped(text, word), word);
  assert.ok(!texSkipped(text, "Энгийн"));
  assert.ok(!texSkipped(text, "бичвэр"));
});

test("latex: skips verbatim-like environments and \\verb", () => {
  const text =
    "Код:\n\\begin{lstlisting}\nбуруу_нэр = 1\n\\end{lstlisting}\nМөн \\verb|алдаа| гэж.";

  assert.ok(texSkipped(text, "буруу_нэр"));
  assert.ok(texSkipped(text, "алдаа"));
  assert.ok(!texSkipped(text, "Мөн"));
});

test("latex: plain skipRanges leaves comments alone", () => {
  const text = "Хувь % тайлбар";

  assert.ok(!inRanges(skipRanges(text), text.indexOf("тайлбар")));
});

test("looksLatex recognizes LaTeX fragments without a preamble", () => {
  assert.equal(looksLatex("\\documentclass{article}\nхэх"), true);
  assert.equal(
    looksLatex("\\section{Уншлага}\\label{app:r1}\n\nТекст $O(n^3)$.\n"),
    true,
  );
  assert.equal(
    looksLatex("Текст \\emph{matrix-free} байна. \\cite{Zh2025}\n"),
    true,
  );
  assert.equal(
    looksLatex("# Гарчиг\n\n**тод** ба $x^2$\n\n\\[\na+b\n\\]\n"),
    false,
  );
  assert.equal(
    looksLatex("# Жишээ\n\n```latex\n\\section{A}\n\\emph{b} \\cite{c}\n```\n"),
    false,
  );
});

test("hasTexSyntax needs a command, comment or inline math", () => {
  assert.equal(hasTexSyntax("Энгийн текст, команд алга."), false);
  assert.equal(hasTexSyntax("Үнэ 5$ ба 10$"), false);
  assert.equal(hasTexSyntax("Гарчиг \\textbf{тод}"), true);
  assert.equal(hasTexSyntax("% тайлбар"), true);
  assert.equal(hasTexSyntax("Текст\n  % тайлбар"), true);
  assert.equal(hasTexSyntax("Энгийн текст, 50% хямдрал."), false);
  assert.equal(hasTexSyntax("Хувь 100\\% бэлэн"), true);
  assert.equal(hasTexSyntax("Томьёо $x^2$"), true);
});

test("latex: dollar math stays math even with Cyrillic or after a digit", () => {
  assert.ok(texSkipped("Утга $хувьсагч$ байна.", "хувьсагч"));
  assert.ok(texSkipped("Хэмжээ 2$x$ гэх.", "x"));
  assert.ok(!texSkipped("Утга $хувьсагч$ байна.", "байна"));
});

test("fencedCode: зөвхөн хаагдсан кодын блокийг буцаана", () => {
  const text = "helo\n\n```js\nconst helo = 1;\n```\n";
  const ranges = fencedCode(text);
  assert.equal(ranges.length, 1);
  assert.ok(inRanges(ranges, text.indexOf("const")));
  assert.ok(!inRanges(ranges, 0));
  assert.deepEqual(fencedCode("helo\n```\nhelo"), []);
  assert.deepEqual(fencedCode("`helo` ба helo"), []);
});

test("a bare url keeps balanced parentheses", () => {
  const text = "Холбоос https://example.com/(алдаатй) энд.";
  const ranges = skipRanges(text);

  assert.ok(inRanges(ranges, text.indexOf("алдаатй")));
  assert.ok(!inRanges(ranges, text.indexOf("энд")));
});

test("a url inside parentheses leaves out the closing one", () => {
  const text = "(https://example.com/a) алдаатй";
  const ranges = skipRanges(text);

  assert.ok(inRanges(ranges, text.indexOf("example")));
  assert.ok(!inRanges(ranges, text.indexOf(")")));
  assert.ok(!inRanges(ranges, text.indexOf("алдаатй")));
});

test("www and bare domains keep balanced parentheses", () => {
  for (const text of [
    "www.example.com/wiki/Foo_(алдаатй) ба",
    "example.com/wiki/Foo_(алдаатй) ба",
  ]) {
    const ranges = skipRanges(text);
    assert.ok(inRanges(ranges, text.indexOf("алдаатй")), text);
    assert.ok(!inRanges(ranges, text.indexOf("ба")), text);
  }
});

test("an escaped backtick does not open inline code", () => {
  const text = "\\`алдаатй\\`\n`кодынүг`\nдараа";
  assert.ok(!skipped(text, "алдаатй"));
  assert.ok(skipped(text, "кодынүг"));
});

test("an escaped backslash before a backtick still opens inline code", () => {
  const text = "Зам \\\\`кодынүг` дуусав.";
  assert.ok(skipped(text, "кодынүг"));
  assert.ok(!skipped(text, "дуусав"));
});

test("a fence line with an info string does not close the block", () => {
  const text = "```python\nэхнийүг\n```python\nдарааүг\n```\nгадна";
  assert.ok(skipped(text, "эхнийүг"));
  assert.ok(skipped(text, "дарааүг"));
  assert.ok(!skipped(text, "гадна"));
});

test("skips bare domains on common generic and country TLDs", () => {
  for (const host of [
    "example.shop",
    "example.store",
    "example.biz",
    "example.us",
    "example.eu",
    "example.kz",
    "example.top",
    "example.live",
    "example.news",
    "example.world",
  ]) {
    const text = host + "/алдаатй дараа";
    const ranges = skipRanges(text);
    assert.ok(inRanges(ranges, text.indexOf("алдаатй")), host);
    assert.ok(!inRanges(ranges, text.indexOf("дараа")), host);
  }
});

test("inline code spans consecutive lines of one block quote", () => {
  const text = "> өмнө `код\n> үргэлжлэл` дахин";
  const ranges = codeRanges(text);
  assert.ok(inRanges(ranges, text.indexOf("код")));
  assert.ok(inRanges(ranges, text.indexOf("үргэлжлэл")));
  assert.ok(!inRanges(ranges, text.indexOf("дахин")));
});

test("TeX examples and comments leave subsequent prose checkable", async () => {
  const { looksLatex } = await import("../src/spell/texskip.ts");
  assert.equal(
    looksLatex(
      "A heading\n~~~tex\n\\documentclass{article}\n\\begin{document}\n~~~\nTypoo",
    ),
    false,
  );
  const tex = "\\begin{document}\n% \\end{document}\nTypoo\n\\end{document}";
  assert.equal(
    inRanges(skipRanges(tex, { latex: true }), tex.indexOf("Typoo")),
    false,
  );
});
test("a domain in a link label only skips the address", () => {
  const source = "[teh example.com news](/guide)";
  const skip = skipRanges(source);
  assert.equal(inRanges(skip, source.indexOf("teh")), false);
  assert.equal(inRanges(skip, source.indexOf("example")), true);
  assert.equal(inRanges(skip, source.indexOf("news")), false);
});
