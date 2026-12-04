import test, { mock } from "node:test";
import assert from "node:assert/strict";

interface TexWorker {
  fetch(request: Request, env: unknown, ctx: unknown): Promise<Response>;
}

const WORKER = "../worker/texlive/src/index.ts";
const worker = ((await import(WORKER)) as { default: TexWorker }).default;

const XZ = new Uint8Array([0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00, 1]);

test("толгой ирээд гацсан толин тусгалыг хугацаа дуусахад алгасна", async (t) => {
  mock.timers.enable({ apis: ["setTimeout"] });
  t.after(() => mock.timers.reset());
  const calls: string[] = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (input: string, init?: RequestInit) => {
    calls.push(String(input));
    if (calls.length === 1) {
      const body = new ReadableStream<Uint8Array>({
        start(controller) {
          init?.signal?.addEventListener("abort", () =>
            controller.error(new Error("aborted")),
          );
        },
      });
      return new Response(body, { status: 200 });
    }
    return new Response(XZ, { status: 200 });
  }) as typeof fetch;
  t.after(() => {
    globalThis.fetch = realFetch;
  });
  const caches = {
    default: { match: async () => undefined, put: async () => {} },
  };
  (globalThis as { caches?: unknown }).caches = caches;
  const pending = worker.fetch(
    new Request("https://tex.example/2026/amsmath.tar.xz"),
    {} as never,
    { waitUntil: () => {} } as never,
  );
  for (let i = 0; i < 50 && calls.length < 1; i++)
    await new Promise((resolve) => setImmediate(resolve));
  mock.timers.tick(26000);
  const response = await pending;
  assert.equal(response.status, 200);
  assert.equal(calls.length, 2);
});
