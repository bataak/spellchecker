import assert from "node:assert/strict";
import { test } from "node:test";

import { inRanges } from "../src/spell/codeskip.ts";
import { latexRanges, looksLatex } from "../src/spell/texskip.ts";

const skipped = (text: string, word: string): boolean =>
  inRanges(latexRanges(text), text.indexOf(word));

const doc = (body: string): string =>
  "\\documentclass{article}\n\\begin{document}\n" +
  body +
  "\n\\end{document}\n";

test("latexRanges: тайлбар доторх \\end{document} биеийг таслахгүй", () => {
  const text = doc("% Put \\end{document} at the end.\nFinal sentense.");
  assert.equal(skipped(text, "sentense"), false);
  assert.equal(skipped(text, "Put"), true);
  assert.equal(skipped(text, "article"), true);
});

test("latexRanges: \\verb доторх % дараах бичвэрийг тайлбар гэж үзэхгүй", () => {
  const text = doc("Type \\verb|10%| then sentense. % actual comment");
  assert.equal(skipped(text, "sentense"), false);
  assert.equal(skipped(text, "actual"), true);
  assert.equal(skipped(text, "10%"), true);
});

test("latexRanges: verbatim дотор байгаа \\begin{document}-ийг тооцохгүй", () => {
  const text =
    "Intro sentense.\n\\begin{verbatim}\n\\begin{document}\n\\end{verbatim}\nAfter.";
  assert.equal(skipped(text, "Intro"), false);
});

test("latexRanges: beamer слайдын гарчиг, дэд гарчиг, блокийн гарчгийг шалгана", () => {
  const text = doc(
    "\\begin{frame}[fragile]{Гарчигг}{Дэдд}\n" +
      "\\begin{block}{Алдаатй}\nБичвэр\n\\end{block}\n" +
      "\\begin{tabular}{ll}а & б\\end{tabular}\n\\end{frame}",
  );
  for (const word of ["Гарчигг", "Дэдд", "Алдаатй", "Бичвэр"])
    assert.equal(skipped(text, word), false, word);
  for (const word of ["frame", "fragile", "block", "tabular", "ll"])
    assert.equal(skipped(text, word), true, word);
});

test("looksLatex: Markdown доторх ```latex жишээ бичвэрийг TeX болгохгүй", () => {
  const text =
    "# Headng\n\n```latex\n\\documentclass{article}\n\\begin{document}\nHi\n\\end{document}\n```\n\nFinal sentense.\n";
  assert.equal(looksLatex(text), false);
  assert.equal(looksLatex(doc("Hi")), true);
});
