import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { errors, openPage, ready, startApp, type App } from "./harness.ts";

let app: App;
before(async () => {
  app = await startApp();
});
after(async () => {
  await app.close();
});

test("нарийн дэлгэцэд доод цэс төгсгөл хүртэл гүйж, буцаж татагдахгүй", async () => {
  const context = await app.context();
  const page = await openPage(app, context);
  await page.setViewportSize({ width: 900, height: 700 });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#editor");
  await ready(page);
  const max = await page.evaluate(() => {
    const bar = document.querySelector<HTMLElement>(".toolbar")!;
    return bar.scrollWidth - bar.clientWidth;
  });
  assert.ok(max > 0);
  await page.evaluate(() => {
    const bar = document.querySelector<HTMLElement>(".toolbar")!;
    bar.scrollLeft = 0;
  });
  await page.waitForTimeout(300);
  const end = page.locator(".toolbar ~ .scroll-arrow.is-end").first();
  await end.waitFor({ state: "visible" });
  await end.click();
  await page.waitForTimeout(1200);
  const gap = await page.evaluate(() => {
    const bar = document.querySelector<HTMLElement>(".toolbar")!;
    const open = document.querySelector<HTMLElement>("#openBtn")!;
    return (
      open.getBoundingClientRect().right - bar.getBoundingClientRect().right
    );
  });
  assert.ok(gap <= 1, String(gap));
  assert.equal(await end.isVisible(), false);
  assert.deepEqual(errors(page), []);
});

test("editor startup and help share theme changes while preserving an old preference through reset", async () => {
  const context = await app.context();
  const help = await context.newPage();
  await help.emulateMedia({ colorScheme: "light" });
  await help.goto(new URL("zaavar/", app.url).href);
  await help.evaluate(() => localStorage.setItem("theme", "dark"));
  await help.reload();
  assert.equal(await help.locator("html").getAttribute("data-theme"), "dark");
  const editor = await openPage(app, context);
  await editor.emulateMedia({ colorScheme: "light" });
  assert.equal(await editor.locator("html").getAttribute("data-theme"), "dark");
  await help.locator("#theme").click();
  await editor.waitForFunction(
    () => document.documentElement.dataset.theme === "light",
  );
  assert.equal(
    await help.evaluate(() => localStorage.getItem("theme")),
    "dark",
  );
  await editor
    .locator("#themeBtn")
    .evaluate((el: HTMLButtonElement) => el.click());
  await help.waitForFunction(
    () => document.documentElement.dataset.theme === "dark",
  );
  await editor.evaluate(() => sessionStorage.setItem("mn-spell:wipe", "1"));
  await editor.reload();
  await ready(editor);
  await help.waitForFunction(
    () => document.documentElement.dataset.theme === "light",
  );
  assert.equal(
    await editor.locator("html").getAttribute("data-theme"),
    "light",
  );
  assert.equal(
    await editor.evaluate(() => localStorage.getItem("theme")),
    "dark",
  );
  await help.reload();
  assert.equal(await help.locator("html").getAttribute("data-theme"), "light");
  await context.close();
});
