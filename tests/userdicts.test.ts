import "fake-indexeddb/auto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { dictPartOf, groupDictFiles } from "../src/dict/userdicts.ts";

test("StarDict файлын төрлийг өргөтгөлөөр танина", () => {
  assert.deepEqual(dictPartOf("Toli.ifo"), { base: "Toli", part: "ifo" });
  assert.deepEqual(dictPartOf("Toli.idx.gz"), { base: "Toli", part: "idx" });
  assert.deepEqual(dictPartOf("Toli.IDX"), { base: "Toli", part: "idx" });
  assert.deepEqual(dictPartOf("Toli.dict.dz"), { base: "Toli", part: "dict" });
  assert.deepEqual(dictPartOf("Toli.dict"), { base: "Toli", part: "dict" });
  assert.deepEqual(dictPartOf("Toli.syn"), { base: "Toli", part: "syn" });
  assert.equal(dictPartOf("readme.txt"), null);
});

test("файлуудыг нэрээр нь бүлэглэнэ", () => {
  const files = [
    { name: "A.ifo" },
    { name: "A.idx.gz" },
    { name: "A.dict.dz" },
    { name: "B.ifo" },
    { name: "B.idx" },
    { name: "notes.txt" },
  ];
  const groups = groupDictFiles(files);
  assert.deepEqual([...groups.keys()], ["A", "B"]);
  assert.equal(groups.get("A")?.dict?.name, "A.dict.dz");
  assert.equal(groups.get("B")?.dict, undefined);
});

test("толинуудыг хадгалсан эрэмбээр байрлуулна", async () => {
  const { sortByOrder } = await import("../src/dict/userdicts.ts");
  const items = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }];
  assert.deepEqual(
    sortByOrder(items, ["c", "a"]).map((item) => item.id),
    ["c", "a", "b", "d"],
  );
  assert.deepEqual(
    sortByOrder(items, ["x", "d"]).map((item) => item.id),
    ["d", "a", "b", "c"],
  );
  assert.deepEqual(
    sortByOrder(items, []).map((item) => item.id),
    ["a", "b", "c", "d"],
  );
});

test("толийг дээш доош зөөнө", async () => {
  const { moveItem } = await import("../src/dict/userdicts.ts");
  assert.deepEqual(moveItem(["a", "b", "c"], 2, -1), ["a", "c", "b"]);
  assert.deepEqual(moveItem(["a", "b", "c"], 0, 1), ["b", "a", "c"]);
  assert.deepEqual(moveItem(["a", "b", "c"], 0, -1), ["a", "b", "c"]);
  assert.deepEqual(moveItem(["a", "b", "c"], 2, 1), ["a", "b", "c"]);
});

test("хэрэглэгчийн толины түлхүүрийг id-гаас гаргана", async () => {
  const { userKeyOf } = await import("../src/dict/userdicts.ts");
  assert.equal(userKeyOf("user:Их тайлбар толь"), "Их тайлбар толь");
  assert.equal(userKeyOf("bundled:Товч тайлбар толь"), null);
});

test("idx-ийн SHA-256-г тооцно", async () => {
  const { idxDigest } = await import("../src/dict/userdicts.ts");
  assert.equal(
    await idxDigest(new TextEncoder().encode("abc")),
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  );
});

test("давхардсан толийг idx-ийн hash-ээр танина", async () => {
  const { classifyImport } = await import("../src/dict/userdicts.ts");
  const incoming = { name: "Товч тайлбар толь", digest: "aaa" };
  const bundled = { name: "Товч тайлбар толь", digest: "aaa", user: false };
  const user = { name: "Өөр нэр", digest: "aaa", user: true };
  assert.equal(classifyImport(incoming, [bundled], null), "bundled");
  assert.equal(classifyImport(incoming, [user], null), "same");
  assert.equal(
    classifyImport(incoming, [{ ...bundled, digest: "bbb" }], null),
    "add",
  );
  assert.equal(
    classifyImport(incoming, [], { name: incoming.name, digest: "aaa" }),
    "same",
  );
  assert.equal(
    classifyImport(incoming, [], { name: incoming.name, digest: "bbb" }),
    "update",
  );
});

test("дутуу файлуудыг тодорхойлно", async () => {
  const { missingParts, PART_LABELS } =
    await import("../src/dict/userdicts.ts");
  assert.deepEqual(missingParts({ ifo: 1 }), ["idx", "dict"]);
  assert.deepEqual(missingParts({ ifo: 1, idx: 1, dict: 1 }), []);
  assert.deepEqual(missingParts({ syn: 1 }), ["ifo", "idx", "dict"]);
  assert.equal("Toli" + PART_LABELS.dict, "Toli.dict.dz");
});

const encoder = new TextEncoder();

function glossary(
  name: string,
  definition: string,
  declared = definition.length,
) {
  const idx = new Uint8Array(13);
  idx.set(encoder.encode("rock"));
  new DataView(idx.buffer).setUint32(9, declared);
  return {
    "lex.ifo": encoder.encode(
      "StarDict's dict ifo file\nversion=2.4.2\nsametypesequence=m\nwordcount=1\nbookname=" +
        name,
    ),
    "lex.idx": idx,
    "lex.dict": encoder.encode(definition),
  };
}
async function installGlossary(
  name: string,
  definition: string,
  declared?: number,
) {
  const { importDictFiles } = await import("../src/dict/userdicts.ts");
  return importDictFiles(
    Object.entries(glossary(name, definition, declared)).map(
      ([file, bytes]) => new File([bytes], file),
    ),
  );
}
test("truncated definition update preserves the installed glossary", async () => {
  const { getUserDict } = await import("../src/dict/userdicts.ts");
  assert.deepEqual((await installGlossary("Geology", "stone")).added, [
    "Geology",
  ]);
  assert.deepEqual((await installGlossary("Geology", "cut", 6)).failed, [
    "lex",
  ]);
  assert.equal(await (await getUserDict("Geology"))?.dict.text(), "stone");
});
test("equal-length definition updates replace the old bytes", async () => {
  const { getUserDict } = await import("../src/dict/userdicts.ts");
  await installGlossary("Volcano", "lava");
  assert.deepEqual((await installGlossary("Volcano", "tuff")).updated, [
    "Volcano",
  ]);
  assert.equal(await (await getUserDict("Volcano"))?.dict.text(), "tuff");
  assert.deepEqual((await installGlossary("Volcano", "tuff")).skipped, [
    "Volcano",
  ]);
});
test("each archive directory can contain a glossary with the same basename", async () => {
  const { importDictFiles } = await import("../src/dict/userdicts.ts");
  const { zipSync } = await import("fflate");
  const zip = zipSync({
    math: glossary("Math", "one"),
    music: glossary("Music", "two"),
  });
  const result = await importDictFiles([new File([zip.slice()], "group.zip")]);
  assert.deepEqual(result.added.sort(), ["Math", "Music"]);
});
