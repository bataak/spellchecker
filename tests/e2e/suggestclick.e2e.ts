import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import type { Page } from "playwright";
import {
  errors,
  openPage,
  reload,
  startApp,
  typeAtEnd,
  type App,
} from "./harness.ts";

let app: App;
before(async () => {
  app = await startApp();
});
after(async () => {
  await app.close();
});

async function markCenter(page: Page): Promise<{ x: number; y: number }> {
  const mark = page.locator("#backdrop mark[data-start]").first();
  await mark.waitFor({ state: "attached", timeout: 30000 });
  const box = (await mark.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

const popoverShown = (page: Page): Promise<boolean> =>
  page.locator("#popover").isVisible();

test("гарын байрлалын товч дарахад өөрөө засах талбар нээлттэй үлдэнэ", async () => {
  const page = await openPage(app, await app.context());
  const files = unzipSync(readFileSync(app.files.docx));
  const body = "word/document.xml";
  files[body] = strToU8(
    strFromU8(files[body]!).replace("Ворд баримт байна.", "цщжфцщжфцщжф."),
  );
  await page.locator("#openFile").setInputFiles({
    name: "correction.docx",
    mimeType:
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    buffer: Buffer.from(zipSync(files)),
  });
  const point = await markCenter(page);
  await page.mouse.click(point.x, point.y, { button: "right" });
  await page.click(".pop-fix-open");
  const correction = page.locator(".pop-fix-input");
  await correction.fill("Монгол");
  const original = await page.inputValue("#editor");
  await page.keyboard.press("Control+Backslash");
  await page.click(".layout-chip");
  await page.keyboard.type("x");
  assert.deepEqual(
    [
      await page.inputValue("#editor"),
      await correction.inputValue(),
      await correction.isVisible(),
    ],
    [original, "Монголx", true],
  );
});

test("шинэ хэрэглэгчид горилогч баруун товчоор нээгдэж, зүүн товч сануулга өгнө", async () => {
  const page = await openPage(app, await app.context());
  await typeAtEnd(page, "Монгол хэлний алдаатй үг.\n");
  const point = await markCenter(page);
  await page.mouse.click(point.x, point.y);
  await page.waitForTimeout(300);
  assert.equal(await popoverShown(page), false);
  assert.match(
    (await page.locator("#statusText").textContent()) ?? "",
    /баруун товч/,
  );
  await page.mouse.click(point.x, point.y, { button: "right" });
  await page.locator("#popover .sg").first().waitFor({ state: "visible" });
  assert.equal(await page.locator(".pop-click-box").count(), 0);
  await page.keyboard.press("Escape");
  await page.locator("#settingsBtn").click();
  await page.locator(".settings-option", { hasText: "Зүүн" }).click();
  await page.locator(".settings .tbtn", { hasText: "Хаах" }).click();
  await page.mouse.click(point.x, point.y);
  await page.locator("#popover .sg").first().waitFor({ state: "visible" });
  assert.deepEqual(errors(page), []);
});

test("хуучин хэрэглэгчээс зүүн товчоор дарахад сонголт асууна", async () => {
  const page = await openPage(app, await app.context());
  await typeAtEnd(page, "Монгол хэлний алдаатй үг.\n");
  await page.evaluate(() => localStorage.removeItem("mn-spell:suggest-click"));
  await reload(page);
  const point = await markCenter(page);
  await page.mouse.click(point.x, point.y);
  await page.locator(".pop-ask").waitFor({ state: "visible" });
  assert.ok(await page.locator("#popover .sg").first().isVisible());
  await page.locator('.pop-ask-btn[data-mode="left"]').click();
  assert.equal(await page.locator(".pop-ask").count(), 0);
  await page.mouse.click(5, 5);
  await page.locator("#settingsBtn").click();
  assert.equal(
    await page
      .locator(".settings-option", { hasText: "Зүүн" })
      .locator("input")
      .isChecked(),
    true,
  );
  assert.deepEqual(errors(page), []);
});

test("баруун товч заагчийн биш, хулганы доорх үгийн горилогчийг харуулна", async () => {
  const page = await openPage(app, await app.context());
  await typeAtEnd(page, "алдаатй үг, Монголл хэл.\n");
  const second = page.locator('#backdrop mark[data-start="12"]');
  await second.waitFor({ state: "attached", timeout: 30000 });
  await page.evaluate(() => {
    const area = document.querySelector<HTMLTextAreaElement>("#editor")!;
    area.focus();
    area.setSelectionRange(2, 2);
  });
  const box = (await second.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2, {
    button: "right",
  });
  await page
    .locator("#popover .sg", { hasText: "Монгол" })
    .first()
    .waitFor({ state: "visible" });
  assert.deepEqual(errors(page), []);
});

test("тохиргооны цонх сэдэв, үсгийн хэмжээг сольж, толийн цонхнуудыг нээнэ", async () => {
  const page = await openPage(app, await app.context());
  const theme = () =>
    page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  const before = await theme();
  await page.locator("#settingsBtn").click();
  const other = before === "dark" ? "Гэрэлтэй" : "Бараан";
  await page.locator(".settings-option", { hasText: other }).click();
  assert.notEqual(await theme(), before);
  await page.locator('.settings-btn[aria-label="Үсэг томруулах"]').click();
  assert.equal(await page.locator(".settings-value").textContent(), "110%");
  await page.locator(".settings-btn", { hasText: "Алгасах үгс" }).click();
  await page.locator(".ignore-overlay").waitFor({ state: "visible" });
  assert.equal(await page.locator("dialog.settings[open]").count(), 1);
  await page.locator(".ignore-close").click();
  assert.equal(await page.locator("dialog.settings[open]").count(), 1);
  await page.locator(".settings-btn", { hasText: "Тайлбар толь" }).click();
  await page.locator(".dict-overlay").waitFor({ state: "visible" });
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("dialog.settings[open]").count(), 1);
  const options = page.locator(".settings-measure .measure-opt:enabled");
  assert.ok((await options.count()) > 1);
  const target = options.and(page.locator(':not([aria-checked="true"])'));
  const layout = await target.first().getAttribute("data-layout");
  await target.first().click();
  assert.equal(
    await page
      .locator(`.settings-measure .measure-opt[data-layout="${layout}"]`)
      .getAttribute("aria-checked"),
    "true",
  );
  assert.equal(await page.locator("dialog.settings[open]").count(), 1);
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("dialog.settings[open]").count(), 0);
  assert.deepEqual(errors(page), []);
});

test("тохиргоо доод цэсийн товч, Ctrl+\\, шалгалтыг унтрааж хадгална", async () => {
  const page = await openPage(app, await app.context());
  await page.locator("#settingsBtn").click();
  const toolbar = (label: string) =>
    page
      .locator(".settings-field", { hasText: "Харуулах товчнууд" })
      .locator(".settings-option", { hasText: label })
      .click();
  assert.equal(await page.locator(".settings-chips").isVisible(), false);
  await toolbar("Дэлгэрэнгүй");
  assert.equal(await page.locator("#pasteBtn").isVisible(), true);
  await toolbar("Бусад");
  await page.locator('.settings-chip[data-tool="print"]').click();
  assert.equal(await page.locator("#printBtn").isVisible(), false);
  const off = (group: string) =>
    page
      .locator(".settings-field", { hasText: group })
      .locator(".settings-option", { hasText: "Идэвхгүй" })
      .click();
  await off("Ctrl+");
  await off("Цэвэрлэх");
  await off("Америк англи толь");
  assert.equal(
    await page.evaluate(() =>
      (localStorage.getItem("mn-spell:en-variants") ?? "").includes("en_US"),
    ),
    false,
  );
  await page.keyboard.press("Escape");
  await reload(page);
  assert.equal(await page.locator("#printBtn").isVisible(), false);
  await page.click("#editor");
  await page.keyboard.press("Control+Backslash");
  assert.equal(await page.locator(".layout-chip").isVisible(), false);
  await typeAtEnd(page, "<b>тест</b>\n");
  await page.waitForTimeout(800);
  assert.equal(await page.locator("#cleanBtn").isVisible(), false);
  assert.deepEqual(errors(page), []);
});

test("доод цэсийн нуусан товч ачааллын эхнээс харагдахгүй", async () => {
  const context = await app.context();
  const page = await context.newPage();
  await page.goto(app.url, { waitUntil: "domcontentloaded" });
  assert.equal(
    await page.evaluate(() =>
      document.documentElement.getAttribute("data-tools-off"),
    ),
    "font paste",
  );
  assert.equal(
    await page.evaluate(
      () => getComputedStyle(document.querySelector("#pasteBtn")!).display,
    ),
    "none",
  );
  await page.close();
});

test("монгол толийг унтраахад улаан зураас арилж, дэлгэрэнгүй цэст бүх товч гарна", async () => {
  const page = await openPage(app, await app.context());
  await page.setViewportSize({ width: 1600, height: 900 });
  await typeAtEnd(page, "Монгол хэлний алдаатй үг.\n");
  await page
    .locator("#backdrop mark[data-start]")
    .first()
    .waitFor({ state: "attached", timeout: 30000 });
  await page.locator("#settingsBtn").click();
  const pick = (field: string, label: string) =>
    page
      .locator(".settings-field", { hasText: field })
      .locator(".settings-option", { hasText: label })
      .click();
  await pick("Монгол толь", "Идэвхгүй");
  await page
    .locator("#backdrop mark[data-start]")
    .first()
    .waitFor({ state: "detached", timeout: 15000 });
  await pick("Монгол толь", "Идэвхтэй");
  await page
    .locator("#backdrop mark[data-start]")
    .first()
    .waitFor({ state: "attached", timeout: 15000 });
  await pick("Харуулах товчнууд", "Дэлгэрэнгүй");
  assert.equal(await page.locator(".toolbar .ignorectl").isVisible(), true);
  assert.equal(await page.locator("#printBtn").isVisible(), true);
  assert.equal(await page.locator("#printBtn").isDisabled(), true);
  await pick("Харуулах товчнууд", "Хураангуй");
  assert.equal(await page.locator(".toolbar .ignorectl").isVisible(), false);
  assert.equal(await page.locator("#printBtn").isVisible(), false);
  assert.deepEqual(errors(page), []);
});

test("доод цэс багтахгүй үед дэлгэцийн өргөнөөр эсвэл гүйлгэдэг", async () => {
  const page = await openPage(app, await app.context());
  await page.setViewportSize({ width: 800, height: 900 });
  await page.locator("#settingsBtn").click();
  const pick = (label: string) =>
    page
      .locator(".settings-field", { hasText: "Багтахгүй үед" })
      .locator(".settings-option", { hasText: label })
      .click();
  await page
    .locator(".settings-field", { hasText: "Харуулах товчнууд" })
    .locator(".settings-option", { hasText: "Дэлгэрэнгүй" })
    .click();
  const state = () =>
    page.evaluate(() => {
      const bar = document.querySelector<HTMLElement>(".toolbar")!;
      const editor = document.querySelector<HTMLElement>(".editor-wrap")!;
      return {
        wide: document.documentElement.dataset.toolbar === "wide",
        inside:
          bar.getBoundingClientRect().width <=
          editor.getBoundingClientRect().width + 1,
        scrolls: bar.scrollWidth > bar.clientWidth,
      };
    });
  await page.waitForTimeout(300);
  assert.deepEqual(await state(), { wide: false, inside: true, scrolls: true });
  await pick("Дэлгэцийн өргөнөөр");
  await page.waitForTimeout(300);
  assert.equal((await state()).wide, true);
  await pick("Гүйлгэх");
  await page.waitForTimeout(300);
  assert.deepEqual(await state(), { wide: false, inside: true, scrolls: true });
  assert.deepEqual(errors(page), []);
});

test("тохиргоо focus-ыг дотроо барьж, толь цонх монгол толины төлөвийг харуулна", async () => {
  const page = await openPage(app, await app.context());
  await page.locator("#settingsBtn").click();
  for (let i = 0; i < 60; i += 1) await page.keyboard.press("Tab");
  assert.equal(
    await page.evaluate(() =>
      document
        .querySelector("dialog.settings")!
        .contains(document.activeElement),
    ),
    true,
  );
  await page
    .locator(".settings-field", { hasText: "Монгол толь" })
    .locator(".settings-option", { hasText: "Идэвхгүй" })
    .click();
  await page.keyboard.press("Escape");
  await page.click("#editor");
  await page.keyboard.press("ControlOrMeta+Shift+KeyL");
  const mn = page.locator(".dict-menu input.dict-mn-box");
  await mn.waitFor({ state: "visible" });
  assert.equal(await mn.isChecked(), false);
  await mn.check();
  assert.equal(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("mn-spell:prefs") ?? "{}").flags
          .mongolian,
    ),
    true,
  );
  assert.deepEqual(errors(page), []);
});

test("Ctrl+, тохиргоог нээнэ", async () => {
  const page = await openPage(app, await app.context());
  await page.click("#editor");
  await page.keyboard.press("ControlOrMeta+Comma");
  await page.locator("dialog.settings[open]").waitFor({ state: "visible" });
  assert.match(
    (await page.locator("#settingsBtn").getAttribute("title")) ?? "",
    /Ctrl\+,|⌘,/,
  );
  assert.deepEqual(errors(page), []);
});
