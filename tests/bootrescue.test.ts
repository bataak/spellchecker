import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

test("boot recovery only removes this installation's service worker and precache", async () => {
  const scope = "https://example.org/editor/";
  const sibling = "https://example.org/editor/other/";
  const removed: string[] = [];
  const cached = (url: string) => "workbox-precache-v2-" + url;
  const registrations = [scope, sibling].map((url) => ({
    scope: url,
    unregister: async () => removed.push(url),
  }));
  const serviceWorker = {
    controller: { scriptURL: scope + "sw.js" },
    getRegistrations: async () => registrations,
  };
  const caches = {
    keys: async () => [cached(scope), cached(sibling), "some-other-cache"],
    delete: async (name: string) => removed.push(name),
  };
  let rescue: (() => void) | undefined;
  let reload!: () => void;
  const reloaded = new Promise<void>((resolve) => {
    reload = resolve;
  });
  const script = readFileSync(
    new URL("../public/app-init.js", import.meta.url),
    "utf8",
  );
  runInNewContext(script, {
    window: { addEventListener() {} },
    navigator: { serviceWorker },
    URL,
    document: {
      currentScript: { src: scope + "app-init.js" },
      documentElement: { classList: { contains: () => true } },
    },
    location: { href: scope, reload },
    sessionStorage: { getItem: () => null, setItem() {} },
    self: { caches },
    caches,
    setTimeout(fn: () => void, ms: number) {
      if (ms === 15000) rescue = fn;
    },
  });
  assert.ok(rescue);
  rescue();
  await reloaded;
  assert.deepEqual(removed.sort(), [scope, cached(scope)].sort());
});
