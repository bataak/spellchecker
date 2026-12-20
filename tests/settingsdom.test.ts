import test from "node:test";
import assert from "node:assert/strict";

import { installDom } from "./helpers/dom.ts";

const dom = installDom('<button id="settingsBtn"></button>');
const proto = (dom.window as unknown as typeof globalThis).HTMLDialogElement
  .prototype;
proto.show ??= function (this: HTMLDialogElement) {
  this.open = true;
};
proto.close ??= function (this: HTMLDialogElement) {
  this.open = false;
};

const { initSettings, onOff } = await import("../src/ui/settings.ts");

test.after(() => dom.close());

function setup() {
  const calls: string[] = [];
  let left = false;
  let dark = false;
  let scale = 1;
  let comments = true;
  const hidden = new Set<string>(["print"]);
  let mode = "compact";
  const settings = initSettings({
    button: document.querySelector<HTMLElement>("#settingsBtn"),
    suggest: [
      onOff(
        "Зүүн товч",
        () => left,
        (on) => {
          left = on;
        },
      ),
    ],
    look: [
      onOff(
        "Бараан",
        () => dark,
        (on) => {
          dark = on;
        },
      ),
    ],
    fontScale: () => scale,
    font: (step) => {
      scale += step === "inc" ? 0.1 : step === "dec" ? -0.1 : 1 - scale;
    },
    write: [],
    typing: [],
    checks: [
      onOff(
        "Шүүмж",
        () => comments,
        (on) => {
          comments = on;
        },
      ),
    ],
    dicts: [
      onOff(
        "Америк англи толь",
        () => calls.includes("en"),
        () => calls.push("en"),
      ),
    ],
    openDefDicts: () => calls.push("def"),
    openIgnored: () => calls.push("ignored"),
    mirrorLayout: (target) => {
      calls.push(target ? "mirror" : "unmirror");
      target?.append(document.createElement("button"));
    },
    toolMode: {
      label: "Доод цэс",
      options: [
        ["compact", "Хураангуй"],
        ["custom", "Бусад"],
      ],
      get: () => mode,
      set: (value: string) => {
        mode = value;
      },
    },
    toolFit: onOff(
      "Багтахгүй үед",
      () => true,
      () => {},
    ),
    tools: [
      { key: "print", label: "Хэвлэх" },
      { key: "save", label: "Хадгалах" },
    ],
    toolShown: (key) => !hidden.has(key),
    showTool: (key, shown) => {
      if (shown) hidden.delete(key);
      else hidden.add(key);
    },
  });
  return {
    settings,
    calls,
    hidden,
    state: () => ({ left, dark, comments }),
    setMode: (value: string) => {
      mode = value;
    },
    setComments: (on: boolean) => {
      comments = on;
    },
  };
}

test("settings: сонголтуудыг харуулж, өөрчлөлтийг дамжуулна", () => {
  const { settings, calls, hidden, state, setComments, setMode } = setup();
  document.dispatchEvent(
    new KeyboardEvent("keydown", { code: "Comma", ctrlKey: true }),
  );
  const dialog = document.querySelector<HTMLDialogElement>("dialog.settings")!;
  assert.equal(dialog.open, true);
  assert.deepEqual(
    [...dialog.querySelectorAll(".settings-heading")].map((h) => h.textContent),
    ["Горилогч", "Харагдах байдал", "Шалгалт", "Толь", "Доод цэс"],
  );
  const radio = (group: string, label: string) =>
    [
      ...dialog.querySelectorAll<HTMLLabelElement>(
        `[aria-label="${group}"] .settings-option`,
      ),
    ]
      .find((item) => item.textContent === label)!
      .querySelector("input")!;
  assert.equal(radio("Зүүн товч", "Идэвхгүй").checked, true);
  radio("Зүүн товч", "Идэвхтэй").dispatchEvent(new Event("change"));
  assert.equal(state().left, true);
  radio("Бараан", "Идэвхтэй").dispatchEvent(new Event("change"));
  assert.equal(state().dark, true);
  radio("Шүүмж", "Идэвхгүй").dispatchEvent(new Event("change"));
  assert.equal(state().comments, false);
  setComments(true);
  settings.sync();
  assert.equal(radio("Шүүмж", "Идэвхтэй").checked, true);
  dialog.querySelector<HTMLElement>('[aria-label="Үсэг томруулах"]')!.click();
  const value = dialog.querySelector<HTMLElement>(".settings-value")!;
  assert.equal(value.textContent, "110%");
  assert.equal(
    dialog.querySelector('[aria-label="Үсгийн хэмжээг анхны болгох"]'),
    null,
  );
  value.click();
  assert.equal(value.textContent, "100%");
  assert.equal(
    value.getAttribute("aria-label"),
    "100%, Үсгийн хэмжээг анхны болгох",
  );
  assert.equal(
    dialog.querySelector<HTMLElement>(".settings-chips")!.hidden,
    true,
  );
  setMode("custom");
  settings.sync();
  assert.equal(
    dialog.querySelector<HTMLElement>(".settings-chips")!.hidden,
    false,
  );
  const chip = (key: string) =>
    dialog.querySelector<HTMLElement>(`.settings-chip[data-tool="${key}"]`)!;
  assert.equal(chip("print").getAttribute("aria-pressed"), "false");
  chip("print").click();
  chip("save").click();
  assert.deepEqual([...hidden], ["save"]);
  assert.equal(dialog.querySelectorAll(".settings-measure button").length, 1);
  const open = (label: string) =>
    [...dialog.querySelectorAll<HTMLElement>(".settings-links .tbtn")]
      .find((btn) => btn.textContent === label)!
      .click();
  radio("Америк англи толь", "Идэвхтэй").dispatchEvent(new Event("change"));
  open("Тайлбар толь");
  open("Алгасах үгс");
  assert.equal(dialog.open, true);
  dialog.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );
  assert.equal(dialog.open, false);
  assert.deepEqual(calls.slice(0, 4), ["mirror", "en", "def", "ignored"]);
});
