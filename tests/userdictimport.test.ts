import "fake-indexeddb/auto";
import test from "node:test";
import assert from "node:assert/strict";

const { importDictFiles } = await import("../src/dict/userdicts.ts");

const encoder = new TextEncoder();

function idxOf(word: string, size: number): Uint8Array<ArrayBuffer> {
  const bytes = encoder.encode(word);
  const row = new Uint8Array(bytes.length + 9);
  row.set(bytes, 0);
  new DataView(row.buffer).setUint32(bytes.length + 5, size);
  return row;
}

function files(name: string, body: string, declared = body.length, dir = "") {
  const ifo =
    "StarDict's dict ifo file\nversion=2.4.2\nbookname=" +
    name +
    "\nwordcount=1\nidxfilesize=" +
    idxOf("rock", declared).length +
    "\nsametypesequence=m\n";
  return [
    new File([ifo], dir + "lex.ifo"),
    new File([idxOf("rock", declared)], dir + "lex.idx"),
    new File([body], dir + "lex.dict"),
  ];
}

test("ижил урттай шинэ тайлбартай толийг шинэчлэлт гэж танина", async () => {
  const first = await importDictFiles(files("Rocks", "lava"));
  assert.deepEqual(first.added, ["Rocks"]);
  const again = await importDictFiles(files("Rocks", "lava"));
  assert.deepEqual(again.skipped, ["Rocks"]);
  const changed = await importDictFiles(files("Rocks", "tuff"));
  assert.deepEqual(changed.updated, ["Rocks"]);
});

test("тайлбар нь дутуу толийг ажиллаж буйг нь солихгүйгээр татгалзана", async () => {
  await importDictFiles(files("Stones", "stone!"));
  const broken = await importDictFiles(files("Stones", "sto", 6));
  assert.deepEqual(broken.updated, []);
  assert.equal(broken.failed.length, 1);
});

test("нэг zip доторх ижил нэртэй хоёр хавтасны толийг хоёуланг нь импортлоно", async () => {
  const { zipSync } = await import("fflate");
  const entries: Record<string, Uint8Array> = {};
  for (const file of [
    ...files("Math", "proof", 5, "math/"),
    ...files("Music", "chord", 5, "music/"),
  ])
    entries[file.name] = new Uint8Array(await file.arrayBuffer());
  const zip = new File(
    [zipSync(entries) as Uint8Array<ArrayBuffer>],
    "both.zip",
  );
  const result = await importDictFiles([zip]);
  assert.deepEqual([...result.added].sort(), ["Math", "Music"]);
});
