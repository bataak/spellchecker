import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  answer,
  editor,
  errors,
  openFile,
  openPage,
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

const fileCount = (page: import("playwright").Page): Promise<number> =>
  page.evaluate(
    () =>
      (JSON.parse(localStorage.getItem("mdFiles") ?? "[]") as unknown[]).length,
  );

test("дискэн дээр өөрчлөгдсөн файлыг дахин нээхэд шинэ талбар үүсгэхгүй шинэчилнэ", async () => {
  const path = join(mkdtempSync(join(tmpdir(), "reopen-")), "a.txt");
  writeFileSync(path, "ХУУЧИН агуулга");
  const page = await openPage(app, await app.context());
  await openFile(page, path);
  assert.equal(await editor(page), "ХУУЧИН агуулга");
  assert.equal(await fileCount(page), 1);

  writeFileSync(path, "ШИНЭ агуулга");
  await openFile(page, path);
  assert.equal(await editor(page), "ШИНЭ агуулга");
  assert.equal(await fileCount(page), 1);

  writeFileSync(path, "ХУУЧИН агуулга");
  await openFile(page, path);
  assert.equal(await editor(page), "ХУУЧИН агуулга");
  assert.equal(await fileCount(page), 1);

  await typeAtEnd(page, " засвар");
  writeFileSync(path, "ГУРАВ дахь агуулга");
  await openFile(page, path);
  await page
    .getByText("«a.txt» файл дискэн дээр өөрчлөгджээ. Файлыг дахин дуудах уу?")
    .waitFor();
  await answer(page, "Болих");
  await page.waitForTimeout(400);
  assert.equal(await editor(page), "ХУУЧИН агуулга засвар");

  await openFile(page, path);
  await answer(page, "Дахин дуудах");
  await page.waitForTimeout(600);
  assert.equal(await editor(page), "ГУРАВ дахь агуулга");
  assert.equal(await fileCount(page), 1);
  assert.deepEqual(errors(page), []);
});

async function openWatchedFile(page: import("playwright").Page): Promise<void> {
  await page.evaluate(() => {
    const name = "R&D.txt";
    const area = document.documentElement;
    const handle = {
      name,
      kind: "file",
      getFile: async () =>
        new File([area.dataset.diskText ?? "first"], name, {
          type: "text/plain",
          lastModified: Number(area.dataset.diskStamp ?? 1),
        }),
    };
    Object.defineProperty(window, "showOpenFilePicker", {
      configurable: true,
      value: async () => [handle],
    });
  });
  await page.click("#openBtn");
  await page.locator(".project-menu-item").first().click();
  await page.waitForFunction(
    () =>
      document.querySelector<HTMLTextAreaElement>("#editor")?.value === "first",
  );
}

async function returnToChangedFile(
  page: import("playwright").Page,
  contents: string,
) {
  await page.evaluate((text) => {
    document.documentElement.dataset.diskText = text;
    document.documentElement.dataset.diskStamp = "2";
    window.dispatchEvent(new Event("focus"));
  }, contents);
}

test("an unreadable disk revision can be retried on the next window focus", async () => {
  const page = await openPage(app, await app.context());
  await openWatchedFile(page);
  await returnToChangedFile(page, "\u0000");
  await page.locator("#openBtn", { hasText: "Нээх боломжгүй" }).waitFor();
  assert.doesNotMatch(
    await page.locator("#statusText").innerText(),
    /шинэчиллээ/,
  );
  await returnToChangedFile(page, "corrected");
  await page.waitForFunction(
    () =>
      document.querySelector<HTMLTextAreaElement>("#editor")?.value ===
      "corrected",
  );
  assert.equal(await fileCount(page), 1);
});

test("a disk-change notice displays the original filename", async () => {
  const page = await openPage(app, await app.context());
  await openWatchedFile(page);
  await returnToChangedFile(page, "second");
  await page.locator("#statusText", { hasText: "шинэчиллээ" }).waitFor();
  assert.equal(
    await page.locator("#statusText").innerText(),
    "«R&D.txt» дискэн дээр өөрчлөгдсөн тул шинэчиллээ",
  );
});

test("a JSON file from the browser picker reopens and downloads with its original name", async () => {
  const page = await openPage(app, await app.context());
  const original = '{"үг":"ном"}';
  await openFile(page, {
    name: "terms.json",
    mimeType: "application/json",
    buffer: Buffer.from(original),
  });
  assert.equal(await editor(page), original);
  await typeAtEnd(page, "\n");
  const downloaded = page.waitForEvent("download");
  await page.click("#saveBtn");
  const file = await downloaded;
  assert.equal(file.suggestedFilename(), "terms.json");
  const stream = await file.createReadStream();
  assert.ok(stream);
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  assert.equal(Buffer.concat(chunks).toString("utf8"), original + "\n");
});
