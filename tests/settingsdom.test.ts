import test from "node:test";
import assert from "node:assert/strict";

import { installDom } from "./helpers/dom.ts";

const dom = installDom('<button id="settingsBtn"></button>');
const win = dom.window as unknown as Record<string, unknown>;
win.matchMedia = () => ({ matches: false });
const proto = (dom.window as unknown as typeof globalThis).HTMLDialogElement
  .prototype;
proto.show ??= function (this: HTMLDialogElement) {
  this.open = true;
};
proto.close ??= function (this: HTMLDialogElement) {
  this.open = false;
};

const { initSettings } = await import("../src/ui/settings.ts");

test.after(() => dom.close());

test("settings: сонголтуудыг харуулж, өөрчлөлтийг дамжуулна", () => {
  const calls: string[] = [];
  let left = false;
  let dark = false;
  let scale = 1;
  initSettings({
    button: document.querySelector<HTMLElement>("#settingsBtn"),
    leftClick: () => left,
    setLeftClick: (on) => {
      left = on;
    },
    dark: () => dark,
    toggleTheme: () => {
      dark = !dark;
    },
    fontScale: () => scale,
    font: (step) => {
      scale += step === "inc" ? 0.1 : step === "dec" ? -0.1 : 1 - scale;
    },
    openDictMenu: () => calls.push("dict"),
    openDefDicts: () => calls.push("def"),
    openIgnored: () => calls.push("ignored"),
    mirrorLayout: (target) => {
      calls.push(target ? "mirror" : "unmirror");
      target?.append(document.createElement("button"));
    },
  });
  document.querySelector<HTMLElement>("#settingsBtn")!.click();
  const dialog = document.querySelector<HTMLDialogElement>("dialog.settings")!;
  assert.equal(dialog.open, true);
  const radio = (label: string) =>
    [...dialog.querySelectorAll<HTMLLabelElement>(".settings-option")]
      .find((item) => item.textContent === label)!
      .querySelector("input")!;
  assert.equal(radio("Баруун товчоор").checked, true);
  radio("Зүүн товчоор").checked = true;
  radio("Зүүн товчоор").dispatchEvent(new Event("change"));
  assert.equal(left, true);
  radio("Бараан").checked = true;
  radio("Бараан").dispatchEvent(new Event("change"));
  assert.equal(dark, true);
  dialog.querySelector<HTMLElement>('[aria-label="Үсэг томруулах"]')!.click();
  assert.equal(dialog.querySelector(".settings-value")!.textContent, "110%");
  const open = (label: string) =>
    [...dialog.querySelectorAll<HTMLElement>(".settings-links .tbtn")]
      .find((btn) => btn.textContent === label)!
      .click();
  assert.equal(dialog.querySelectorAll(".settings-measure button").length, 1);
  open("Ашиглах толь");
  assert.equal(dialog.open, true);
  open("Тайлбар толь");
  open("Алгасах үгс");
  dialog.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );
  assert.equal(dialog.open, false);
  assert.deepEqual(calls.slice(0, 4), ["mirror", "dict", "def", "ignored"]);
});
