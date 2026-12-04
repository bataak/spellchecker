import assert from "node:assert/strict";
import test from "node:test";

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
