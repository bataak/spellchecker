import assert from "node:assert/strict";
import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { createContext, runInContext } from "node:vm";
import { resolveConfig } from "vite";

async function generateWorker(outDir: string) {
  await mkdir(join(outDir, "assets"));
  await writeFile(join(outDir, "assets/current.js"), "");
  await writeFile(join(outDir, "index.html"), "");
  const config = await resolveConfig(
    { build: { outDir }, logLevel: "silent" },
    "build",
    "production",
  );
  const plugin = config.plugins.find((p) => p.name === "vite-plugin-pwa");
  assert.ok(plugin);
  await plugin.api.generateSW();
  const runtime = (await readdir(outDir)).find((name) =>
    /^workbox-.*\.js$/.test(name),
  );
  assert.ok(runtime);
  return {
    runtime: await readFile(join(outDir, runtime), "utf8"),
    worker: await readFile(join(outDir, "sw.js"), "utf8"),
    scope: new URL(config.base, "https://example.test").href,
  };
}

test("normal service worker activation cleans obsolete entries and preserves nested installations", async (t) => {
  const outDir = await mkdtemp(join(tmpdir(), "precache-activation-"));
  t.after(() => rm(outDir, { recursive: true, force: true }));
  const { worker, runtime, scope } = await generateWorker(outDir);
  const current = "workbox-precache-v2-" + scope;
  const nested = current + "other/";
  const contents = new Map([
    [
      current,
      new Set([scope + "assets/current.js", scope + "assets/obsolete.js"]),
    ],
    [nested, new Set([scope + "other/offline.html"])],
  ]);
  const caches = {
    keys: async () => Array.from(contents.keys()),
    delete: async (name: string) => contents.delete(name),
    open: async (name: string) => {
      const entries = contents.get(name);
      assert.ok(entries);
      return {
        keys: async () => Array.from(entries, (url) => new Request(url)),
        delete: async (request: Request) => entries.delete(request.url),
      };
    },
  };
  type Activation = (event: {
    waitUntil(promise: Promise<unknown>): void;
  }) => void;
  const listeners: Activation[] = [];
  const workbox = {};
  const context = createContext({
    URL,
    Request,
    Response,
    caches,
    registration: { scope },
    location: new URL("sw.js", scope),
    clients: { claim: async () => {} },
    __WB_DISABLE_DEV_LOGS: true,
    define: (_imports: string[], init: (exports: object) => void) =>
      init(workbox),
    addEventListener: (name: string, listener: Activation) => {
      if (name === "activate") listeners.push(listener);
    },
  });
  context.self = context;
  runInContext(runtime, context);
  runInContext(worker, context);
  const pending: Promise<unknown>[] = [];
  for (const listener of listeners)
    listener({ waitUntil: (p) => pending.push(p) });
  await Promise.all(pending);
  assert.deepEqual(
    contents.get(current),
    new Set([scope + "assets/current.js"]),
  );
  assert.deepEqual(
    contents.get(nested),
    new Set([scope + "other/offline.html"]),
  );
});
