// Brute-force helpers for investigations: every way to spend the action budget on leads and questions.
import { act, startCase, type CaseAction, type CaseState } from "@/engine/case";
import type { CaseScenario } from "@/engine/types";

export function revealActions(c: CaseScenario): CaseAction[] {
  return [
    ...c.leads.map((l) => ({ type: "lead" as const, id: l.id })),
    ...c.people.flatMap((p) => p.questions.map((q) => ({ type: "ask" as const, person: p.id, q: q.id }))),
  ];
}

function tryAct(c: CaseScenario, s: CaseState, a: CaseAction): CaseState | null {
  try {
    return act(c, s, a);
  } catch {
    return null;
  }
}

/** Applies a set of actions in any order that works, then makes every free connection. */
export function play(c: CaseScenario, set: CaseAction[]): CaseState | null {
  let s = startCase(c);
  let todo = [...set];
  let progress = true;
  while (todo.length && progress) {
    progress = false;
    for (const a of [...todo]) {
      const n = tryAct(c, s, a);
      if (n) {
        s = n;
        todo = todo.filter((x) => x !== a);
        progress = true;
      }
    }
  }
  if (todo.length) return null;
  let linked = true;
  while (linked) {
    linked = false;
    for (const l of c.links) {
      if (s.found.includes(l.a) && s.found.includes(l.b) && !s.links.includes([l.a, l.b].sort().join("|"))) {
        s = act(c, s, { type: "link", a: l.a, b: l.b });
        linked = true;
      }
    }
  }
  return s;
}

export function* subsets<T>(items: T[], max: number, start = 0, acc: T[] = []): Generator<T[]> {
  yield acc;
  if (acc.length === max) return;
  for (let i = start; i < items.length; i++) yield* subsets(items, max, i + 1, [...acc, items[i]]);
}
