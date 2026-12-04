import type { DeckDoc, DeckLine, DeckPart, DeckTable } from "./deck.ts";
import {
  SLIDE_STROKE_PT,
  TABLE_PT,
  TEXT_PT,
  layoutSlide,
  type PlacedImage,
  type TableLayout,
} from "./decklayout.ts";
import { imageKey } from "./docir.ts";
import type { Align, ImageSet, IrRun } from "./docir.ts";
import { strokeCss } from "./printtable.ts";
import { fontFaces } from "./printfonts.ts";
import { cellStrokes, strokeClasses } from "../markdown/tablelook.ts";
import { escapeAttr } from "../core/htmlutil.ts";
import { cm } from "./units.ts";

const SLIDE_W = 12192000 / 360000;
const SLIDE_H = 6858000 / 360000;
const MARGIN = 1.7;
const BOX_W = SLIDE_W - 2 * MARGIN;

const PAGE_W = 21;
const PAGE_H = 29.7;
const PAGE_MARGIN = 1.5;
const SLOT_GAP = 1.5;
const FRAME_W = PAGE_W - 2 * PAGE_MARGIN;
const SCALE = FRAME_W / SLIDE_W;
const FRAME_H = SLIDE_H * SCALE;
const PAGE_TOP = (PAGE_H - 2 * PAGE_MARGIN - 2 * FRAME_H - SLOT_GAP) / 2;

const SLIDES_PER_PAGE = 2;

const FONT =
  '"Bichig Print Sans", Arial, "Liberation Sans", Helvetica, sans-serif';
const MONO = '"Bichig Print Mono", "Courier New", "Liberation Mono", monospace';

const TEXT_ALIGN: Readonly<Record<Align, string>> = {
  start: "left",
  center: "center",
  end: "right",
  justify: "justify",
};

function pt(value: number): string {
  return String(Math.round(value * 100) / 100) + "pt";
}

function runsHtml(runs: readonly IrRun[], bold = false): string {
  let out = "";
  for (const run of runs) {
    if (!run.text) continue;
    let body = escapeAttr(run.text).replace(/\n/g, "<br>");
    if (run.mono) body = '<span class="mono">' + body + "</span>";
    if (run.strike) body = "<s>" + body + "</s>";
    if (run.italic) body = "<i>" + body + "</i>";
    if (run.bold || bold) body = "<b>" + body + "</b>";
    if (run.href)
      body = '<a href="' + escapeAttr(run.href) + '">' + body + "</a>";
    out += body;
  }
  return out || "<br>";
}

function box(
  x: number,
  y: number,
  w: number,
  h: number,
  middle: boolean,
  body: string,
): string {
  return (
    '<div class="box' +
    (middle ? " mid" : "") +
    '" data-style="left:' +
    cm(x) +
    ";top:" +
    cm(y) +
    ";width:" +
    cm(w) +
    ";height:" +
    cm(h) +
    '">' +
    body +
    "</div>"
  );
}

function para(
  runs: readonly IrRun[],
  size: number,
  options: { center?: boolean; bold?: boolean } = {},
): string {
  return (
    '<p data-style="font-size:' +
    pt(size) +
    (options.center ? ";text-align:center" : "") +
    '">' +
    runsHtml(runs, options.bold) +
    "</p>"
  );
}

function linesHtml(lines: readonly DeckLine[], size: number): string {
  const numbers: number[] = [];
  return lines
    .map((line) => {
      if (line.kind === "para") {
        numbers.length = 0;
        return para(line.runs, size);
      }
      const depth = line.depth ?? 0;
      numbers.length = depth + 1;
      let marker = "•";
      if (line.kind === "number") {
        numbers[depth] = line.start ?? (numbers[depth] ?? 0) + 1;
        marker = String(numbers[depth]) + ".";
      } else numbers[depth] = 0;
      const indent = depth ? ";margin-left:" + String(depth * 1.5) + "em" : "";
      return (
        '<p class="li" data-style="font-size:' +
        pt(size) +
        indent +
        '"><span class="mk">' +
        marker +
        "</span>" +
        runsHtml(line.runs) +
        "</p>"
      );
    })
    .join("");
}

function tableHtml(
  table: DeckTable,
  layout: TableLayout,
  x: number,
  y: number,
  size: number,
): string {
  const rows = table.rows
    .map((row, r) => {
      const head = table.header && r === 0;
      const cells = layout.widths
        .map((width, c) => {
          const align = table.align[c];
          const classes = [
            head ? "h" : "",
            strokeClasses(
              cellStrokes(table.strokes, {
                row: r,
                rows: table.rows.length,
                column: c,
                columns: layout.widths.length,
              }),
            ),
          ]
            .filter(Boolean)
            .join(" ");
          return (
            '<td data-style="width:' +
            cm(width) +
            (align ? ";text-align:" + TEXT_ALIGN[align] : "") +
            '"' +
            (classes ? ' class="' + classes + '"' : "") +
            ">" +
            runsHtml(row[c] ?? [], head) +
            "</td>"
          );
        })
        .join("");
      return (
        '<tr data-style="height:' +
        cm(layout.heights[r] ?? 0) +
        '">' +
        cells +
        "</tr>"
      );
    })
    .join("");
  return (
    '<table data-style="left:' +
    cm(x) +
    ";top:" +
    cm(y) +
    ";width:" +
    cm(layout.widths.reduce((sum, width) => sum + width, 0)) +
    ";font-size:" +
    pt(size) +
    '">' +
    rows +
    "</table>"
  );
}

function coverSlide(doc: DeckDoc, title: readonly IrRun[]): string {
  let out = box(
    MARGIN,
    SLIDE_H * 0.25,
    BOX_W,
    SLIDE_H * 0.22,
    true,
    para(title, 36, { center: true, bold: true }),
  );
  if (doc.subtitle.length)
    out += box(
      MARGIN,
      SLIDE_H * 0.5,
      BOX_W,
      SLIDE_H * 0.25,
      false,
      doc.subtitle.map((line) => para(line, 20, { center: true })).join(""),
    );
  return out;
}

function sectionSlide(title: readonly IrRun[]): string {
  return box(
    MARGIN,
    SLIDE_H * 0.35,
    BOX_W,
    SLIDE_H * 0.25,
    true,
    para(title, 36, { center: true, bold: true }),
  );
}

function imageHtml(images: ImageSet, placed: PlacedImage): string {
  const ready = images.get(imageKey(placed.image));
  if (!ready) return "";
  return (
    '<img class="img" alt="" src="' +
    escapeAttr(ready.url) +
    '" data-style="left:' +
    cm(placed.x) +
    ";top:" +
    cm(placed.y) +
    ";width:" +
    cm(placed.w) +
    ";height:" +
    cm(placed.h) +
    '">'
  );
}

function contentSlide(
  title: readonly IrRun[] | null,
  parts: readonly DeckPart[],
  images: ImageSet,
): string {
  let out = "";
  let top = MARGIN;
  if (title !== null) {
    out += box(MARGIN, 0.6, BOX_W, 2.4, true, para(title, 30, { bold: true }));
    top = 3.4;
  }
  const layout = layoutSlide(
    parts,
    MARGIN,
    top,
    BOX_W,
    SLIDE_H - top - 1,
    (image) => images.get(imageKey(image)),
  );
  for (const part of layout.parts)
    out +=
      part.kind === "image"
        ? part.items.map((item) => imageHtml(images, item)).join("")
        : part.kind === "text"
          ? box(
              MARGIN,
              part.y,
              BOX_W,
              part.h,
              false,
              linesHtml(part.lines, TEXT_PT * layout.scale),
            )
          : tableHtml(
              part.table,
              part.layout,
              part.x,
              part.y,
              TABLE_PT * layout.scale,
            );
  return out;
}

function slidesOf(doc: DeckDoc, images: ImageSet): string[] {
  const out: string[] = [];
  if (doc.title !== null) out.push(coverSlide(doc, doc.title));
  for (const slide of doc.slides)
    out.push(
      slide.section
        ? sectionSlide(slide.title ?? [])
        : contentSlide(slide.title, slide.parts, images),
    );
  return out;
}

function frame(slide: string): string {
  return '<div class="frame"><div class="slide">' + slide + "</div></div>";
}

export function deckPrintHtml(
  doc: DeckDoc,
  images: ImageSet = new Map(),
  fontBase = "fonts/",
): string {
  const slides = slidesOf(doc, images);
  const pages: string[] = [];
  for (let i = 0; i < slides.length; i += SLIDES_PER_PAGE)
    pages.push(
      '<section class="page">' +
        slides
          .slice(i, i + SLIDES_PER_PAGE)
          .map(frame)
          .join("") +
        "</section>",
    );
  const css =
    fontFaces(fontBase) +
    "@page{size:" +
    cm(PAGE_W) +
    " " +
    cm(PAGE_H) +
    ";margin:" +
    cm(PAGE_MARGIN) +
    "}" +
    "html,body{margin:0;padding:0;background:#fff;color:#000}" +
    "body{font-family:" +
    FONT +
    ";-webkit-print-color-adjust:exact;print-color-adjust:exact}" +
    ".page{display:flex;flex-direction:column;gap:" +
    cm(SLOT_GAP) +
    ";padding-top:" +
    cm(PAGE_TOP) +
    ";break-after:page}" +
    ".page:last-child{break-after:auto}" +
    ".frame{position:relative;width:" +
    cm(FRAME_W) +
    ";height:" +
    cm(FRAME_H) +
    ";overflow:hidden;break-inside:avoid}" +
    '.frame::after{content:"";position:absolute;inset:0;box-sizing:border-box;' +
    "border:0.5pt solid #888;pointer-events:none}" +
    ".slide{position:absolute;left:0;top:0;width:" +
    cm(SLIDE_W) +
    ";height:" +
    cm(SLIDE_H) +
    ";transform:scale(" +
    SCALE.toFixed(5) +
    ");transform-origin:0 0}" +
    ".box{position:absolute;box-sizing:border-box;padding:0.127cm 0.254cm;" +
    "display:flex;flex-direction:column;justify-content:flex-start}" +
    ".box.mid{justify-content:center}" +
    "p{margin:0 0 6pt;line-height:1.2}" +
    ".li{position:relative;padding-left:1.27cm}" +
    ".mk{position:absolute;left:0}" +
    ".mono{font-family:" +
    MONO +
    "}" +
    "a{color:#00f}" +
    ".img{position:absolute;object-fit:contain}" +
    "table{position:absolute;border-collapse:collapse;table-layout:fixed}" +
    "td{box-sizing:border-box;padding:0.12cm 0.25cm;vertical-align:top;line-height:1.2}" +
    "td.h{vertical-align:middle}" +
    strokeCss(SLIDE_STROKE_PT);
  const title = doc.title?.map((run) => run.text).join("") ?? "";
  return (
    '<!doctype html><html lang="mn" translate="no"><head><meta charset="utf-8">' +
    '<meta name="google" content="notranslate">' +
    "<title>" +
    escapeAttr(title.replace(/\s*\n\s*/g, " ")) +
    "</title><style>" +
    css +
    "</style></head><body>" +
    pages.join("") +
    "</body></html>"
  );
}
