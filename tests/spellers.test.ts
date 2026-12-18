import test from "node:test";
import assert from "node:assert/strict";

import { createSpellers, PRIMARY } from "../src/spell/spellers.ts";
import type { SpellerInstance } from "../src/spell/backend.ts";

const encoder = new TextEncoder();
const MANIFEST = {
  dicts: [
    { id: "mn_MN", version: "1", aff: "mn.aff", dic: "mn.dic" },
    { id: "en_US", version: null, aff: "en.aff", dic: "en.dic" },
  ],
};

const AFF = "SET UTF-8\n";
const DIC = "5000\n" + "үг\n".repeat(40000);

const respond = (body: unknown): Response =>
  new Response(
    typeof body === "string" ? encoder.encode(body) : JSON.stringify(body),
  );

function setup(fresh: unknown = MANIFEST) {
  const built: string[] = [];
  const disposed: string[] = [];
  const updates: string[] = [];
  const instance = (id: string, tag: string): SpellerInstance => ({
    spell: () => true,
    suggest: () => [],
    dispose: () => disposed.push(id + tag),
  });
  Object.assign(globalThis, {
    fetch: async (url: string) =>
      url.endsWith(".json") ? respond(MANIFEST) : respond("# Version: 9\n"),
    caches: { match: async () => undefined },
  });
  const spellers = createSpellers({
    asset: (path) => "/" + path,
    netFetch: (async (url: string) =>
      String(url).includes("manifest")
        ? respond(fresh)
        : respond(String(url).endsWith(".aff") ? AFF : DIC)) as typeof fetch,
    onUpdated: (id, version) => updates.push(id + "@" + version),
    backend: async () => ({
      label: "fake",
      build: async (_aff, _dic, id) => {
        built.push(id!);
        return instance(id!, String(built.length));
      },
    }),
  });
  return { spellers, built, disposed, updates };
}

test("spellers: manifest-аас толь ачаалж, идэвхтэйг шүүнэ", async () => {
  const { spellers, built } = setup();
  assert.equal((await spellers.start()).label, "fake");
  await spellers.load("en_US");
  await spellers.load(PRIMARY);
  assert.deepEqual(built, ["en_US", "mn_MN"]);
  assert.equal(spellers.version(), "1");
  assert.deepEqual(
    spellers.active().map((s) => s.id),
    ["mn_MN", "en_US"],
  );
  spellers.setActive([]);
  assert.deepEqual(
    spellers.active().map((s) => s.id),
    ["mn_MN"],
  );
  assert.ok(spellers.primary());
  await assert.rejects(spellers.load("xx"), /manifest-д алга/);
});

test("spellers: дахин ачаалахад үндсэн толийг сольж хуучныг чөлөөлнө", async () => {
  const { spellers, built, disposed } = setup();
  await spellers.start();
  await spellers.load(PRIMARY);
  const first = spellers.primary();
  await spellers.load(PRIMARY);
  assert.deepEqual(built, ["mn_MN", "mn_MN"]);
  assert.notEqual(spellers.primary(), first);
  assert.deepEqual(disposed, ["mn_MN1"]);
  assert.equal(spellers.active().length, 1);
});

test("spellers: шинэ хувилбар гарвал үндсэн толийг сольж хуучныг чөлөөлнө", async () => {
  const fresh = {
    dicts: [{ id: "mn_MN", version: "2", aff: "mn.aff", dic: "mn.dic" }],
  };
  const { spellers, disposed, updates } = setup(fresh);
  await spellers.start();
  await spellers.load(PRIMARY);
  await spellers.refresh();
  assert.deepEqual(updates, ["mn_MN@2"]);
  assert.deepEqual(disposed, ["mn_MN1"]);
  assert.equal(spellers.version(), "2");
  await spellers.refresh();
  assert.deepEqual(updates, ["mn_MN@2"]);
});

test("spellers: давтамжийн файл байвал build-д дамжуулж, алга бол үргэлжилнэ", async () => {
  const manifest = {
    dicts: [
      {
        id: "mn_MN",
        version: "1",
        aff: "mn.aff",
        dic: "mn.dic",
        freq: "mn.freq",
      },
      { id: "en_US", version: null, aff: "en.aff", dic: "en.dic" },
    ],
  };
  const seen: Record<string, string | undefined> = {};
  Object.assign(globalThis, {
    fetch: async (url: string) => {
      if (url.endsWith(".json")) return respond(manifest);
      if (url.endsWith(".freq")) return respond("мөртөө\t318\n");
      return respond("# Version: 9\n");
    },
    caches: { match: async () => undefined },
  });
  const spellers = createSpellers({
    asset: (path) => "/" + path,
    netFetch: (async () => respond(manifest)) as typeof fetch,
    onUpdated: () => {},
    backend: async () => ({
      label: "fake",
      build: async (_aff, _dic, id, freq) => {
        seen[id!] = freq ? new TextDecoder().decode(freq) : undefined;
        return { spell: () => true, suggest: () => [] };
      },
    }),
  });
  await spellers.start();
  await spellers.load(PRIMARY);
  await spellers.load("en_US");
  assert.equal(seen[PRIMARY], "мөртөө\t318\n");
  assert.equal(seen["en_US"], undefined);
});

test("spellers: backend бэлэн болохыг хүлээлгүй үндсэн толийг нэг удаа татна", async () => {
  setup();
  const fetched: string[] = [];
  const inner = globalThis.fetch;
  let primaryRequested!: () => void;
  const requested = new Promise<void>((resolve) => {
    primaryRequested = resolve;
  });
  globalThis.fetch = (async (url: string) => {
    fetched.push(url);
    if (url.endsWith("mn.dic")) primaryRequested();
    return inner(url);
  }) as typeof fetch;
  const spellers = createSpellers({
    asset: (path) => "/" + path,
    netFetch: globalThis.fetch,
    onUpdated: () => {},
    backend: async () => {
      await requested;
      return {
        label: "fake",
        build: async () => ({ spell: () => true, suggest: () => [] }),
      };
    },
  });
  await spellers.start();
  await spellers.load(PRIMARY);
  assert.equal(fetched.filter((url) => url.endsWith("mn.dic")).length, 1);
  assert.ok(spellers.primary());
});
