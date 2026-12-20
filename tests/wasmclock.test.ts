import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createHunspellFromFiles } from "../vendor/hunspell-wasm/dist/Hunspell.js";

const dict = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "public",
  "dict",
  "mn_MN",
);

const MINUTE = 60_000;

test("36 минутаас удаан ажилласан worker 12-р, 234-р-ийг зөв гэж үзсээр байна", async () => {
  const realNow = performance.now.bind(performance);
  let shift = 0;
  performance.now = () => realNow() + shift;
  const hunspell = await createHunspellFromFiles(dict + ".aff", dict + ".dic");
  try {
    for (const minutes of [0, 35, 36, 40, 120, 600]) {
      shift = minutes * MINUTE;
      for (const word of ["1-р", "12-р", "234-р"])
        assert.ok(hunspell.testSpelling(word), word + " @" + minutes);
      assert.ok(
        hunspell.getSpellingSuggestions("алдаатт").length > 0,
        "санал @" + minutes,
      );
    }
  } finally {
    hunspell.dispose();
    performance.now = realNow;
  }
});
