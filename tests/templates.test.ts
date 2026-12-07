import test from "node:test";
import assert from "node:assert/strict";

import {
  rawGet,
  rawSet,
  resetSession,
  resetStorage,
} from "./helpers/mock-storage.ts";
import {
  createDraftStore,
  loadTemplateId,
  migrateLegacyDrafts,
} from "../src/slots/slotstore.ts";
import {
  LEGACY_TEMPLATES,
  TEMPLATE_GROUPS,
  TEMPLATES,
  findTemplate,
  hostTemplate,
  isPlain,
} from "../src/doc/templates.ts";

test("зургаан талбар, гурван бүлэг", () => {
  assert.deepEqual(
    TEMPLATES.map((t) => t.name),
    ["Бичвэр 1", "Бичвэр 2", "Албан бичиг", "Тайлан", "Илтгэл", "Судалгаа"],
  );
  assert.deepEqual(
    TEMPLATE_GROUPS.map((g) => g.name),
    ["Алдаа шалгах", "Markdown", "LaTeX"],
  );
  const grouped = TEMPLATE_GROUPS.flatMap((g) => g.ids);
  assert.deepEqual([...grouped].sort(), TEMPLATES.map((t) => t.id).sort());
});

test("isPlain: бичвэрийн талбар .txt, бусад нь markdown", () => {
  assert.equal(isPlain("plain"), true);
  assert.equal(isPlain("plain2"), true);
  assert.equal(isPlain("letter"), false);
  assert.equal(isPlain("report"), false);
  assert.equal(isPlain("slides"), false);
  assert.equal(isPlain("article"), true);
});

test("хасагдсан загвар бүр одоо байгаа талбар уруу заана", () => {
  for (const target of Object.values(LEGACY_TEMPLATES))
    assert.ok(findTemplate(target), target);
});

test("хуучин ноорог шинэ талбартаа нийлнэ", () => {
  resetStorage();
  rawSet("mdDraft:report", "тайлан");
  rawSet("mdDraft:essay", "эссе");
  rawSet("mdDraft:application", "өргөдөл");

  const pending = migrateLegacyDrafts("plain", createDraftStore());

  assert.deepEqual(pending, []);
  assert.equal(rawGet("mdDraft:report"), "тайлан\n\nэссе");
  assert.equal(rawGet("mdDraft:letter"), "өргөдөл");
  assert.equal(rawGet("mdDraft:essay"), null);
  assert.equal(rawGet("mdDraft:application"), null);
});

test("идэвхтэй талбарын хуучин ноорог хадгалагдсаар үлдэнэ", () => {
  resetStorage();
  rawSet("mdDraft:coursework", "бие даалт");

  assert.deepEqual(migrateLegacyDrafts("report", createDraftStore()), [
    "coursework",
  ]);
  assert.equal(rawGet("mdDraft:coursework"), "бие даалт");
});

test("hostTemplate: bichig.sict.edu.mn судалгааны өгүүллээр эхэлнэ", () => {
  assert.equal(hostTemplate("bichig.sict.edu.mn"), "article");
  assert.equal(hostTemplate("bichig.must.edu.mn"), "plain");
  assert.equal(hostTemplate("aldaa.bichig.dev"), "plain");
  assert.equal(hostTemplate(""), "plain");
});

test("loadTemplateId: сонголтгүй үед хаягийн загвар, сонголттой үед сонголт", (t) => {
  Object.defineProperty(globalThis, "location", {
    value: { hostname: "bichig.sict.edu.mn" },
    configurable: true,
  });
  t.after(() => {
    Reflect.deleteProperty(globalThis, "location");
  });
  resetStorage();
  resetSession();
  assert.equal(loadTemplateId(), "article");
  rawSet("mdTemplate", "letter");
  assert.equal(loadTemplateId(), "letter");
  resetStorage();
});

test("loadTemplateId: location байхгүй үед энгийн бичвэр", () => {
  resetStorage();
  resetSession();
  assert.equal(loadTemplateId(), "plain");
});
