// Walks every path through a decision scenario (every available option, every round) for each playable
// character, with a few seeds. Used by the tests and by scripts/balance.ts.
import { choose, currentBeat, finish, isOver, start, type Ctx, type SimState } from "@/engine/sim";
import type { Character, DecisionScenario } from "@/engine/types";

export interface PathResult {
  character: string;
  seed: number;
  picks: string[];
  ending: string;
  score: number;
  state: SimState;
}

export function walk(scenario: DecisionScenario, characters: Record<string, Character>, seeds: number[], variant?: (s: SimState, round: number) => { offRecord?: boolean; ability?: boolean }): PathResult[] {
  const ctx: Ctx = { scenario, characters };
  const out: PathResult[] = [];
  const rec = (s: SimState, picks: string[]) => {
    if (isOver(ctx, s)) {
      const r = finish(ctx, s);
      out.push({ character: s.character, seed: s.seed, picks, ending: r.ending.id, score: r.score, state: s });
      return;
    }
    const v = currentBeat(ctx, s)!;
    for (const c of v.choices.filter((x) => x.available)) {
      const extra = variant?.(s, s.round) ?? {};
      const ok = extra.offRecord ? c.choice.offRecord !== false && !s.offRecordUsed : false;
      rec(choose(ctx, s, { choice: c.choice.id, offRecord: ok || undefined, ability: extra.ability && !s.abilityUsed && characters[s.character].ability.kind !== "deniable" ? true : undefined }), [...picks, c.choice.id]);
    }
  };
  for (const ch of scenario.cast) for (const seed of seeds) rec(start(ctx, ch, seed), []);
  return out;
}
