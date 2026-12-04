import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { strFromU8, unzipSync } from "fflate";
import { openPage, reload, startApp } from "./harness.ts";

test("Word downloads retain each Markdown document's own logo after reload", async (t) => {
  const app = await startApp();
  t.after(() => app.close());
  const page = await openPage(app, await app.context());
  async function openMarkdown(title: string): Promise<void> {
    await page.click("#openBtn");
    const [chooser] = await Promise.all([
      page.waitForEvent("filechooser"),
      page.locator(".project-menu-item").first().click(),
    ]);
    await chooser.setFiles({
      name: title + ".md",
      mimeType: "text/markdown",
      buffer: Buffer.from("# " + title + "\n\n![](logo.png)"),
    });
    await page.waitForFunction(
      (title) =>
        document
          .querySelector<HTMLTextAreaElement>("#editor")
          ?.value.startsWith("# " + title),
      title,
    );
  }
  async function pickLogo(color: string): Promise<Buffer> {
    const base64 = await page.evaluate((color) => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 2;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 2, 2);
      return canvas.toDataURL("image/png").split(",")[1]!;
    }, color);
    const bytes = Buffer.from(base64, "base64");
    await page.click("#saveBtn", { modifiers: ["Shift"] });
    await page.locator('.export-format[data-format="docx"]').click();
    const [chooser] = await Promise.all([
      page.waitForEvent("filechooser"),
      page.locator('.export-pick[data-src="logo.png"]').click(),
    ]);
    await chooser.setFiles({
      name: "logo.png",
      mimeType: "image/png",
      buffer: bytes,
    });
    await page.locator(".export-pick").waitFor({ state: "hidden" });
    await page.locator(".export-cancel").click();
    return bytes;
  }
  async function checkDownload(title: string, image: Buffer): Promise<void> {
    await page.click("#saveBtn", { modifiers: ["Shift"] });
    await page.locator('.export-format[data-format="docx"]').click();
    await page.locator(".export-name").fill(title + ".pdf");
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.locator(".export-confirm").click(),
    ]);
    assert.equal(download.suggestedFilename(), title + ".docx");
    const pkg = unzipSync(await readFile((await download.path())!));
    assert.match(strFromU8(pkg["word/document.xml"]!), new RegExp(title));
    assert.deepEqual(Buffer.from(pkg["word/media/image1.png"]!), image);
  }
  await openMarkdown("First");
  const first = await pickLogo("red");
  await checkDownload("First", first);
  await openMarkdown("Second");
  const second = await pickLogo("blue");
  await checkDownload("Second", second);
  await reload(page);
  await checkDownload("Second", second);
  assert.notDeepEqual(first, second);
});

test("keyboard focus stays in the mobile Export dialog until Escape", async (t) => {
  const app = await startApp();
  t.after(() => app.close());
  const page = await openPage(app, await app.context());
  await page.setViewportSize({ width: 390, height: 844 });
  const editor = page.locator("#editor");
  const text = "draft before opening export";
  await editor.fill(text);
  await page.keyboard.press("Control+Alt+s");
  const dialog = page.locator(".export-backdrop");
  await dialog.waitFor({ state: "visible" });
  for (const key of ["Shift+Tab", "Shift+Tab", "Tab", "Tab", "Tab"]) {
    await page.keyboard.press(key);
    assert.equal(
      await dialog.evaluate((el) => el.contains(document.activeElement)),
      true,
    );
  }
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await editor.inputValue(), text);
});
