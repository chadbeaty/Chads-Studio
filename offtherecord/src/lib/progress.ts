// Progression, achievements and streaks. Pure functions over the player's finished runs, so the device and
// the server always agree, and nothing can be awarded that the runs don't prove.

import { SCENARIO_MAP } from "@/content/scenarios";
import type { RunRecord } from "./types";

export interface Achievement {
  id: string;
  name: string;
  text: string;
  earned: (runs: RunRecord[]) => boolean;
  community?: boolean;
}

const has = (runs: RunRecord[], f: (r: RunRecord) => boolean) => runs.some(f);

export const ACHIEVEMENTS: Achievement[] = [
  { id: "sworn-in", name: "Sworn In", text: "Finish your first scenario.", earned: (r) => r.length > 0 },
  { id: "peacekeeper", name: "Peacekeeper", text: "Reach a triumphant ending in What If?", earned: (r) => has(r, (x) => x.mode === "whatif" && x.tone === "triumph") },
  { id: "negotiator", name: "Master Negotiator", text: "Sign the Muscat Accord.", earned: (r) => has(r, (x) => x.scenario === "iran-endgame" && x.ending === "accord") },
  { id: "chaos-agent", name: "Chaos Agent", text: "Finish a Chaos scenario with Chaos at 90 or more.", earned: (r) => has(r, (x) => x.tags.includes("maxchaos")) },
  { id: "truth-hurts", name: "The Truth Hurts", text: "Solve a conspiracy completely.", earned: (r) => has(r, (x) => x.tags.includes("solved")) },
  { id: "butterfly", name: "Butterfly Effect", text: "Trigger a delayed consequence.", earned: (r) => has(r, (x) => x.tags.includes("butterfly")) },
  { id: "no-comment", name: "No Comment", text: "Go off the record and keep it buried.", earned: (r) => has(r, (x) => x.tags.includes("buried")) },
  { id: "hot-mic", name: "Hot Mic", text: "Go off the record and get caught.", earned: (r) => has(r, (x) => x.tags.includes("leaked")) },
  { id: "signature-move", name: "Signature Move", text: "Use a character's special ability.", earned: (r) => has(r, (x) => x.tags.includes("ability")) },
  { id: "secret-agent", name: "Secret Agent", text: "Complete a Chaos secret objective.", earned: (r) => has(r, (x) => x.tags.includes("secret")) },
  { id: "daily", name: "Breaking News", text: "Finish a Daily Crisis.", earned: (r) => has(r, (x) => Boolean(x.day)) },
  { id: "all-modes", name: "Triple Threat", text: "Finish a game in all three modes.", earned: (r) => new Set(r.map((x) => x.mode)).size === 3 },
  { id: "mastermind", name: "Mastermind", text: "Discover every ending in one scenario.", earned: (r) => Object.values(endingsByScenario(r)).some((x) => x.complete) },
  { id: "unpopular", name: "Unpopular Opinion", text: "Pick the least popular option in a Daily Crisis.", earned: (r) => has(r, (x) => x.tags.includes("unpopular")), community: true },
];

export function endingsByScenario(runs: RunRecord[]) {
  const out: Record<string, { seen: string[]; total: number; complete: boolean }> = {};
  for (const r of runs) {
    const s = SCENARIO_MAP[r.scenario];
    if (!s) continue;
    const e = (out[r.scenario] ??= { seen: [], total: s.endings.length, complete: false });
    if (!e.seen.includes(r.ending)) e.seen.push(r.ending);
    e.complete = e.seen.length >= e.total;
  }
  return out;
}

export const LEVELS = [
  { name: "Rookie", xp: 0 },
  { name: "Strategist", xp: 400 },
  { name: "Power Broker", xp: 1200 },
  { name: "Mastermind", xp: 2500 },
  { name: "World Architect", xp: 5000 },
] as const;

/** Progression unlocks: hard scenarios open once you reach Strategist (about two games). Today's crisis is always open. */
export const UNLOCK_LEVEL: Record<"intro" | "standard" | "hard", number> = { intro: 0, standard: 0, hard: 1 };

export function lockFor(difficulty: "intro" | "standard" | "hard", xp: number): string | null {
  const need = UNLOCK_LEVEL[difficulty];
  return levelFor(xp).index >= need ? null : `Reach ${LEVELS[need].name} to unlock`;
}

export function xpFor(runs: RunRecord[]): number {
  let xp = 0;
  const seen = new Set<string>();
  for (const r of [...runs].sort((a, b) => a.at.localeCompare(b.at))) {
    xp += 100;
    const k = `${r.scenario}:${r.ending}`;
    if (!seen.has(k)) xp += 60;
    seen.add(k);
    if (r.day) xp += 80;
    if (r.tags.includes("solved")) xp += 100;
  }
  xp += ACHIEVEMENTS.filter((a) => a.earned(runs)).length * 40;
  return xp;
}

export function levelFor(xp: number) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].xp) i++;
  const next = LEVELS[i + 1];
  return { index: i, name: LEVELS[i].name, next: next?.name ?? null, progress: next ? (xp - LEVELS[i].xp) / (next.xp - LEVELS[i].xp) : 1, toNext: next ? next.xp - xp : 0 };
}

const dayMs = 86_400_000;
const toDay = (iso: string) => Math.floor(Date.parse(iso.slice(0, 10) + "T00:00:00Z") / dayMs);

/** Days in a row with a game played. Forgiving: one missed day between plays doesn't break it. */
export function streak(runs: RunRecord[], today: string): number {
  const days = [...new Set(runs.map((r) => toDay(r.at)))].sort((a, b) => b - a);
  if (!days.length) return 0;
  const t = toDay(today);
  if (t - days[0] > 2) return 0;
  let count = 1;
  for (let i = 1; i < days.length; i++) {
    if (days[i - 1] - days[i] <= 2) count++;
    else break;
  }
  return count;
}

export function bestScores(runs: RunRecord[]) {
  const out: Record<string, number> = {};
  for (const r of runs) out[r.scenario] = Math.max(out[r.scenario] ?? 0, r.score);
  return out;
}
