import { test } from "node:test";
import assert from "node:assert/strict";
import {
  charToByte,
  decodeFileBytes,
  hasMojibake,
  countMojibakeLetters,
  countMojibakeWords,
  decodeWith,
  detectVariant,
  fixSlotsInWords,
  repairCyrillic,
  repairCyrillicDetailed,
} from "../src/archive/cp1251.ts";

const T2A_LOWER_BROKEN = "àáâãäå¼æçèéêëìíî°ïðñòó³ôõö÷øùúûüýþÿ";
const T2A_LOWER_PLAIN = "абвгдеёжзийклмноөпрстуүфхцчшщъыьэюя";
const T2A_UPPER_BROKEN = "ÀÁÂÃÄÅœÆÇÈÉÊËÌÍÎÏÐÑÒÓ“ÔÕÖ×ØÙÚÛÜÝÞß";
const T2A_UPPER_PLAIN = "АБВГДЕЁЖЗИЙКЛМНОПРСТУҮФХЦЧШЩЪЫЬЭЮЯ";

const CP1251_SENTENCE_BROKEN =
  "Ìîíãîë Óëñûí ¯íäýñíèé ñòàòèñòèêèéí õîðîî ºíººäºð";
const T2A_SENTENCE_BROKEN = "Ìîíãîë Óëñûí “íäýñíèé ñòàòèñòèêèéí õîðîî °í°°ä°ð";
const SENTENCE_PLAIN = "Монгол Улсын Үндэсний статистикийн хороо өнөөдөр";

test("T2A жижиг үсгийн цагаан толгойг бүрэн сэргээнэ", () => {
  assert.equal(decodeWith(T2A_LOWER_BROKEN, "t2a"), T2A_LOWER_PLAIN);
});

test("T2A том үсгийн цагаан толгойг сэргээнэ", () => {
  assert.equal(decodeWith(T2A_UPPER_BROKEN, "t2a"), T2A_UPPER_PLAIN);
});

test("T2A хувилбарыг илрүүлнэ", () => {
  assert.equal(detectVariant(T2A_SENTENCE_BROKEN), "t2a");
});

test("cp1251 хувилбарыг илрүүлнэ", () => {
  assert.equal(detectVariant(CP1251_SENTENCE_BROKEN), "cp1251");
});

test("cp1251 өгүүлбэрийг сэргээнэ", () => {
  const result = repairCyrillicDetailed(CP1251_SENTENCE_BROKEN);
  assert.equal(result.applied, "cp1251");
  assert.equal(result.text, SENTENCE_PLAIN);
});

test("T2A өгүүлбэрийг сэргээнэ", () => {
  const result = repairCyrillicDetailed(T2A_SENTENCE_BROKEN);
  assert.equal(result.applied, "t2a");
  assert.equal(result.text, SENTENCE_PLAIN);
});

test("cp1251 болон T2A хүснэгт хоорондоо холилдохгүй", () => {
  assert.equal(
    decodeWith("\u00AA\u00AF\u00BA\u00BF", "t2a"),
    "\u0404\u0407\u0454\u0457",
  );
  assert.equal(
    decodeWith("\u0090\u201C\u0153\u00B0\u00B3\u00BC", "cp1251"),
    "\u0452\u201C\u045A\u00B0\u0456\u0458",
  );
});

test("эвдэрсэн текст доторх ганц зөв кирилл үсэг хөрвүүлэлтийг зогсоохгүй", () => {
  const result = repairCyrillicDetailed(
    "Ìîíãîë Óëñûí ¯íäýñíèé õîðîî ºíººäºð ёñëýõ",
  );
  assert.equal(result.applied, "cp1251");
  assert.equal(result.text, "Монгол Улсын Үндэсний хороо өнөөдөр ёслэх");
});

test("эвдэрсэн текст доторх зөв кирилл үг хэвээр үлдэнэ", () => {
  const result = repairCyrillicDetailed(
    "Ìîíãîë Óëñûí “íäýñíèé õîðîî °í°°ä°ð Улаанбаатар",
  );
  assert.equal(result.applied, "t2a");
  assert.equal(result.text, "Монгол Улсын Үндэсний хороо өнөөдөр Улаанбаатар");
});

test("зөв кирилл дундах ганц mojibake үг мөн сэргэнэ", () => {
  const result = repairCyrillicDetailed(
    "Монгол Улсын Үндэсний статистикийн хороо өнөөдөр Ìîíãîë",
  );
  assert.equal(result.applied, "cp1251");
  assert.equal(
    result.text,
    "Монгол Улсын Үндэсний статистикийн хороо өнөөдөр Монгол",
  );
});

test("Юникод болон mojibake хоёулаа их холилдсон баримт", () => {
  const result = repairCyrillicDetailed(
    "Ìýäýýëëèéí íóóöûã Монгол Улсын Õóâü õ¿íèé íóóöûí òóõàé " +
      "õóóëèéí 22-ð ç¿éëèéí 3 дахь хэсэгт çààсны äàãóó чандлан õàäãàëíà.",
  );
  assert.equal(result.applied, "cp1251");
  assert.equal(
    result.text,
    "Мэдээллийн нууцыг Монгол Улсын Хувь хүний нууцын тухай " +
      "хуулийн 22-р зүйлийн 3 дахь хэсэгт заасны дагуу чандлан хадгална.",
  );
});

test("үг доторх Юникод-mojibake холимгийг сэргээнэ", () => {
  const result = repairCyrillicDetailed("çààсны äàãóó мөрдөнө");
  assert.equal(result.text, "заасны дагуу мөрдөнө");
});

test("латин үгс mojibake баримт дотор хамгаалагдана", () => {
  const result = repairCyrillicDetailed(
    "Ìîíãîë Óëñûí café ñòàòèñòèêèéí õîðîî Ìîíãîë Óëñ",
  );
  assert.equal(result.text.includes("café"), true);
});

test("countMojibakeLetters нь хувилбар тус бүрээр тоолно", () => {
  assert.equal(countMojibakeLetters("Ìîíãîë", "cp1251"), 6);
  assert.equal(countMojibakeLetters("\u00B0\u00B3", "t2a"), 2);
  assert.equal(countMojibakeLetters("\u00B0\u00B3", "cp1251"), 1);
});

test("бүтэн эвдэрсэн үг байхгүй бол хөрвүүлэхгүй", () => {
  const result = repairCyrillicDetailed("1º 2ª 3¿ 25° C");
  assert.equal(result.applied, "none");
  assert.equal(result.text, "1º 2ª 3¿ 25° C");
});

test("кирилл үг доторх нүдийг солино", () => {
  const result = repairCyrillicDetailed("ºнººдºр ¯зэсгэлэн нээгдэнэ");
  assert.equal(result.text, "өнөөдөр Үзэсгэлэн нээгдэнэ");
});

test("кирилл үгэнд ороогүй ганц нүдийг хөндөхгүй", () => {
  const text = "Температур 25º, өнцөг 30ª байна";
  assert.equal(repairCyrillic(text), text);
});

test("Є Ї є ї нүднүүдийг кирилл үг дотор солино", () => {
  assert.equal(
    repairCyrillic("\u0454н\u0454\u0454д\u0454р \u0407зэсгэлэн"),
    "өнөөдөр Үзэсгэлэн",
  );
});

test("цэвэр Unicode кирилл текстийг хөндөхгүй", () => {
  const clean = "Шүхэртэй үсрэлтийг загварчлах — тайлан 2026 оны 5 сар";
  assert.equal(repairCyrillic(clean), clean);
});

test("өргөлттэй латин хэлнүүдийг хөндөхгүй", () => {
  const samples = [
    "À l'époque où les élèves préféraient étudier à l'étranger, très peu séjournaient.",
    "Über größere Straßen führt der Weg nach München, wo Käse täglich verkauft wird.",
    "El niño pequeño compró jalapeños y piñas en la bodega de la señora Muñoz.",
    "Þórr og Óðinn fóru yfir ána í Þingvöllum þar sem æðarfuglinn syngur á vorin.",
  ];
  for (const sample of samples) {
    assert.equal(repairCyrillic(sample), sample);
  }
});

test("үсэг бус тэмдэгтээр илэрхийлэгдсэн ч, Ч, ё сэргэнэ", () => {
  const result = repairCyrillicDetailed(
    "\u00D2\u00FD\u00F0\u00E3\u00BF\u00BF\u00EB\u00FD\u00E3\u00F7 \u00B8\u00F1\u00EB\u00EE\u00EB",
  );
  assert.equal(result.text, "Тэргүүлэгч ёслол");
});

test("эвдэрсэн баримт доторх ганцаарчилсан тэмдэгт хөндөгдөхгүй", () => {
  const result = repairCyrillicDetailed(
    "\u00CC\u00EE\u00ED\u00E3\u00EE\u00EB \u00D3\u00EB\u00F1\u00FB\u00ED " +
      "\u00F5\u00EE\u00F0\u00EE\u00EE 22-\u00F0 \u00E7\u00FF\u00E9\u00EB " +
      "19.\u00BA 25\u00B0 C",
  );
  assert.equal(result.applied, "cp1251");
  assert.equal(
    result.text,
    "Монгол Улсын хороо 22-р зяйл 19.\u00BA 25\u00B0 C",
  );
});

test("жинхэнэ кирилл үгийн хажуудах ишлэлийн тэмдэг хөндөгдөхгүй", () => {
  const result = repairCyrillicDetailed(
    "\u00CC\u00EE\u00ED\u00E3\u00EE\u00EB \u00D3\u00EB\u00F1\u00FB\u00ED " +
      "\u201CНацагдорж судлал\u201D \u00ED\u00EE\u00EC\u00FB\u00ED \u00F1\u00E0\u00ED",
  );
  assert.equal(
    result.text,
    "Монгол Улсын \u201CНацагдорж судлал\u201D номын сан",
  );
});

test("математикийн тэмдэгтүүд хөндөгдөхгүй", () => {
  const text = "5 \u00D7 3 = 15, 20 \u00F7 4 = 5";
  assert.equal(repairCyrillicDetailed(text).text, text);
});

test("hasMojibake нь эвдэрсэн текстийг олно", () => {
  assert.equal(hasMojibake("\u00CC\u00EE\u00ED\u00E3\u00EE\u00EB"), true);
  assert.equal(hasMojibake("\u00B0\u00ED\u00B0\u00B0\u00E4\u00B0\u00F0"), true);
  assert.equal(
    hasMojibake("Монгол Улс \u00CC\u00EE\u00ED\u00E3\u00EE\u00EB"),
    true,
  );
});

test("hasMojibake нь цэвэр текстийг хөндөхгүй", () => {
  assert.equal(hasMojibake(""), false);
  assert.equal(hasMojibake("Монгол Улсын Үндэсний статистикийн хороо"), false);
  assert.equal(hasMojibake("plain ascii text"), false);
  assert.equal(hasMojibake("caf\u00E9 r\u00E9sum\u00E9 na\u00EFve"), false);
  assert.equal(hasMojibake("5 \u00D7 3 = 15, 20 \u00F7 4 = 5"), false);
  assert.equal(hasMojibake("Температур 25\u00BA, \u00F6нцөг 30\u00AA"), false);
});

test("hasMojibake нь гурваас богино гүйлтийг тоолохгүй", () => {
  assert.equal(hasMojibake("\u00CC\u00EE"), false);
  assert.equal(hasMojibake("\u00CC\u00EE\u00ED"), true);
  assert.equal(hasMojibake("\u00CC\u00EE x \u00ED\u00E3"), false);
});

test("hasMojibake нь cp1252 өндөр тэмдэгтийг танина", () => {
  assert.equal(hasMojibake("\u201C\u00ED\u00E4\u00FD\u00F1"), true);
  assert.equal(hasMojibake("\u201CНацагдорж судлал\u201D"), false);
});

test("хоосон болон ASCII текстийг хөндөхгүй", () => {
  assert.equal(repairCyrillic(""), "");
  assert.equal(repairCyrillic("plain ascii text"), "plain ascii text");
});

test("charToByte нь cp1252 өндөр тэмдэгтийг байт болгоно", () => {
  assert.equal(charToByte("\u201C"), 0x93);
  assert.equal(charToByte("\u0153"), 0x9c);
  assert.equal(charToByte("\u00B0"), 0xb0);
  assert.equal(charToByte("\u0410"), null);
});

test("countMojibakeWords нь гурваас богино гүйлтийг тоолохгүй", () => {
  assert.equal(countMojibakeWords("àá", "cp1251"), 0);
  assert.equal(countMojibakeWords("àáâ", "cp1251"), 1);
  assert.equal(countMojibakeWords("àáâ ãäå", "cp1251"), 2);
});

test("fixSlotsInWords нь ганцаарчилсан нүдийг үлдээнэ", () => {
  assert.equal(fixSlotsInWords("º ª ¯ ¿"), "º ª ¯ ¿");
  assert.equal(fixSlotsInWords("хºх"), "хөх");
});

test("CP1251 файлыг монгол үсэгтэй нь тайлна", () => {
  const bytes = new Uint8Array([
    209, 224, 233, 237, 32, 225, 224, 233, 237, 224, 32, 243, 243, 46, 32, 204,
    238, 237, 227, 238, 235, 32, 245, 253, 235, 46,
  ]);
  assert.equal(decodeFileBytes(bytes), "Сайн байна уу. Монгол хэл.");
  assert.equal(
    decodeFileBytes(new Uint8Array([0xaa, 0xba, 0xaf, 0xbf])),
    "ӨөҮү",
  );
});

test("UTF-8 болон BOM-той файл өөрчлөгдөхгүй", () => {
  const utf8 = new TextEncoder().encode("Өглөө үүр");
  assert.equal(decodeFileBytes(utf8), "Өглөө үүр");
  assert.equal(
    decodeFileBytes(new Uint8Array([0xef, 0xbb, 0xbf, ...utf8])),
    "Өглөө үүр",
  );
  const le = new Uint8Array([0xff, 0xfe, 0x2e, 0x04, 0x33, 0x04]);
  assert.equal(decodeFileBytes(le), "Юг");
});

test("BOM-гүй UTF-16 файлыг таньж тайлна (#414)", () => {
  const utf16 = (text: string, bigEndian: boolean): Uint8Array => {
    const bytes = new Uint8Array(text.length * 2);
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      bytes[i * 2 + (bigEndian ? 1 : 0)] = code & 0xff;
      bytes[i * 2 + (bigEndian ? 0 : 1)] = code >> 8;
    }
    return bytes;
  };
  for (const text of ["Сайн байна уу.\n", "Hello world", "Өглөө, Hi 12"]) {
    assert.equal(decodeFileBytes(utf16(text, false)), text);
    assert.equal(decodeFileBytes(utf16(text, true)), text);
  }
  assert.equal(
    decodeFileBytes(new TextEncoder().encode("ab\u0001cd")),
    "ab\u0001cd",
  );
});

test("UTF-8-ыг Windows-1252 гэж уншсан бичвэрийг сэргээнэ (#411)", () => {
  const broken = "Ð¡Ð°Ð¹Ð½ Ð±Ð°Ð¹Ð½Ð° ÑƒÑƒ. ÐœÐ¾Ð½Ð³Ð¾Ð»";
  assert.ok(hasMojibake(broken));
  const result = repairCyrillicDetailed(broken);
  assert.equal(result.text, "Сайн байна уу. Монгол");
  assert.equal(result.applied, "utf8");
  assert.equal(result.words, 4);
  const mongol = "Өглөө үүр цайх, Үнэн";
  const bytes = new TextEncoder().encode(mongol);
  const asLatin = Array.from(bytes, (byte) =>
    new TextDecoder("windows-1252").decode(new Uint8Array([byte])),
  ).join("");
  assert.equal(repairCyrillic(asLatin), mongol);
  assert.equal(repairCyrillic("Ñàéí áàéíà óó"), "Сайн байна уу");
  assert.equal(repairCyrillic("Café, naïve"), "Café, naïve");
});

test("м², м³ зэрэг нэгжийн зэрэг хэвээр үлдэнэ", () => {
  const text = "Байрны талбай 45 м², эзэлхүүн 120 м³, 3 см² ба 9,8 м/с² байна.";
  assert.equal(repairCyrillic(text), text);
});
