import assert from "node:assert/strict";
import test from "node:test";

test("mirror outages stay distinguishable from a missing TeX package", async (t) => {
  const path = "../worker/texlive/src/index.ts";
  const { default: worker } = await import(path);
  const outcomes = [404, 503, 503, 404, 404, 404];
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: outcomes.shift() }),
  );
  Object.defineProperty(globalThis, "caches", {
    configurable: true,
    value: {
      default: {
        match: async () => undefined,
      },
    },
  });
  t.after(() => Reflect.deleteProperty(globalThis, "caches"));
  const request = new Request("https://tex.test/2026/demo.tar.xz");
  assert.equal(
    (await worker.fetch(request, {}, { waitUntil() {} })).status,
    502,
  );
  assert.equal(
    (await worker.fetch(request, {}, { waitUntil() {} })).status,
    404,
  );
});

test("HEAD releases the archive stream without writing a full download to cache", async (t) => {
  const path = "../worker/texlive/src/index.ts";
  const { default: worker } = await import(path);
  const head = new Uint8Array([0xfd, 0x37, 0x7a, 0x58, 0x5a, 0]);
  let cancelled = false;
  let writes = 0;
  const upstream = new ReadableStream({
    start(controller) {
      controller.enqueue(head);
    },
    cancel() {
      cancelled = true;
    },
  });
  t.mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(upstream, { headers: { "Content-Length": "4096" } }),
  );
  Object.defineProperty(globalThis, "caches", {
    configurable: true,
    value: {
      default: {
        match: async () => undefined,
        put: async () => {
          writes++;
        },
      },
    },
  });
  t.after(() => Reflect.deleteProperty(globalThis, "caches"));
  const request = new Request("https://tex.test/2026/demo.tar.xz", {
    method: "HEAD",
  });
  const result = await worker.fetch(request, {}, { waitUntil() {} });
  assert.equal(result.status, 200);
  assert.equal(result.headers.get("content-length"), "4096");
  assert.equal(writes, 0);
  assert.equal(result.body, null);
  assert.equal(cancelled, true);
});

test("a mirror that stalls before the XZ signature yields to the next mirror", async (t) => {
  const path = "../worker/texlive/src/index.ts";
  const { default: worker } = await import(path);
  const magic = new Uint8Array([0xfd, 0x37, 0x7a, 0x58, 0x5a, 0]);
  let started!: () => void;
  const reading = new Promise<void>((resolve) => {
    started = resolve;
  });
  let first: AbortSignal | undefined;
  let calls = 0;
  t.mock.method(
    globalThis,
    "fetch",
    async (_url: string, options: RequestInit) => {
      if (++calls > 1) return new Response(magic);
      first = options.signal!;
      return new Response(
        new ReadableStream({
          start(body) {
            first!.addEventListener("abort", () =>
              body.error(new Error("timeout")),
            );
          },
          pull() {
            started();
          },
        }),
      );
    },
  );
  Object.defineProperty(globalThis, "caches", {
    configurable: true,
    value: {
      default: {
        match: async () => undefined,
        put: async () => undefined,
      },
    },
  });
  t.after(() => Reflect.deleteProperty(globalThis, "caches"));
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const result = worker.fetch(
    new Request("https://tex.test/2026/demo.tar.xz"),
    {},
    { waitUntil() {} },
  );
  await reading;
  await new Promise<void>((resolve) => setImmediate(resolve));
  t.mock.timers.tick(26000);
  assert.ok(first?.aborted);
  const response = await result;
  assert.equal(response.status, 200);
  assert.deepEqual(new Uint8Array(await response.arrayBuffer()), magic);
  assert.equal(calls, 2);
});
