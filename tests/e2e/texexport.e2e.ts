import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { strToU8, zipSync } from "fflate";
import { openFile, openPage, startApp, type App } from "./harness.ts";

let app: App;

before(async () => {
  app = await startApp();
});

after(() => app.close());

const PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

interface Probe {
  readonly markdown?: string;
  readonly slides?: string;
  readonly tex?: string;
  readonly project?: string;
}

async function pdfText(probe: Probe): Promise<string> {
  const context = await app.context();
  const page = await context.newPage();
  await page.goto(app.url, { waitUntil: "domcontentloaded" });
  const text = await page.evaluate(
    async ({ probe, png }) => {
      const load = (path: string) => import(new URL(path, location.href).href);
      const { compileTex } = await load("src/tex/texpdf.ts");
      const { extractPdfText } = await load("src/office/pdf/pdftext.ts");
      const { toLatex } = await load("src/tex/latex.ts");
      const { toBeamer } = await load("src/tex/latexbeamer.ts");
      const { parse } = await load("src/markdown.ts");
      const { buildProject } = await load("src/tex/projectbuild.ts");
      const source = probe.markdown
        ? toLatex(parse(probe.markdown))
        : probe.slides
          ? toBeamer(parse(probe.slides))
          : (probe.tex ?? probe.project);
      const project = probe.project
        ? {
            build: () =>
              buildProject({
                main: "main.tex",
                texts: new Map([["main.tex", probe.project]]),
                binaries: new Map([
                  ["a.png", Uint8Array.from(atob(png), (c) => c.charCodeAt(0))],
                ]),
              }),
            digest: () => Promise.resolve(null),
          }
        : null;
      const pdf = await compileTex(source, project);
      return extractPdfText(
        new File([pdf], "a.pdf", { type: "application/pdf" }),
      );
    },
    { probe, png: PNG },
  );
  await context.close();
  return text.replace(/\s+/g, " ");
}

test('Markdown-ын " тэмдэгтийн дараах зай, зураас алдагдахгүй', async () => {
  const text = await pdfText({ markdown: 'Энэ "тест" гэж "-x хэлэв.\n' });
  assert.match(text, /"тест" гэж/);
  assert.match(text, /"-x/);
});

test("7 түвшний Markdown жагсаалт нийтлэл ба слайд болж PDF гарна", async () => {
  const levels = Array.from(
    { length: 7 },
    (_, level) => "  ".repeat(level * 2) + "- зүйл" + String(level + 1),
  ).join("\n");
  const numbered = levels.replace(/- /g, "1. ");
  const mixed = levels
    .split("\n")
    .map((line, level) => (level % 2 ? line.replace("- ", "1. ") : line))
    .join("\n");
  for (const markdown of [levels, numbered, mixed]) {
    const text = await pdfText({ markdown: markdown + "\n" });
    assert.match(text, /зүйл7/);
  }
  const slide = await pdfText({ slides: "# Г\n\n## Х\n\n" + mixed + "\n" });
  assert.match(slide, /зүйл7/);
});

test("Олон давхар ишлэл доторх гүн жагсаалт, код PDF болно", async () => {
  const quoted = (depth: number, md: string): string =>
    md
      .split("\n")
      .map((line) => "> ".repeat(depth) + line)
      .join("\n") + "\n";
  const list = Array.from(
    { length: 7 },
    (_, level) =>
      "  ".repeat(level * 2) +
      (level % 2 ? "1. " : "- ") +
      "зүйл" +
      String(level + 1),
  ).join("\n");
  for (const depth of [2, 5, 8]) {
    const body = quoted(depth, list + "\n\n```\nкод\n```");
    const text = await pdfText({ markdown: body });
    assert.match(text, /зүйл7/);
    assert.match(text, /код/);
  }
  const slide = await pdfText({
    slides: "# Г\n\n## Х\n\n" + quoted(4, list),
  });
  assert.match(slide, /зүйл7/);
});

test("Код дахь лигатур PDF-д бичсэнээрээ гарна", async () => {
  const text = await pdfText({
    markdown: "`--flag << x >> y ,,z`\n\nТэмдэг <<а>> ,,б\n",
  });
  assert.match(text, /--flag << x >> y ,,z/);
  assert.match(text, /<<а>> ,,б/);
});

test("[ -ээр эхэлсэн мөр, хүснэгтийн нүдтэй Markdown PDF болно", async () => {
  const text = await pdfText({
    markdown:
      "Эхний  \n[1] дараагийн\n\n| а | б |\n|---|---|\n| в | г |\n| [2] | д |\n",
  });
  assert.match(text, /\[1\] дараагийн/);
  assert.match(text, /\[2\]/);
});

test("багана, ишлэл доторх код блоктой слайд PDF болно", async () => {
  const text = await pdfText({
    slides:
      "## Нэг\n\n::: {.columns}\n::: {.column}\n```\nкод1\n```\n:::\n:::\n\n## Хоёр\n\n> ```\n> код2\n> ```\n",
  });
  assert.match(text, /код1/);
  assert.match(text, /код2/);
});

test("хэд хэдэн хуудас эзэлдэг агуулгын дугаар бодит хуудастай таарна", async () => {
  const sections = Array.from(
    { length: 70 },
    (_, i) => `\\section{Бүлэг ${i + 1}}\nТекст ${i + 1}.\n`,
  ).join("");
  const text = await pdfText({
    tex:
      "\\documentclass[a4paper]{article}\n\\usepackage[T2A]{fontenc}\n\\begin{document}\n\\tableofcontents\n\\newpage\n" +
      sections +
      "\\end{document}\n",
  });
  assert.match(text, /1 Бүлэг 1 4 /);
});

test("төсөлд макроны аргументаар өгсөн зураг жинхэнэ зураг болно", async () => {
  const text = await pdfText({
    project:
      "\\documentclass{article}\n\\usepackage{graphicx}\n\\newcommand{\\fig}[1]{\\includegraphics{#1}}\n\\begin{document}\nАА \\fig{a.png} ББ\n\\end{document}\n",
  });
  assert.match(text, /АА ББ/);
  assert.doesNotMatch(text, /a\.png/);
});

test('индексийн \\" бүхий үг PDF-ийг унагахгүй', async () => {
  const text = await pdfText({
    tex: '\\documentclass{article}\n\\usepackage{makeidx}\n\\makeindex\n\\begin{document}\nТекст\\index{M\\"obius}\\index{a"!b}.\n\\printindex\n\\end{document}\n',
  });
  assert.match(text, /bius, 1/);
  assert.match(text, /a!b, 1/);
});

test("verbatim доторх \\includegraphics бичвэр хэвээр гарна", async () => {
  const text = await pdfText({
    tex: "\\documentclass{article}\n\\begin{document}\n\\begin{verbatim}\n\\includegraphics{zz.png}\n\\end{verbatim}\n\\end{document}\n",
  });
  assert.match(text, /\\includegraphics\{zz\.png\}/);
  assert.doesNotMatch(text, /fbox/);
});

test("жагсаалт доторх дугаартай жагсаалт өгсөн дугаараас эхэлнэ", async () => {
  const text = await pdfText({ markdown: "- нэг\n  5. тав\n  6. зургаа\n" });
  assert.match(text, /5\. тав/);
  assert.match(text, /6\. зургаа/);
});

test("\\bibitem-тэй лавлагаа дугаараа авна", async () => {
  const text = await pdfText({
    tex: "\\documentclass{article}\n\\begin{document}\n\\nocite{x}Үз \\cite{k}.\n\\begin{thebibliography}{1}\n\\bibitem{k} Ном.\n\\end{thebibliography}\n\\end{document}\n",
  });
  assert.match(text, /Үз \[1\]/);
});

test("гараар бичсэн fragile слайдын кирилл код зөв гарна", async () => {
  const text = await pdfText({
    tex: "\\documentclass{beamer}\n\\begin{document}\n\\begin{frame}[fragile]\n\\begin{verbatim}\nкод\n\\end{verbatim}\n\\end{frame}\n\\end{document}\n",
  });
  assert.match(text, /код/);
  assert.doesNotMatch(text, /\^\^/);
});

test("тэмдэглэл доторх код блоктой слайд PDF болно", async () => {
  const text = await pdfText({
    slides: "## Нэг\n\nбичвэр\n\n::: notes\n```\nкод\n```\n:::\n",
  });
  assert.match(text, /бичвэр/);
});

test("нэг файлд макроны аргументаар өгсөн зураг орж, дутуу нь хайрцаг болно", async () => {
  const context = await app.context();
  const page = await context.newPage();
  await page.goto(app.url, { waitUntil: "domcontentloaded" });
  const text = await page.evaluate(async (png) => {
    const load = (path: string) => import(new URL(path, location.href).href);
    const { compileTex } = await load("src/tex/texpdf.ts");
    const { extractPdfText } = await load("src/office/pdf/pdftext.ts");
    const { initTexImageInput } = await load("src/tex/teximageinput.ts");
    const editor = document.createElement("textarea");
    initTexImageInput({ editor, active: () => true });
    const file = new File(
      [Uint8Array.from(atob(png), (c) => c.charCodeAt(0))],
      "a.png",
      { type: "image/png" },
    );
    const event = new Event("paste", { cancelable: true });
    Object.defineProperty(event, "clipboardData", { value: { files: [file] } });
    editor.dispatchEvent(event);
    const pdf = await compileTex(
      "\\documentclass{article}\n\\usepackage{graphicx}\n\\newcommand{\\fig}[1]{\\includegraphics{#1}}\n\\begin{document}\nАА \\fig{a.png} ББ \\fig{zz.png} ВВ\n\\end{document}\n",
    );
    return extractPdfText(
      new File([pdf], "a.pdf", { type: "application/pdf" }),
    );
  }, PNG);
  await context.close();
  const flat = text.replace(/\s+/g, " ");
  assert.match(flat, /АА ББ zz\.png ВВ/);
  assert.doesNotMatch(flat, /a\.png/);
});

test("нэг файлд PDF зураг хайрцаг биш, зураг болж орно", async () => {
  const context = await app.context();
  const page = await context.newPage();
  await page.goto(app.url, { waitUntil: "domcontentloaded" });
  const text = await page.evaluate(async () => {
    const load = (path: string) => import(new URL(path, location.href).href);
    const { compileTexDocument } = await load("src/tex/texpdf.ts");
    const { extractPdfText } = await load("src/office/pdf/pdftext.ts");
    const { initTexImageInput } = await load("src/tex/teximageinput.ts");
    const inner = await compileTexDocument(
      "\\documentclass{article}\n\\begin{document}\nДОТОР\n\\end{document}\n",
    );
    const editor = document.createElement("textarea");
    initTexImageInput({ editor, active: () => true });
    const file = new File([inner.pdf], "vec.pdf", { type: "image/png" });
    const event = new Event("paste", { cancelable: true });
    Object.defineProperty(event, "clipboardData", { value: { files: [file] } });
    editor.dispatchEvent(event);
    const outer = await compileTexDocument(
      "\\documentclass{article}\n\\usepackage{graphicx}\n\\begin{document}\nГАДНА \\includegraphics[width=5cm]{vec.pdf}\n\\end{document}\n",
    );
    return (
      outer.missing.join(",") +
      "|" +
      (await extractPdfText(
        new File([outer.pdf], "a.pdf", { type: "application/pdf" }),
      ))
    );
  });
  await context.close();
  assert.match(text, /^\|/);
  assert.match(text, /ГАДНА/);
  assert.match(text, /ДОТОР/);
  assert.doesNotMatch(text, /vec\.pdf/);
});

test("цэсний теорем, бүлэг, товъёг бүтэн биш баримтад PDF болно", async () => {
  for (const [tex, want] of [
    ["\\begin{lemma}\nүг1\n\\end{lemma}", /Лемм 1.*үг1/],
    ["\\begin{example}\nүг2\n\\end{example}", /Жишээ 1.*үг2/],
    ["\\begin{remark}\nүг3\n\\end{remark}", /Тайлбар 1.*үг3/],
    ["\\chapter{Гарчиг}\nүг4", /Гарчиг.*үг4/],
    ["үг5\\index{нэр}\n\\printindex", /нэр, 1/],
  ] as const) {
    assert.match(await pdfText({ tex }), want);
  }
});

test("цэсний нэмсэн багц, теоремтой бүтэн баримт PDF болно", async () => {
  const text = await pdfText({
    tex: "\\documentclass{article}\n\\usepackage[T2A]{fontenc}\n\\usepackage{amsthm}\n\\theoremstyle{plain}\n\\newtheorem{lemma}{Лемм}\n\\theoremstyle{remark}\n\\newtheorem{remark}{Тайлбар}\n\\usepackage{makeidx}\n\\makeindex\n\\begin{document}\n\\begin{lemma}\nа\n\\end{lemma}\n\\begin{remark}\nб\\index{в}\n\\end{remark}\n\\printindex\n\\end{document}\n",
  });
  assert.match(text, /Лемм 1/);
  assert.match(text, /Тайлбар 1/);
  assert.match(text, /в, 1/);
});

test("өөрийн amsthm-тэй бүтэн биш баримтын теорем PDF болно", async () => {
  const text = await pdfText({
    tex: "\\usepackage{amsthm}\n\\begin{document}\n\\begin{theorem}\nүг\n\\end{theorem}\n",
  });
  assert.match(text, /Теорем 1.*үг/);
});

test("\\url-ын % дараах зураг мөн мөрөнд PDF-д орно", async () => {
  const text = await pdfText({
    project:
      "\\documentclass{article}\n\\usepackage{graphicx,url}\n\\begin{document}\nАА \\url{x%20y} \\includegraphics{a.png} ББ\n\\end{document}\n",
  });
  assert.match(text, /АА x%20y ББ/);
  assert.doesNotMatch(text, /a\.png/);
});

test("SVG-ийн foreignObject, windows-1251, UTF-16 бичвэр PDF-д орно", async () => {
  const context = await app.context();
  const page = await context.newPage();
  await page.goto(app.url, { waitUntil: "domcontentloaded" });
  const out = await page.evaluate(async () => {
    const load = (path: string) => import(new URL(path, location.href).href);
    const { renderSvg } = await load("src/tex/svgpdf.ts");
    const { extractPdfText } = await load("src/office/pdf/pdftext.ts");
    const NS = 'xmlns="http://www.w3.org/2000/svg" width="200" height="60"';
    const ascii = (text: string) => [...text].map((c) => c.charCodeAt(0));
    const read = async (bytes: Uint8Array): Promise<string> => {
      const pdf = await renderSvg(bytes);
      return extractPdfText(
        new File([pdf], "a.pdf", { type: "application/pdf" }),
      );
    };
    const encode = (text: string) => new TextEncoder().encode(text);
    return [
      await read(
        encode(
          `<svg ${NS}><foreignObject x="5" y="5" width="190" height="50"><div xmlns="http://www.w3.org/1999/xhtml">Монгол</div></foreignObject></svg>`,
        ),
      ),
      await read(
        encode(
          `<svg ${NS}><switch><foreignObject width="9" height="9"><div xmlns="http://www.w3.org/1999/xhtml">Дотор</div></foreignObject><text x="5" y="20">Нөөц</text></switch></svg>`,
        ),
      ),
      await read(
        Uint8Array.from([
          ...ascii(
            `<?xml version="1.0" encoding="windows-1251"?><svg ${NS}><text x="5" y="20">`,
          ),
          0xcc,
          0xee,
          0xed,
          ...ascii("</text></svg>"),
        ]),
      ),
      await read(
        Uint8Array.from([
          0xff,
          0xfe,
          ...[...`<svg ${NS}><text x="5" y="20">Үг</text></svg>`].flatMap(
            (c) => [c.charCodeAt(0) & 255, c.charCodeAt(0) >> 8],
          ),
        ]),
      ),
    ];
  });
  await context.close();
  assert.match(out[0]!, /Монгол/);
  assert.match(out[1]!, /Нөөц/);
  assert.match(out[2]!, /Мон/);
  assert.match(out[3]!, /Үг/);
});

const COMPILES_DESPITE_LITERALS: readonly (readonly [
  string,
  string,
  RegExp,
])[] = [
  [
    "тайлбарласан анги, эхлэлтэй бүлгийн файл",
    "%\\documentclass{article}\n%\\begin{document}\nБүлгийн бичвэр\n%\\end{document}\n",
    /Бүлгийн бичвэр/,
  ],
  [
    "хэсэгчилсэн бичвэрийн тайлбарласан эхлэл",
    "Эхний мөр\n%\\begin{document}\nДараагийн мөр\n",
    /Эхний мөр Дараагийн мөр/,
  ],
  [
    "жинхэнэ ангийн өмнөх тайлбарласан анги",
    "%\\documentclass{report}\n\\documentclass{article}\n\\begin{document}\nЖинхэнэ анги\n\\end{document}\n",
    /Жинхэнэ анги/,
  ],
  [
    "тайлбарласан T2A",
    "\\documentclass{article}\n%\\usepackage[T2A]{fontenc}\n\\begin{document}\nКирилл бичвэр\n\\end{document}\n",
    /Кирилл бичвэр/,
  ],
  [
    "сонголттой ачаалсан багц",
    "\\usepackage[colorlinks]{hyperref}\n\\usepackage[fleqn]{amsmath}\n\\href{https://a.b}{Холбоос} $x$\n",
    /Холбоос/,
  ],
  [
    "хэсэгчилсэн бичвэрийн alignat",
    "Томьёо\n\\begin{alignat}{2}\nx &= 1\n\\end{alignat}\n",
    /Томьёо/,
  ],
  [
    "verbatim доторх \\usepackage",
    "\\begin{verbatim}\n\\usepackage{amsmath}\n\\end{verbatim}\nТекст\n",
    /\\usepackage\{amsmath\}/,
  ],
];

for (const [name, tex, expected] of COMPILES_DESPITE_LITERALS)
  test("PDF болно: " + name, async () => {
    assert.match(await pdfText({ tex }), expected);
  });

test("listings хэлний тодорхойлолт багцад орсон: Python код PDF болно", async () => {
  const text = await pdfText({
    tex:
      "\\documentclass{article}\n\\usepackage[utf8]{inputenc}\n" +
      "\\usepackage{listings}\n\\usepackage{xcolor}\n" +
      "\\lstset{language=Python,keywordstyle=\\color{blue}}\n" +
      "\\begin{document}\n\\section*{Функц}\n" +
      "\\begin{lstlisting}{language=python}\ndef f(a):\n" +
      '    """Хоёр эрэмбэ."""\n    return a\n' +
      "\\end{lstlisting}\n\\end{document}\n",
  });
  assert.match(text.replace(/\s/g, ""), /return/);
  assert.match(text.replace(/\s/g, ""), /Хоёр.?эрэмбэ/u);
});

test("Markdown-ын зураастай текст LaTeX-ээр PDF болно", async () => {
  const markdown =
    "# Гарчиг ~~устсан~~\n\nЭнэ ~~устсан **тод** үг~~ байна.\n\n" +
    "| А |\n| - |\n| ~~нүд~~ |\n";
  assert.match(await pdfText({ markdown }), /нүд/);
  const slide = await pdfText({ slides: "# Г\n\n## Х\n\n~~устсан~~\n" });
  assert.match(slide, /устсан/);
});

test("Markdown PDF keeps literal includegraphics in fenced examples", async () => {
  const context = await app.context();
  try {
    const page = await context.newPage();
    await page.route("**/pdf-probe.html", (route) =>
      route.fulfill({
        contentType: "text/html",
        body: "<!doctype html><title>PDF</title>",
      }),
    );
    await page.goto(new URL("pdf-probe.html", app.url).href);
    const result = await page.evaluate(async () => {
      const { FORMATS } = (await import(
        new URL("src/export/exportformats.ts", location.href).href
      )) as typeof import("../../src/export/exportformats.ts");
      const { extractPdfText } = (await import(
        new URL("src/office/pdf/pdftext.ts", location.href).href
      )) as typeof import("../../src/office/pdf/pdftext.ts");
      const md = [
        "```",
        "Before",
        String.raw`\includegraphics[width=1cm]{logo.png}`,
        "After",
        "```",
      ].join("\n");
      const data = await FORMATS.find((f) => f.id === "pdf")!.build(
        md,
        "report",
        { toc: false, notesScreen: false },
      );
      return extractPdfText(
        new File([data], "example.pdf", { type: "application/pdf" }),
      );
    });
    assert.match(result, /includegraphics/);
    assert.match(result, /logo\.png/);
  } finally {
    await context.close();
  }
});

test("an in-flight project PDF exports the revision selected in the dialog", async (t) => {
  const context = await app.context();
  t.after(() => context.close());
  const page = await openPage(app, context);
  const source = (body: string) =>
    "\\documentclass{article}\n\\begin{document}\n" +
    body +
    "\n\\end{document}\n";
  await openFile(page, {
    name: "revision.zip",
    mimeType: "application/zip",
    buffer: Buffer.from(
      zipSync({ "main.tex": strToU8(source("Initial example.")) }),
    ),
  });
  await page.evaluate(() => {
    const digest = crypto.subtle.digest.bind(crypto.subtle);
    const gate = new Promise<void>((resolve) =>
      window.addEventListener("release-test-digest", () => resolve(), {
        once: true,
      }),
    );
    crypto.subtle.digest = async (algorithm, bytes) => {
      if (new TextDecoder().decode(bytes).includes("Captured source.")) {
        document.documentElement.dataset.digestPending = "yes";
        await gate;
      }
      return digest(algorithm, bytes);
    };
  });
  const editor = page.locator("#editor");
  await editor.fill(source("Captured source."));
  await page.click("#saveBtn", { modifiers: ["Shift"] });
  await page.locator('.export-format[data-format="tex-pdf"]').click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    (async () => {
      await page.locator(".export-confirm").click();
      await page.waitForFunction(
        () => document.documentElement.dataset.digestPending === "yes",
      );
      await editor.fill(source("Later revision."));
      await page.evaluate(() =>
        window.dispatchEvent(new Event("release-test-digest")),
      );
    })(),
  ]);
  const saved = await readFile((await download.path())!);
  const text = await page.evaluate(
    async (bytes) => {
      const { extractPdfText } = (await import(
        new URL("src/office/pdf/pdftext.ts", location.href).href
      )) as typeof import("../../src/office/pdf/pdftext.ts");
      return extractPdfText(
        new File([new Uint8Array(bytes)], "revision.pdf", {
          type: "application/pdf",
        }),
      );
    },
    [...saved],
  );
  assert.match(text, /Captured source\./);
  assert.doesNotMatch(text, /Later revision\./);
});
