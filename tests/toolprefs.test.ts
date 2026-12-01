import "./helpers/mock-storage.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { installDom } from "./helpers/dom.ts";

const dom = installDom("");
const { COMPACT_HIDDEN } = await import("../src/core/prefs.ts");
const { TOOLS } = await import("../src/app/toolprefs.ts");

test.after(() => dom.close());

const read = (path: string): string =>
  readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("toolprefs: app-init.js анхдагч нуух жагсаалт prefs.ts-тэй ижил", () => {
  const init = read("public/app-init.js");
  const match =
    /:\s*(\[[^\]]*\]);\s*document\.documentElement\.setAttribute\("data-tools-off"/.exec(
      init,
    );
  assert.ok(match, "app-init.js-д анхдагч жагсаалт олдсонгүй");
  assert.deepEqual(JSON.parse(match[1]!), [...COMPACT_HIDDEN]);
});

test("toolprefs: товч бүр HTML-д data-tool, CSS-д нуух дүрэмтэй", () => {
  const html = read("index.html");
  const css = read("src/style.css");
  for (const { key } of TOOLS) {
    assert.match(html, new RegExp(`data-tool="${key}"`), key);
    assert.ok(
      css.includes(
        `:root[data-tools-off~="${key}"] .toolbar [data-tool="${key}"]`,
      ),
      key,
    );
  }
});
