import test from "node:test";
import assert from "node:assert/strict";

import "fake-indexeddb/auto";
import { installDom } from "./helpers/dom.ts";

const dom = installDom('<textarea id="ed"></textarea>');

const { createOfficeSession } = await import("../src/app/officesession.ts");
const { parse } = await import("../src/markdown.ts");
const { findTemplate } = await import("../src/doc/templates.ts");
const { applyTemplate } = await import("../src/office/apply.ts");
const { buildDocx } = await import("../src/office/docx/create.ts");
const { loadOfficeFile, saveOfficeFile } =
  await import("../src/core/storage.ts");

test.after(() => dom.close());

const DOCX_TYPE =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

function docx(): File {
  const doc = applyTemplate(parse("Монгол улс"), findTemplate("report")!);
  return new File([buildDocx(doc, { toc: false })], "a.docx", {
    type: DOCX_TYPE,
  });
}

function setup(slot = "file-a") {
  const area = document.querySelector<HTMLTextAreaElement>("#ed")!;
  area.value = "";
  area.readOnly = false;
  const calls: string[] = [];
  const session = createOfficeSession({
    slot: () => slot,
    markSaved: () => calls.push("saved"),
    editor: {
      el: area,
      replace: async (text: string) => {
        calls.push("replace");
        area.value = text;
      },
      settle: async () => {
        calls.push("settle");
      },
    } as never,
    status: {
      set: (html: string) => calls.push("set:" + html),
      hold: (html: string) => calls.push("hold:" + html),
      release: () => calls.push("release"),
      shown: () => "",
    } as never,
    showSource: (source) =>
      calls.push(
        "source:" + source.kind + ":" + ("name" in source ? source.name : ""),
      ),
    baseline: () => calls.push("baseline"),
    syncFixButtons: () => calls.push("fix"),
    onModeChange: (active) => calls.push("mode:" + active),
  });
  return { area, calls, session };
}

test("officeSession: docx-ийг уншаад засвар хийх боломжгүй горимд харуулна", async () => {
  const { area, calls, session } = setup();
  const file = docx();
  assert.equal(await session.open(file), true);
  assert.equal(session.active()?.format, "docx");
  assert.equal(session.file(), file);
  assert.equal(area.readOnly, true);
  assert.match(area.value, /Монгол улс/);
  for (const step of ["baseline", "source:office:a.docx", "mode:true", "fix"])
    assert.ok(calls.includes(step), step);
  session.close();
  await session.settled();
  assert.equal(session.active(), null);
  assert.equal(area.readOnly, false);
  assert.equal(calls.at(-1), "mode:false");
});

test("officeSession: хадгалсан засвартай нээж, сэргээж чадахгүй бол мэдэгдэнэ", async () => {
  const restored = setup();
  await restored.session.open(docx(), "Монгол Улс\n\n1");
  assert.match(restored.area.value, /Монгол Улс/);
  const lost = setup();
  await lost.session.open(docx(), "огт\nөөр\nбичвэр\nмөрүүд");
  assert.ok(lost.calls.includes("hold:Өмнөх засваруудыг сэргээж чадсангүй"));
  lost.session.park("slot-1");
  await lost.session.settled();
  assert.equal(lost.session.active(), null);
  lost.session.park("slot-2");
});

test("officeSession: танихгүй, эвдэрсэн, цуцлагдсан файлыг зохицуулна", async () => {
  const { calls, session } = setup();
  assert.equal(await session.open(new File(["x"], "a.txt")), false);
  assert.equal(
    await session.open(new File(["not a zip"], "b.docx", { type: DOCX_TYPE })),
    true,
  );
  assert.ok(calls.some((call) => call.startsWith("hold:")));
  assert.equal(await session.open(docx(), undefined, () => true), true);
  assert.equal(session.active(), null);
  assert.equal(await session.save(), false);
  assert.equal(await session.restore("a.docx"), false);
});

test("officeSession: queue алдаатай ажлыг алгасаад дараагийнхыг гүйцэтгэнэ", async () => {
  const { session } = setup();
  const order: string[] = [];
  session.queue(async () => {
    order.push("a");
    throw new Error("x");
  });
  session.queue(async () => {
    order.push("b");
  });
  await session.settled();
  assert.deepEqual(order, ["a", "b"]);
});

test("officeSession: нээсэн файлыг слотоор нь хадгалж, хадгалсан төлөв тэмдэглэнэ", async () => {
  const a = setup("file-a");
  await a.session.open(docx());
  await a.session.settled();
  assert.ok(a.calls.includes("saved"));
  assert.equal((await loadOfficeFile("file-a"))?.name, "a.docx");
  assert.equal(await loadOfficeFile(), null);
  const other = new File([docx()], "b.docx", { type: DOCX_TYPE });
  await saveOfficeFile(other, "file-b");
  const b = setup("file-b");
  assert.equal(await b.session.restore("a.docx"), false);
  assert.equal(await b.session.restore("b.docx"), true);
});

test("officeSession: хуучин слотгүй бичлэгийг нэрээр нь шилжүүлж сэргээнэ", async () => {
  await saveOfficeFile(new File([docx()], "old.docx", { type: DOCX_TYPE }));
  const { session } = setup("file-old");
  assert.equal(await session.restore("old.docx"), true);
  assert.equal((await loadOfficeFile("file-old"))?.name, "old.docx");
  assert.equal(await loadOfficeFile(), null);
});
