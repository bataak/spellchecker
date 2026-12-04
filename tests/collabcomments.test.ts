import { test } from "node:test";
import assert from "node:assert/strict";
import * as Y from "yjs";
import { installDom } from "./helpers/dom.ts";
import {
  createComments,
  MAX_COMMENTS,
  MAX_QUOTE,
  type Comments,
} from "../src/collab/comments.ts";
import { authorKey, validComment } from "../src/collab/commentstored.ts";
import {
  commentsCount,
  commentsView,
  resolveAllQuestion,
  resolvedLabel,
} from "../src/collab/commentview.ts";
import type { CommentThread } from "../src/collab/comments.ts";
import { answer, asks } from "./helpers/ask.ts";
import { localViews } from "../src/collab/talkparts.ts";
import { bindText } from "../src/collab/textbind.ts";

const dom = installDom("");
test.after(() => dom.close());

function pair(): [Y.Doc, Y.Doc] {
  const a = new Y.Doc({ gc: false });
  const b = new Y.Doc({ gc: false });
  a.on("update", (update: Uint8Array) => Y.applyUpdate(b, update, "net"));
  b.on("update", (update: Uint8Array) => Y.applyUpdate(a, update, "net"));
  return [a, b];
}

function open(doc: Y.Doc, author: string, name = author): Comments {
  const text = doc.getText("t");
  return createComments({
    doc,
    texts: () => new Map([[null, text]]),
    active: () => text,
    author,
    profile: () => ({ name, color: 2 }),
  });
}

function draftOf(comments: Comments, doc: Y.Doc, word: string) {
  const value = doc.getText("t").toString();
  const start = value.indexOf(word);
  return comments.draft(start, start + word.length, word)!;
}

test("шүүмж хамтрагчид дамжиж, засвар хийхэд байрлалаа хадгална", () => {
  const [a, b] = pair();
  a.getText("t").insert(0, "Сайн байна уу найзаа");
  const mine = open(a, "aaa", "Бат");
  const theirs = open(b, "bbb", "Дулмаа");
  const id = mine.add(draftOf(mine, a, "байна"), "  Энэ үгийг солих уу?  ")!;
  assert.ok(id);
  const [thread] = theirs.list();
  assert.equal(thread!.text, "Энэ үгийг солих уу?");
  assert.equal(thread!.quote, "байна");
  assert.equal(thread!.name, "Бат");
  assert.equal(thread!.mine, false);
  assert.equal(mine.list()[0]!.mine, true);
  assert.deepEqual([thread!.from, thread!.to], [5, 10]);

  b.getText("t").insert(0, "Өглөө. ");
  assert.deepEqual(mine.spans(), [{ id, from: 12, to: 17 }]);
  a.getText("t").insert(14, "й");
  assert.deepEqual(mine.spans(), [{ id, from: 12, to: 18 }]);
  assert.deepEqual(mine.at(13), { id, inside: true });
  assert.deepEqual(mine.at(17), { id, inside: true });
  assert.deepEqual(mine.at(12), { id, inside: false });
  assert.deepEqual(mine.at(18), { id, inside: false });
  assert.equal(mine.at(3), null);

  b.getText("t").delete(12, 6);
  const gone = theirs.list()[0]!;
  assert.equal(gone.from, null);
  assert.deepEqual(theirs.spans(), []);
});

test("хариулт, шийдсэн төлөв, засах ба устгах эрх", () => {
  const [a, b] = pair();
  a.getText("t").insert(0, "Нэг хоёр гурав");
  const mine = open(a, "aaa");
  const theirs = open(b, "bbb");
  const id = mine.add(draftOf(mine, a, "хоёр"), "Тоо зөв үү")!;

  assert.equal(theirs.reply(id, "Зөв"), true);
  assert.equal(theirs.reply("missing", "Зөв"), false);
  assert.equal(theirs.reply(id, "   "), false);
  const reply = mine.list()[0]!.replies[0]!;
  assert.equal(reply.text, "Зөв");
  assert.equal(reply.mine, false);
  assert.equal(theirs.reply(reply.id, "хариултанд хариулт"), false);

  assert.equal(theirs.edit(id, "хакердсан"), false);
  assert.equal(theirs.remove(id), false);
  assert.equal(mine.edit(id, "Тоо зөв бичигдсэн үү"), true);
  assert.equal(theirs.list()[0]!.text, "Тоо зөв бичигдсэн үү");
  assert.equal(theirs.list()[0]!.edited, true);

  assert.equal(theirs.resolve(id, true), true);
  assert.equal(mine.list()[0]!.resolved, true);
  assert.deepEqual(mine.spans(), []);
  assert.equal(mine.resolve(id, false), true);
  assert.equal(theirs.list()[0]!.resolved, false);

  assert.equal(mine.remove(id), true);
  assert.deepEqual(theirs.list(), []);
  assert.equal(b.getMap("comments").size, 0);
});

test("ноорог зөвхөн editor-той таарах сонголтоос үүснэ", () => {
  const doc = new Y.Doc();
  doc.getText("t").insert(0, "абв гдеж");
  const comments = open(doc, "aaa");
  assert.ok(comments.draft(0, 3, "абв"));
  assert.equal(comments.draft(0, 3, "өөр"), null);
  assert.equal(comments.draft(3, 3, ""), null);
  assert.equal(comments.draft(3, 4, " "), null);
  assert.equal(comments.draft(0, 99, "абв"), null);
  doc.getText("t").insert(8, " " + "я".repeat(MAX_QUOTE * 2));
  const long = doc.getText("t").toString();
  assert.equal(comments.draft(0, long.length, long)!.quote.length, MAX_QUOTE);
  const none = createComments({
    doc,
    texts: () => new Map(),
    active: () => null,
    author: "aaa",
    profile: () => ({ name: "Би", color: 0 }),
  });
  assert.equal(none.draft(0, 3, "абв"), null);
});

test("хуурамч оруулгыг шүүж, зохиогчийн түлхүүр өрөө бүрт өөр", () => {
  const [a, b] = pair();
  a.getText("t").insert(0, "текст");
  const mine = open(a, "aaa");
  b.getMap("comments").set("bad", { i: "bad", t: "x" });
  b.getMap("comments").set("x1", {
    i: "x1",
    n: "Хуурамч",
    c: 1,
    a: 1,
    t: "хоёулаа",
    u: "ccc",
    f: "AA",
    h: "AA",
    q: "",
    o: "y",
  });
  assert.equal(a.getMap("comments").size, 0);
  assert.deepEqual(mine.list(), []);
  assert.equal(validComment("x", { i: "y" }), false);
  assert.notEqual(authorKey("dev", "r1"), authorKey("dev", "r2"));
  assert.equal(authorKey("dev", "r1"), authorKey("dev", "r1"));
  assert.ok(authorKey("dev", "r1").length <= 16);
});

test("устгагдсан шүүмжийн хариулт, дээд хэмжээнээс илүү шүүмжийг тоолохгүй", () => {
  const [a, b] = pair();
  a.getText("t").insert(0, "Сайн байна уу");
  const mine = open(a, "aaa");
  const theirs = open(b, "bbb");
  const id = mine.add(draftOf(mine, a, "байна"), "Асуулт")!;
  mine.seen();
  b.transact(() => {
    theirs.reply(id, "Хариулт");
    a.getMap("comments").delete(id);
  });
  assert.deepEqual(mine.list(), []);
  assert.equal(mine.unread(), 0);
  const map = b.getMap("comments");
  const stamp = { n: "Ч", c: 1, t: "x", u: "ccc", f: "AA", h: "AA", q: "" };
  b.transact(() => {
    for (let index = 0; index < MAX_COMMENTS + 20; index++) {
      const key = "s" + String(index).padStart(5, "0");
      map.set(key, { ...stamp, i: key, a: index });
    }
  });
  assert.equal(mine.list().length, MAX_COMMENTS);
  assert.equal(mine.unread(), MAX_COMMENTS);
});

test("шүүмжийн самбар бичих, хариулах, шийдэх, засахыг харуулна", () => {
  const doc = new Y.Doc();
  doc.getText("t").insert(0, "Сайн байна уу");
  const comments = open(doc, "aaa", "Бат");
  const revealed: CommentThread[] = [];
  const view = commentsView(comments, (thread) => void revealed.push(thread));
  document.body.append(view.el);
  view.shown(true);
  const empty = view.el.querySelector<HTMLElement>(".talk-empty")!;
  assert.equal(empty.hidden, false);

  view.compose(draftOf(comments, doc, "байна"));
  const form = view.el.querySelector<HTMLFormElement>(".talk-compose")!;
  assert.equal(form.hidden, false);
  assert.equal(form.querySelector(".talk-compose-quote")!.textContent, "байна");
  const input = form.querySelector<HTMLTextAreaElement>("textarea")!;
  input.value = "Шүүмж нэг";
  input.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter" }));
  assert.equal(form.hidden, true);
  assert.equal(empty.hidden, true);
  const row = view.el.querySelector<HTMLElement>(".talk-thread")!;
  assert.ok(row.classList.contains("is-active"));
  assert.equal(row.querySelector(".talk-msg-text")!.textContent, "Шүүмж нэг");
  assert.equal(
    view.el.querySelector(".talk-changes-count")!.textContent,
    commentsCount(1),
  );

  row.querySelector<HTMLButtonElement>(".talk-quote")!.click();
  assert.equal(revealed[0]!.from, 5);

  const reply = row.querySelector<HTMLTextAreaElement>(".talk-reply-input")!;
  reply.value = "Хариу";
  reply.dispatchEvent(new window.Event("input"));
  reply.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter" }));
  const fresh = view.el.querySelector<HTMLElement>(".talk-thread")!;
  assert.equal(
    fresh.querySelector(".talk-reply .talk-msg-text")!.textContent,
    "Хариу",
  );

  fresh.querySelector<HTMLButtonElement>('[aria-label="Засах"]')!.click();
  const edit = view.el.querySelector<HTMLTextAreaElement>(".talk-edit")!;
  assert.equal(edit.value, "Шүүмж нэг");
  edit.value = "Шүүмж хоёр";
  edit.dispatchEvent(new window.Event("input"));
  edit.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter" }));
  assert.equal(comments.list()[0]!.text, "Шүүмж хоёр");
  assert.match(
    view.el.querySelector(".talk-thread .talk-msg-time")!.textContent!,
    /засварласан/,
  );

  view.el
    .querySelector<HTMLButtonElement>('[aria-label="Шийдсэн гэж тэмдэглэх"]')!
    .click();
  assert.equal(view.el.querySelector(".talk-thread"), null);
  const toggle = view.el.querySelector<HTMLButtonElement>(
    ".talk-changes-bar .talk-accept-all:last-child",
  )!;
  assert.equal(toggle.textContent, resolvedLabel(1, false));
  toggle.click();
  assert.ok(view.el.querySelector(".talk-thread.is-resolved"));
  assert.equal(view.el.querySelector(".talk-reply-input"), null);
  view.destroy();
  view.el.remove();
});

test("нээлттэй шүүмжийн ишлэл хамтрагчийн засварын дараах байршилд очно", () => {
  const [a, b] = pair();
  const text = a.getText("t");
  text.insert(0, "One target remains.");
  const comments = open(a, "owner");
  const id = comments.add(draftOf(comments, a, "target"), "Check this word")!;
  const editor = document.createElement("textarea");
  const binding = bindText(editor, text);
  binding.attach();
  const views = localViews(comments, { editor, openPath: () => {} });
  const view = views.views.comments;
  view.shown(true);
  const quote = () => view.el.querySelector<HTMLButtonElement>(".talk-quote")!;
  const remote = b.getText("t");

  remote.insert(0, "New draft. ");
  const from = editor.value.indexOf("target");
  assert.deepEqual(comments.spans(), [{ id, from, to: from + 6 }]);
  quote().click();
  assert.equal(
    editor.value.slice(editor.selectionStart, editor.selectionEnd),
    "target",
  );

  remote.delete(from, 6);
  editor.setSelectionRange(0, 0);
  quote().click();
  assert.deepEqual([editor.selectionStart, editor.selectionEnd], [0, 0]);
  assert.equal(quote().disabled, true);
  binding.destroy();
  views.destroy();
  comments.destroy();
});

test("бүх нээлттэй шүүмжийг баталгаажуулсны дараа нэг дор шийднэ", async () => {
  const doc = new Y.Doc();
  doc.getText("t").insert(0, "Нэг хоёр гурав");
  const comments = open(doc, "aaa");
  const view = commentsView(comments, () => {});
  document.body.append(view.el);
  view.shown(true);
  const all = view.el.querySelector<HTMLButtonElement>(
    ".talk-changes-bar .talk-accept-all",
  )!;
  assert.equal(all.textContent, "Бүгдийг шийдэх");
  assert.equal(all.hidden, true);
  comments.add(draftOf(comments, doc, "Нэг"), "Эхнийх");
  comments.add(draftOf(comments, doc, "гурав"), "Хоёр дахь");
  assert.equal(all.hidden, false);
  all.click();
  assert.deepEqual(asks(), [resolveAllQuestion(2)]);
  await answer("Болих");
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(comments.list().filter((t) => t.resolved).length, 0);
  all.click();
  await answer("Шийдэх");
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.ok(comments.list().every((thread) => thread.resolved));
  assert.equal(all.hidden, true);
  assert.equal(view.el.querySelectorAll(".talk-thread").length, 0);
  view.destroy();
  view.el.remove();
});

test("шүүмж дээр дарахад түүний хариулах талбар идэвхжинэ", () => {
  const doc = new Y.Doc();
  doc.getText("t").insert(0, "Нэг хоёр гурав");
  const comments = open(doc, "aaa");
  const view = commentsView(comments, () => {});
  document.body.append(view.el);
  view.shown(true);
  comments.add(draftOf(comments, doc, "Нэг"), "Эхнийх");
  comments.add(draftOf(comments, doc, "гурав"), "Хоёр дахь");
  const rows = [...view.el.querySelectorAll<HTMLElement>(".talk-thread")];
  rows[1]!.querySelector<HTMLElement>(".talk-msg-text")!.click();
  const reply = rows[1]!.querySelector(".talk-reply-input");
  assert.equal(document.activeElement, reply);
  assert.ok(rows[1]!.classList.contains("is-active"));
  assert.equal(rows[0]!.classList.contains("is-active"), false);
  (document.activeElement as HTMLElement).blur();
  rows[0]!.querySelector<HTMLButtonElement>(".talk-quote")!.click();
  assert.notEqual(
    document.activeElement,
    rows[0]!.querySelector(".talk-reply-input"),
  );
  view.destroy();
  view.el.remove();
});

test("өөрийн шүүмж, хариултын нэрийн хажууд (та) гэж бичнэ", () => {
  const [a, b] = pair();
  a.getText("t").insert(0, "Нэг хоёр гурав");
  const mine = open(a, "aaa", "Бат");
  const theirs = open(b, "bbb", "Дулмаа");
  const id = mine.add(draftOf(mine, a, "хоёр"), "Миний шүүмж")!;
  theirs.reply(id, "Зочны хариу");
  const view = commentsView(mine, () => {});
  document.body.append(view.el);
  view.shown(true);
  const names = [...view.el.querySelectorAll(".talk-msg-name")].map(
    (node) => node.textContent,
  );
  assert.deepEqual(names, ["Бат (та)", "Дулмаа"]);
  view.destroy();
  view.el.remove();
});

test("урвуу налуу зураас ихтэй урт шүүмж хадгалагдаж, хамтрагчид харагдана", () => {
  const [a, b] = pair();
  a.getText("t").insert(0, "\\\\".repeat(200) + " төгсгөл");
  const mine = open(a, "aaa");
  const theirs = open(b, "bbb");
  const quote = a.getText("t").toString().slice(0, 300);
  const id = mine.add(mine.draft(0, 300, quote)!, "\\".repeat(2000));
  assert.ok(id);
  assert.equal(theirs.list().length, 1);
  assert.equal(theirs.list()[0]!.text.length, 2000);
  assert.equal(b.getMap("comments").size, 1);
});

test("хариулт бичиж байхад хамтрагч шүүмж нэмбэл курсор байрандаа үлдэнэ", () => {
  const [a, b] = pair();
  a.getText("t").insert(0, "Нэг хоёр гурав");
  const mine = open(a, "aaa");
  const theirs = open(b, "bbb");
  const id = mine.add(draftOf(mine, a, "Нэг"), "Эхнийх")!;
  const view = commentsView(mine, () => {});
  document.body.append(view.el);
  view.shown(true);
  const reply = view.el.querySelector<HTMLTextAreaElement>(
    `[data-id="${id}"] .talk-reply-input`,
  )!;
  reply.value = "дундаас засна";
  reply.dispatchEvent(new window.Event("input"));
  reply.focus();
  reply.setSelectionRange(4, 6);
  theirs.add(draftOf(theirs, b, "гурав"), "Хамтрагчийн шүүмж");
  const again = document.activeElement as HTMLTextAreaElement;
  assert.ok(again.matches(".talk-reply-input"));
  assert.equal(again.value, "дундаас засна");
  assert.deepEqual([again.selectionStart, again.selectionEnd], [4, 6]);
  view.destroy();
  view.el.remove();
});

test("бүгдийг шийдэх нэг шинэчлэлтээр хамтрагчид очно", () => {
  const [a, b] = pair();
  a.getText("t").insert(0, "Нэг хоёр гурав дөрөв");
  const mine = open(a, "aaa");
  const theirs = open(b, "bbb");
  const ids = ["Нэг", "хоёр", "гурав"].map((word) =>
    mine.add(draftOf(mine, a, word), word)!,
  );
  let updates = 0;
  let changes = 0;
  b.on("update", () => updates++);
  theirs.onChange(() => changes++);
  mine.resolveAll(ids);
  assert.equal(updates, 1);
  assert.equal(changes, 1);
  assert.ok(theirs.list().every((thread) => thread.resolved));
});

test("шүүмжийн хязгаарт хүрэхэд самбар шалтгааныг харуулж, устгахад нуугдана", () => {
  const doc = new Y.Doc();
  doc.getText("t").insert(0, "Сайн байна уу");
  const comments = open(doc, "aaa", "Бат");
  const view = commentsView(comments, () => {});
  document.body.append(view.el);
  view.shown(true);
  const limit = view.el.querySelector<HTMLElement>(".talk-limit")!;
  assert.equal(limit.hidden, true);
  const stamp = { n: "Ч", c: 1, t: "x", u: "aaa", f: "AA", h: "AA", q: "" };
  const map = doc.getMap("comments");
  doc.transact(() => {
    for (let index = 0; index < MAX_COMMENTS; index++) {
      const key = "s" + String(index).padStart(5, "0");
      map.set(key, { ...stamp, i: key, a: index });
    }
  });
  assert.equal(limit.hidden, false);
  assert.equal(comments.add(draftOf(comments, doc, "байна"), "шинэ"), null);
  assert.ok(comments.remove("s00000"));
  assert.equal(limit.hidden, true);
  view.el.remove();
});
