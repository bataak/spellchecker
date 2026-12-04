import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { editor, openPage, startApp, type App } from "./harness.ts";

let app: App;
before(async () => {
  app = await startApp();
});
after(() => app.close());

test("Export цонхноос Tab-аар гарч ард буй бичвэрийг засахгүй", async () => {
  const page = await openPage(app, await app.context());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    const area = document.querySelector<HTMLTextAreaElement>("#editor")!;
    area.value = "Ноорог.";
    area.dispatchEvent(new InputEvent("input", { bubbles: true }));
    area.focus();
  });
  await page.keyboard.press("ControlOrMeta+Alt+s");
  await page.locator(".export-name").waitFor();
  const inside = () =>
    page.evaluate(() =>
      document
        .querySelector(".export-backdrop")!
        .contains(document.activeElement),
    );
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Shift+Tab");
    assert.equal(await inside(), true, "Shift+Tab " + i);
  }
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    assert.equal(await inside(), true, "Tab " + i);
  }
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".export-backdrop").isHidden(), true);
  assert.equal(await editor(page), "Ноорог.");
  await page.close();
});
