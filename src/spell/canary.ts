import type { SpellerInstance } from "./backend.ts";

export const CANARY_CORRECT: readonly string[] = [
  "байна",
  "1-р",
  "12-р",
  "234-р",
];
export const CANARY_WRONG: readonly string[] = ["алдаатт"];
export const CANARY_WORDS: readonly string[] = [
  ...CANARY_CORRECT,
  ...CANARY_WRONG,
];
export const CANARY_REBUILDS = 2;

export interface SpellHealth {
  readonly failed: readonly string[];
  readonly rebuilds: number;
  readonly healthy: boolean;
  readonly minutes: number;
}

export interface SpellHealthDeps {
  readonly primary: () => SpellerInstance | undefined;
  readonly rebuild: () => Promise<void>;
  readonly report: (health: SpellHealth) => void;
  readonly now?: () => number;
  readonly limit?: number;
}

export interface SpellHealthCheck {
  ensure(): Promise<void>;
}

function answer(inst: SpellerInstance, word: string): boolean | null {
  try {
    return inst.spell(word);
  } catch {
    return null;
  }
}

export function canaryFailures(inst: SpellerInstance): string[] {
  return [
    ...CANARY_CORRECT.filter((word) => answer(inst, word) !== true),
    ...CANARY_WRONG.filter((word) => answer(inst, word) !== false),
  ];
}

export function createSpellHealth(deps: SpellHealthDeps): SpellHealthCheck {
  const now = deps.now ?? Date.now;
  const limit = deps.limit ?? CANARY_REBUILDS;
  const started = now();
  let rebuilds = 0;
  let gaveUp = false;
  let running: Promise<void> | null = null;

  const healthy = (): boolean => {
    const inst = deps.primary();
    return !!inst && canaryFailures(inst).length === 0;
  };

  const report = (failed: string[], ok: boolean): void =>
    deps.report({
      failed,
      rebuilds,
      healthy: ok,
      minutes: Math.max(0, Math.round((now() - started) / 60000)),
    });

  async function heal(failed: string[]): Promise<void> {
    if (rebuilds >= limit) {
      gaveUp = true;
      report(failed, false);
      return;
    }
    rebuilds++;
    try {
      await deps.rebuild();
    } catch {
      gaveUp = rebuilds >= limit;
      report(failed, false);
      return;
    }
    const ok = healthy();
    if (!ok && rebuilds >= limit) gaveUp = true;
    report(failed, ok);
  }

  return {
    ensure() {
      if (running) return running;
      if (gaveUp) return Promise.resolve();
      const inst = deps.primary();
      if (!inst) return Promise.resolve();
      const failed = canaryFailures(inst);
      if (!failed.length) return Promise.resolve();
      running = heal(failed).finally(() => {
        running = null;
      });
      return running;
    },
  };
}
