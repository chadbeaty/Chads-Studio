import type { Activity, PillarId } from "@/content/types";
import { PILLARS } from "@/content/types";
import { ageOn, addDays, daysBetween } from "./age";
import type { ActivityEvent, Prefs } from "./model";

/*
  The recommendation engine. Deterministic and explainable: the same family, history and day always give the same
  plan, and every pick has a plain-language reason. No AI call.

  For each child, each day:
   1. Eligible = activities for the child's exact age in months, minus anything hidden ("not for us"), marked
      unavailable in the last 60 days, needing materials the family doesn't have, or longer than the time they
      usually have.
   2. Score = pillar need (pillars with fewer recent opportunities score higher)
            + novelty (not repeated within days; a gentle return after a couple of weeks)
            − recent skips (a skip is information, not failure)
            ± "did they enjoy it?" answers
            + interest match + small nudges for milestone-supporting and better-evidenced activities
            + a small daily shuffle so the day feels fresh.
   3. Today's idea is the best pick (with a nudge toward short ones: busy days); the backups that follow each
      come from a different area, so the choices feel different from each other.

  Nothing here depends on how often the family opens the app. A family that's been away for three weeks simply
  gets a fresh, well-balanced idea: nothing is "overdue" and there is nothing to catch up on.
*/

export type EngineChild = { id: string; dob: string; interests: string[] };

export type EngineInput = {
  child: EngineChild;
  today: string;
  events: ActivityEvent[];
  prefs: Pick<Prefs, "minutes" | "missing">;
  library: Activity[];
  /** Activities to leave out (e.g. already in today's plan, or swapped out today). */
  exclude?: string[];
  /** How many choices to offer: today's idea plus backups (free plan uses 1). */
  max?: number;
};

export type PlanPick = { id: string; reason: string };

const WINDOW_DAYS = 14;
const UNAVAILABLE_DAYS = 60;

/** Small, stable hash → [0, 1). */
export function hash01(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10_000) / 10_000;
}

function childEvents(events: ActivityEvent[], childId: string): ActivityEvent[] {
  return events.filter((e) => e.childId === childId && !e.deleted);
}

/**
 * Recent practice per pillar for one child, from completed activities in the last `days` days.
 * Primary pillar counts 1, secondary pillars 0.5, and older activity fades linearly.
 */
export function pillarExposure(events: ActivityEvent[], library: Activity[], childId: string, today: string, days = WINDOW_DAYS): Record<PillarId, number> {
  const byId = new Map(library.map((a) => [a.id, a]));
  const out = Object.fromEntries(PILLARS.map((p) => [p, 0])) as Record<PillarId, number>;
  for (const e of childEvents(events, childId)) {
    if (e.type !== "done") continue;
    const ago = daysBetween(e.date, today);
    if (ago < 0 || ago >= days) continue;
    const a = byId.get(e.activityId);
    if (!a) continue;
    const w = 1 - ago / (days * 1.5);
    out[a.pillar] += w;
    for (const p of a.also ?? []) out[p] += 0.5 * w;
  }
  return out;
}

export function eligible(input: EngineInput): Activity[] {
  const { child, today, events, prefs, library } = input;
  const months = ageOn(child.dob, today).totalMonths;
  const mine = childEvents(events, child.id);
  const hidden = new Set(mine.filter((e) => e.type === "hidden").map((e) => e.activityId));
  const unavailable = new Set(
    mine.filter((e) => e.type === "unavailable" && daysBetween(e.date, today) < UNAVAILABLE_DAYS).map((e) => e.activityId),
  );
  const missing = new Set(prefs.missing);
  const exclude = new Set(input.exclude ?? []);
  const budget = Math.max(prefs.minutes, 10);
  return library.filter(
    (a) =>
      months >= a.ages[0] &&
      months <= a.ages[1] &&
      !hidden.has(a.id) &&
      !unavailable.has(a.id) &&
      !exclude.has(a.id) &&
      !a.needs.some((n) => missing.has(n as never)) &&
      a.minutes <= budget,
  );
}

type Scored = { a: Activity; score: number; reason: string };

function scoreAll(input: EngineInput, pool: Activity[]): Scored[] {
  const { child, today, events, library } = input;
  const exposure = pillarExposure(events, library, child.id, today);
  const maxExp = Math.max(1, ...Object.values(exposure));
  const mine = childEvents(events, child.id);
  const lastDone = new Map<string, string>();
  const recentSkips = new Map<string, number>();
  const enjoyed = new Map<string, boolean>();
  for (const e of mine) {
    if (e.type === "done" && (!lastDone.has(e.activityId) || lastDone.get(e.activityId)! < e.date)) lastDone.set(e.activityId, e.date);
    if (e.type === "done" && typeof e.feedback?.enjoyed === "boolean") enjoyed.set(e.activityId, e.feedback.enjoyed);
    if ((e.type === "skipped" || e.type === "swapped") && daysBetween(e.date, today) < 10) recentSkips.set(e.activityId, (recentSkips.get(e.activityId) ?? 0) + 1);
  }
  const interests = new Set(child.interests);
  const quietest = [...PILLARS].sort((x, y) => exposure[x] - exposure[y]);

  return pool.map((a) => {
    const need = 1 - exposure[a.pillar] / maxExp; // 0..1
    const last = lastDone.get(a.id);
    const ago = last ? daysBetween(last, today) : Infinity;
    const novelty = ago === Infinity ? 0.6 : ago <= 2 ? -1.5 : ago < 7 ? -0.5 : ago < 14 ? 0 : 0.35;
    const skips = -0.6 * (recentSkips.get(a.id) ?? 0);
    // "Did they enjoy it?" A yes brings it back sooner once it's no longer recent; a no makes it rarer.
    const liked = enjoyed.get(a.id);
    const taste = liked === true ? (ago >= 7 ? 0.35 : 0) : liked === false ? -0.6 : 0;
    const interest = a.interests.some((i) => interests.has(i)) ? 0.4 : 0;
    const kind = a.kind === "milestone" ? 0.15 : a.kind === "challenge" ? -0.05 : 0;
    const evidence = { strong: 0.2, moderate: 0.15, emerging: 0.05, expert: 0 }[a.evidence.class];
    const jitter = hash01(`${child.id}|${today}|${a.id}`) * 0.45;
    const score = 1.4 * need + novelty + skips + taste + interest + kind + evidence + jitter;

    let reason = "A good fit for this age.";
    if (quietest.slice(0, 2).includes(a.pillar) && need > 0.5) reason = "This area has had fewer chances lately.";
    else if (liked === true && ago >= 7) reason = "They enjoyed this last time.";
    else if (interest) reason = "Matches something they love.";
    else if (ago >= 14 && ago !== Infinity) reason = "A favorite worth coming back to.";
    else if (a.kind === "milestone") reason = "Supports skills most children are building at this age.";
    return { a, score, reason };
  });
}

/**
 * Today's choices: the idea first, then backups. Each choice fits the time the family usually has, and each comes
 * from a different area where possible. The first pick leans short, because most days are busy.
 */
export function suggest(input: EngineInput): PlanPick[] {
  const pool = eligible(input);
  if (!pool.length) return [];
  const scored = scoreAll(input, pool);
  const max = Math.max(1, Math.min(input.max ?? 4, 6));
  const picks: PlanPick[] = [];
  const usedPillars = new Map<PillarId, number>();

  while (picks.length < max) {
    let best: Scored | undefined;
    let bestScore = -Infinity;
    for (const s of scored) {
      if (picks.some((p) => p.id === s.a.id)) continue;
      const penalty = (usedPillars.get(s.a.pillar) ?? 0) * 1.2 + (s.a.also ?? []).reduce((n, p) => n + (usedPillars.get(p) ?? 0) * 0.25, 0);
      const quick = !picks.length && s.a.minutes <= 10 ? 0.25 : 0;
      const v = s.score - penalty + quick;
      if (v > bestScore) {
        bestScore = v;
        best = s;
      }
    }
    if (!best) break;
    picks.push({ id: best.a.id, reason: best.reason });
    usedPillars.set(best.a.pillar, (usedPillars.get(best.a.pillar) ?? 0) + 1);
  }
  return picks;
}

/** Every eligible activity, best fit first. Explore uses this so the most suitable ideas come first. */
export function rank(input: EngineInput): Activity[] {
  const pool = eligible(input);
  return scoreAll(input, pool)
    .sort((x, y) => y.score - x.score)
    .map((s) => s.a);
}

/** A replacement for one activity in today's plan: similar length, different from everything already offered today. */
export function swapFor(input: EngineInput, current: string[], out: string): PlanPick | undefined {
  const outA = input.library.find((a) => a.id === out);
  const pool = eligible({ ...input, exclude: [...(input.exclude ?? []), ...current, out] });
  if (!pool.length) return undefined;
  const scored = scoreAll(input, pool)
    .map((s) => ({ ...s, score: s.score - (outA ? Math.abs(s.a.minutes - outA.minutes) / 15 : 0) }))
    .sort((x, y) => y.score - x.score);
  const best = scored[0];
  return { id: best.a.id, reason: best.reason };
}

export { addDays };
