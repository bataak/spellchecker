import {
  fencedRanges,
  lineBounds,
  mergeRanges,
  inlineRanges,
  type SkipRange,
  codeRanges,
  collect,
} from "./skipranges.ts";

const TEX_VERBATIM =
  /\\begin\{(?<env>(?:verbatim|Verbatim|lstlisting|minted|comment|tikzpicture|pspicture|filecontents|alltt)\*?)\}[\s\S]*?\\end\{\k<env>\}/;
const TEX_VERB = /\\verb\*?(?<delimiter>[^A-Za-z\s*])[^\n]*?\k<delimiter>/;
const TEX_LITERAL = new RegExp(
  String.raw`(?<=(?:^|[^\\])(?:\\\\)*)(?:%[^\n]*|` +
    TEX_VERBATIM.source +
    "|" +
    TEX_VERB.source +
    ")",
  "g",
);

const TEX_ARG = String.raw`\{(?:[^{}]|\{[^{}]*\})*\}`;

const TEX_KEY_ARG = new RegExp(
  String.raw`\\(?:label|ref|eqref|pageref|autoref|nameref|[cC]ref|cite[pt]?|nocite|bibitem|usepackage|RequirePackage|documentclass|includegraphics|includepdf|input|include|bibliography|bibliographystyle|addbibresource|url|href|hypersetup|setlength|addtolength|setcounter|addtocounter|newcounter|pagestyle|thispagestyle|numberwithin|newtheorem|theoremstyle|color|textcolor|colorbox|definecolor|lstinputlisting|graphicspath|usetheme|usecolortheme|usefonttheme|setbeamertemplate|setbeamercolor|newcommand|renewcommand|providecommand|newenvironment|renewenvironment|vspace|hspace|vskip|hskip|geometry|selectlanguage|foreignlanguage)\*?(?:\s*\[[^\]\n]*\])*\s*` +
    TEX_ARG +
    String.raw`(?:\s*\[[^\]\n]*\])*`,
  "g",
);

const TEX_TWO_ARGS = new RegExp(
  String.raw`\\(?:setlength|addtolength|setcounter|addtocounter|rule)\*?(?:\s*\[[^\]\n]*\])*\s*(?:` +
    TEX_ARG +
    String.raw`|\\[A-Za-z@]+)\s*` +
    TEX_ARG,
  "g",
);

const TEX_BREAK = /\\\\\*?\[[^\]\n]*\]/g;

const TEX_BEGIN_DOC = /\\begin\{document\}/g;

const TEX_END_DOC = /\\end\{document\}/g;

const TEX_SECTION =
  /^[ \t]*\\(?:part|chapter|(?:sub){0,2}section|(?:sub)?paragraph)\*?\s*[[{]/m;

const TEX_MARKUP =
  /\\(?:emph|textbf|textit|texttt|textsc|underline|cite[pt]?|label|ref|eqref|href|url|footnote)\s*\{/g;

const TEX_SYNTAX =
  /\\(?:[A-Za-z@]+|[%$&#_{}])|^[ \t]*%|(?<![\\$\d])\$(?![\s$])[^$\n]*?[^\s$\\]\$(?!\d)/m;

export function hasTexSyntax(text: string): boolean {
  return TEX_SYNTAX.test(text);
}

export function looksLatex(text: string): boolean {
  if (text.indexOf("\\") < 0) return false;
  let prose = "";
  let at = 0;
  const fenced = fencedRanges(text, lineBounds(text));
  for (const { start, end } of mergeRanges([
    ...fenced,
    ...inlineRanges(text, fenced),
  ])) {
    prose += text.slice(at, start) + "\n";
    at = end;
  }
  prose += text.slice(at);
  if (
    /\\documentclass\b|\\begin\{document\}/.test(prose) ||
    TEX_SECTION.test(prose)
  )
    return true;
  return (prose.match(TEX_MARKUP)?.length ?? 0) >= 2;
}

export function latexRanges(text: string): SkipRange[] {
  if (text.indexOf("\\") < 0 && text.indexOf("%") < 0 && text.indexOf("$") < 0)
    return [];

  const ranges: SkipRange[] = [];
  const literals = collect(text, TEX_LITERAL);
  const marker = (pattern: RegExp) =>
    [...text.matchAll(pattern)].find(
      (match) =>
        !literals.some((r) => r.start <= match.index && match.index < r.end),
    );
  const begin = marker(TEX_BEGIN_DOC);
  if (begin) ranges.push({ start: 0, end: begin.index + begin[0].length });
  const end = marker(TEX_END_DOC);
  if (end) ranges.push({ start: end.index, end: text.length });

  return mergeRanges([
    ...ranges,
    ...codeRanges(text, true),
    ...literals,
    ...collect(text, TEX_KEY_ARG),
    ...collect(text, TEX_TWO_ARGS),
    ...collect(text, TEX_BREAK),
  ]);
}
