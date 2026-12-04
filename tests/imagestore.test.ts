import { test } from "node:test";
import assert from "node:assert/strict";
import { createImageStore } from "../src/files/images.ts";

test("зургийн store-ууд бие биеэсээ тусдаа төлөвтэй", () => {
  const first = createImageStore();
  const second = createImageStore();
  const saved: string[] = [];
  let heard = 0;
  first.persistTo((src) => saved.push(src));
  const off = first.onChange(() => heard++);
  const blob = new Blob(["png"], { type: "image/png" });
  first.put("a.png", blob);
  assert.equal(first.blob("a.png"), blob);
  assert.match(first.url("a.png") ?? "", /^blob:/);
  assert.equal(second.blob("a.png"), null);
  assert.deepEqual(saved, ["a.png"]);
  assert.equal(first.freePath("a.png", blob), "a.png");
  assert.equal(
    first.freePath("a.png", new Blob(["other"], { type: "image/png" })),
    "a-2.png",
  );
  second.restore([["b.png", blob]]);
  second.restore([["b.png", blob]]);
  assert.equal(second.blob("b.png"), blob);
  assert.equal(first.isBlockedRemote("https://x/y.png"), true);
  assert.equal(first.url("https://x/y.png"), null);
  first.allowRemote(["https://x/y.png"]);
  assert.equal(first.url("https://x/y.png"), "https://x/y.png");
  first.clear();
  first.clear();
  off();
  assert.equal(first.blob("a.png"), null);
  assert.equal(heard, 3);
});

test("баримт бүрийн зураг тусдаа, хуучин слотгүй зураг бүгдэд харагдана", () => {
  let scope = "A";
  const store = createImageStore(() => scope);
  const saved: string[] = [];
  store.persistTo((key) => saved.push(key));
  const a = new Blob(["a"], { type: "image/png" });
  const legacy = new Blob(["old"], { type: "image/png" });
  store.restore([["old.png", legacy]]);
  store.put("logo.png", a);
  assert.deepEqual(saved, ["A\u0000logo.png"]);
  assert.equal(store.blob("logo.png"), a);
  scope = "B";
  assert.equal(store.blob("logo.png"), null);
  assert.equal(store.blob("old.png"), legacy);
  assert.equal(store.freePath("logo.png", a), "logo.png");
});

test("ижил хэмжээ, огноотой өөр зургийг дарж бичихгүй", () => {
  const store = createImageStore();
  const first = new File(["aa"], "p.png", {
    type: "image/png",
    lastModified: 1,
  });
  const second = new File(["bb"], "p.png", {
    type: "image/png",
    lastModified: 1,
  });
  store.put("p.png", first);
  assert.equal(store.freePath("p.png", second), "p-2.png");
});
