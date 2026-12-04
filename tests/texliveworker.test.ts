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

function serve(t: { after: (run: () => void) => void }, statuses: number[]) {
  const realFetch = globalThis.fetch;
  let call = 0;
  globalThis.fetch = (async () => {
    const status = statuses[call++] ?? 200;
    return status === 200
      ? new Response(XZ, { status })
      : new Response(null, { status });
  }) as typeof fetch;
  t.after(() => {
    globalThis.fetch = realFetch;
  });
  const puts: string[] = [];
  (globalThis as { caches?: unknown }).caches = {
    default: {
      match: async () => undefined,
      put: async (key: Request) => void puts.push(key.url),
    },
  };
  return puts;
}

test("толин тусгалын нэг нь 404, бусад нь 503 бол багц олдсонгүй гэхгүй", async (t) => {
  serve(t, [404, 503, 503]);
  const response = await worker.fetch(
    new Request("https://tex.example/2026/amsmath.tar.xz"),
    {},
    { waitUntil: () => {} },
  );
  assert.equal(response.status, 502);
});

test("бүх толин тусгал 404 бол 404 буцаана", async (t) => {
  serve(t, [404, 404, 404]);
  const response = await worker.fetch(
    new Request("https://tex.example/2026/amsmath.tar.xz"),
    {},
    { waitUntil: () => {} },
  );
  assert.equal(response.status, 404);
});

test("HEAD хүсэлт cache-д бичихгүй, бие буцаахгүй", async (t) => {
  const puts = serve(t, [200]);
  const waits: Promise<unknown>[] = [];
  const response = await worker.fetch(
    new Request("https://tex.example/2026/amsmath.tar.xz", { method: "HEAD" }),
    {},
    { waitUntil: (task: Promise<unknown>) => void waits.push(task) },
  );
  await Promise.all(waits);
  assert.equal(response.status, 200);
  assert.equal(response.body, null);
  assert.deepEqual(puts, []);
});
