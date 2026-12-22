import { RULES_2025 } from "./2025";
import type { RulePack, RuleRecord } from "./types";

/** Only years listed here can be prepared. A missing year is an error, never a silent substitute. */
const PACKS: Record<number, RulePack> = { 2025: RULES_2025 };

export const SUPPORTED_YEARS = Object.values(PACKS).filter((p) => p.status === "active").map((p) => p.taxYear);

export function rulesFor(year: number): RulePack {
  const p = PACKS[year];
  if (!p || p.status !== "active") throw new Error(`Tax year ${year} is not supported yet`);
  return p;
}

export function rule(year: number, id: string): RuleRecord {
  const r = rulesFor(year).rules.find((x) => x.id === id);
  if (!r) throw new Error(`Unknown rule ${id} for ${year}`);
  return r;
}

export * from "./types";
