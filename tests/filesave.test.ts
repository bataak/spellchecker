import test from "node:test";
import assert from "node:assert/strict";

(globalThis as { window?: unknown }).window ??= globalThis;

const { createFileSave } = await import("../src/files/filesave.ts");

function setup(ready = true) {
  let slot = "file-a";
  let text = "A засвар";
  let release: () => void = () => {};
  const writes: string[] = [];
  const saved: [boolean, string | undefined, string | undefined][] = [];
  const handle = {
    async createWritable() {
      return {
        write: async (data: string) => {
          await new Promise<void>((resolve) => (release = resolve));
          writes.push(data);
        },
        close: async () => {},
        abort: async () => {},
      };
    },
  } as unknown as FileSystemFileHandle;
  const save = createFileSave({
    text: () => text,
    current: { handle, name: "a.md", stamp: null },
    office: { active: () => false } as never,
    project: { save: async () => null } as never,
    pdf: { applies: () => false } as never,
    defaultExt: () => "md",
    onSaved: (written, at, body) => saved.push([written, at, body]),
    deliverText: async () => true,
    button: null,
    slot: () => slot,
    ready: () => ready,
  });
  return {
    save,
    writes,
    saved,
    release: () => release(),
    switchTo: (next: string, body: string) => {
      slot = next;
      text = body;
    },
  };
}

test("хадгалж байх үед слот солигдвол бичсэн слот, бичвэрийг тэмдэглэнэ", async () => {
  const s = setup();
  const pending = s.save();
  await new Promise((resolve) => setImmediate(resolve));
  s.switchTo("file-b", "B засвар");
  s.release();
  await pending;
  assert.deepEqual(s.writes, ["A засвар"]);
  assert.deepEqual(s.saved, [[true, "file-a", "A засвар"]]);
});

test("том ноорог ачаалагдаж байхад хадгалахгүй", async () => {
  const s = setup(false);
  await s.save();
  assert.deepEqual(s.writes, []);
  assert.deepEqual(s.saved, []);
});
