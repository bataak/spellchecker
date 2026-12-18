import { test } from "node:test";
import assert from "node:assert/strict";
import type { SpellerInstance } from "../src/spell/backend.ts";
import {
  CANARY_CORRECT,
  canaryFailures,
  createSpellHealth,
  type SpellHealth,
} from "../src/spell/canary.ts";

const sound = (): SpellerInstance => ({
  spell: (word) => CANARY_CORRECT.includes(word),
  suggest: () => [],
});

const broken = (bad: string[]): SpellerInstance => ({
  spell: (word) => CANARY_CORRECT.includes(word) && !bad.includes(word),
  suggest: () => [],
});

test("canaryFailures: эрүүл толинд алдаа алга", () => {
  assert.deepEqual(canaryFailures(sound()), []);
});

test("canaryFailures: зөв үгийг буруу, буруу үгийг зөв гэвэл бүртгэнэ", () => {
  assert.deepEqual(canaryFailures(broken(["12-р", "234-р"])), [
    "12-р",
    "234-р",
  ]);
  assert.deepEqual(canaryFailures({ spell: () => true, suggest: () => [] }), [
    "алдаатт",
  ]);
  assert.deepEqual(
    canaryFailures({
      spell: () => {
        throw new Error("x");
      },
      suggest: () => [],
    }),
    [...CANARY_CORRECT, "алдаатт"],
  );
});

function setup(rebuilt: () => SpellerInstance, first = broken(["12-р"])) {
  let inst: SpellerInstance | undefined = first;
  let clock = 0;
  let rebuilds = 0;
  const reports: SpellHealth[] = [];
  const health = createSpellHealth({
    primary: () => inst,
    rebuild: async () => {
      rebuilds++;
      inst = rebuilt();
    },
    report: (state) => reports.push(state),
    now: () => clock,
  });
  return {
    health,
    reports,
    rebuilds: () => rebuilds,
    tick: (ms: number) => (clock += ms),
    set: (next: SpellerInstance) => (inst = next),
  };
}

test("spellHealth: эрүүл үед дахин үүсгэхгүй, мэдээлэхгүй", async () => {
  const s = setup(sound, sound());
  await s.health.ensure();
  assert.equal(s.rebuilds(), 0);
  assert.deepEqual(s.reports, []);
});

test("spellHealth: эвдэрсэн толийг дахин үүсгээд эдгэрснийг мэдээлнэ", async () => {
  const s = setup(sound);
  s.tick(95 * 60000);
  await s.health.ensure();
  assert.equal(s.rebuilds(), 1);
  assert.deepEqual(s.reports, [
    { failed: ["12-р"], rebuilds: 1, healthy: true, minutes: 95 },
  ]);
  await s.health.ensure();
  assert.equal(s.rebuilds(), 1);
});

test("spellHealth: давхар дуудлага нэг л удаа дахин үүсгэнэ", async () => {
  const s = setup(sound);
  await Promise.all([s.health.ensure(), s.health.ensure()]);
  assert.equal(s.rebuilds(), 1);
  assert.equal(s.reports.length, 1);
});

test("spellHealth: эдгэрэхгүй бол хязгаарын дараа зогсоно", async () => {
  const s = setup(() => broken(["12-р"]));
  for (let i = 0; i < 5; i++) await s.health.ensure();
  assert.equal(s.rebuilds(), 2);
  assert.deepEqual(
    s.reports.map((r) => [r.rebuilds, r.healthy]),
    [
      [1, false],
      [2, false],
    ],
  );
});

test("spellHealth: дахин эвдэрвэл дахин засна, хязгаар нийтдээ", async () => {
  const s = setup(sound);
  await s.health.ensure();
  s.set(broken(["байна"]));
  await s.health.ensure();
  s.set(broken(["байна"]));
  await s.health.ensure();
  await s.health.ensure();
  assert.equal(s.rebuilds(), 2);
  assert.deepEqual(
    s.reports.map((r) => [r.failed, r.rebuilds, r.healthy]),
    [
      [["12-р"], 1, true],
      [["байна"], 2, true],
      [["байна"], 2, false],
    ],
  );
});

test("spellHealth: дахин үүсгэх алдаа гарвал эрүүл бус гэж мэдээлнэ", async () => {
  const reports: SpellHealth[] = [];
  const health = createSpellHealth({
    primary: () => broken(["12-р"]),
    rebuild: async () => {
      throw new Error("сүлжээ");
    },
    report: (state) => reports.push(state),
    now: () => 0,
  });
  await health.ensure();
  assert.deepEqual(reports, [
    { failed: ["12-р"], rebuilds: 1, healthy: false, minutes: 0 },
  ]);
});
