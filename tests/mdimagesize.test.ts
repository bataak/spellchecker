import { strict as assert } from "node:assert";
import { test } from "node:test";
import { setImageSize } from "../src/mdbar/mdinsert.ts";

test("setImageSize: олон мөртэй тайлбартай зургийг алгасахгүй (#408)", () => {
  const text =
    "![Эхний зургийн урт\nтайлбар](улаан.png)\n\n![Хоёр дахь](улаан.png)";
  const first = setImageSize(text, 0, { rotate: 90 }, 0)!;
  assert.equal(
    first.text,
    "![Эхний зургийн урт\nтайлбар](улаан.png){rotate=90}\n\n![Хоёр дахь](улаан.png)",
  );
  const second = setImageSize(text, 1, { rotate: 90 }, 0)!;
  assert.equal(
    second.text,
    "![Эхний зургийн урт\nтайлбар](улаан.png)\n\n![Хоёр дахь](улаан.png){rotate=90}",
  );
  assert.equal(setImageSize("![а\n\nб](x.png)", 0, { rotate: 90 }, 0), null);
});
