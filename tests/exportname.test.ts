import { test } from "node:test";
import assert from "node:assert/strict";
import { savedName, stripExt, withExt } from "../src/export/exportformats.ts";

test("цэгтэй нэрт өргөтгөл нэмнэ", () => {
  assert.equal(withExt("тайлан 12.10", "txt"), "тайлан 12.10.txt");
  assert.equal(withExt("тайлан", "pdf"), "тайлан.pdf");
  assert.equal(withExt("тайлан.pdf", "pdf"), "тайлан.pdf");
});

test("зөвхөн мэдэгдэх өргөтгөлийг хасна", () => {
  assert.equal(stripExt("report.final.txt"), "report.final");
  assert.equal(stripExt(stripExt("report.final.txt")), "report.final");
  assert.equal(stripExt("тайлан 1.2.txt"), "тайлан 1.2");
  assert.equal(stripExt("баримт.docx"), "баримт");
});

test("mdown өргөтгөлийг мэдэгдэх өргөтгөлд тооцно", () => {
  assert.equal(stripExt("notes.mdown"), "notes");
  assert.equal(withExt("notes.mdown", "md"), "notes.mdown");
});

test("savedName: нэрийн хэсэг хоосон бол анхны нэрийг өгнө", () => {
  assert.equal(
    savedName(".txt", "2026-10-28-0018", "txt"),
    "2026-10-28-0018.txt",
  );
  assert.equal(savedName("  ", "тайлан", "md"), "тайлан.md");
  assert.equal(savedName(" . txt", "тайлан", "txt"), " . txt".trim() + ".txt");
  assert.equal(savedName(" захидал ", "тайлан", "pdf"), "захидал.pdf");
  assert.equal(savedName("audit-report.pdf", "т", "docx"), "audit-report.docx");
  assert.equal(savedName("notes.mdown", "т", "md"), "notes.mdown");
});

test("savedName: нэрийн төгсгөлийн илүү цэгийг арилгана", () => {
  const stamp = "2026-12-21-1030";
  assert.equal(savedName("тайлан.", stamp, "txt"), "тайлан.txt");
  assert.equal(savedName("тайлан. ", stamp, "txt"), "тайлан.txt");
  assert.equal(savedName("тайлан.txt.", stamp, "txt"), "тайлан.txt");
  assert.equal(savedName("тайлан..docx", stamp, "docx"), "тайлан.docx");
  assert.equal(savedName("тайлан..docx", stamp, "pdf"), "тайлан.pdf");
  assert.equal(savedName("тайлан 12.10", stamp, "txt"), "тайлан 12.10.txt");
  assert.equal(savedName("report.final.txt", stamp, "txt"), "report.final.txt");
});

test("savedName: зөвхөн цэгээс тогтсон нэрийг хоосонд тооцно", () => {
  for (const typed of [".", "..", "..txt", ". ."])
    assert.equal(
      savedName(typed, "2026-12-21-1030", "txt"),
      "2026-12-21-1030.txt",
    );
});
