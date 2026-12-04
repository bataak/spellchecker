import test from "node:test";
import assert from "node:assert/strict";

import { missingImages } from "../src/export/exportformats.ts";
import { clearImages, putImage } from "../src/files/images.ts";

test("missingImages: өгөгдөлгүй дотоод зургийг давхардалгүй жагсаана", () => {
  clearImages();
  const text =
    "![](a.png) ба ![](a.png)\n\n- ![](b.jpg)\n\n![](https://x.mn/c.png)\n";
  assert.deepEqual(missingImages(text), ["a.png", "b.jpg"]);
  putImage("a.png", new Blob([new Uint8Array([1])], { type: "image/png" }));
  assert.deepEqual(missingImages(text), ["b.jpg"]);
  clearImages();
});

test("verbatim доторх \\includegraphics жишээг PDF-д хэвээр үлдээнэ", async () => {
  const { rewritePdfImages } = await import("../src/export/exportformats.ts");
  const code =
    "\\begin{verbatim}\nа\n\\includegraphics[width=1cm]{logo.png}\nб\n\\end{verbatim}\n";
  assert.equal(rewritePdfImages(code, new Map()), code);
  assert.equal(
    rewritePdfImages(
      "\\includegraphics[w]{x.png}",
      new Map([["x.png", "image1.png"]]),
    ),
    "\\includegraphics[w]{image1.png}",
  );
});
