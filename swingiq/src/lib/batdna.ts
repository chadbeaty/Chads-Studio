import type { MetricKey } from "@/engine/types";
import type { Bat, Session, SwingRecord } from "./store/types";

/**
 * Bat DNA: how a hitter actually swings each of their bats, from recorded swings only.
 * Nothing here is estimated beyond what each swing already measured. Speeds come from a sensor/radar reading the
 * player entered, or else from a slo-mo video's ball tracking. Comparisons need enough swings to mean anything.
 */
export const MIN_SWINGS_TO_COMPARE = 15;

export type BatStats = {
  batId: string;
  swings: number;
  enough: boolean;
  needMore: number;
  avgScore: number | null;
  /** 0–100: 100 = every swing scored the same. From the spread of Gapper Scores. */
  scoreConsistency: number | null;
  /** Standard deviation of foot-down timing, ms. Lower = more repeatable timing. */
  timingSpreadMs: number | null;
  categories: Partial<Record<string, number>>;
  /** From sensor/radar readings the player entered, else slo-mo video tracking. */
  batSpeed: SpeedStat | null;
  launchAngle: SpeedStat | null;
  exitVelocity: SpeedStat | null;
  /** Share of mic-checked swings where contact was heard. */
  contactRate: { rate: number; n: number } | null;
  /** Share of tagged balls in play that were line drives. */
  linerRate: { rate: number; n: number } | null;
};

export type SpeedStat = {
  avg: number;
  n: number;
  /** Average of the best three: what this hitter can do with this bat. */
  best: number;
  /** How many came from a sensor/radar vs slo-mo video. */
  sensor: number;
  video: number;
  /** Exit velo only: whether these are pitched balls or balls off a tee or toss. Never both. */
  off?: "pitch" | "tee";
};

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const sd = (xs: number[]) => {
  const m = mean(xs);
  if (m === null || xs.length < 3) return null;
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1));
};

/** Which bat a swing used: its own setting, else its session's. */
export function batOf(sw: SwingRecord, sessions: Map<string, Session>): string | null {
  if (sw.batId !== undefined) return sw.batId;
  return sessions.get(sw.sessionId)?.batId ?? null;
}

function metricValues(swings: SwingRecord[], k: MetricKey): number[] {
  return swings
    .map((s) => s.analysis.metrics[k])
    .filter((m) => m && m.source !== "unavailable" && m.value !== null)
    .map((m) => m!.value!);
}

const offTee = (s: SwingRecord) => s.analysis.hitFrom === "tee" || s.analysis.hitFrom === "toss";

/**
 * Exit velo for one bat. A pitch brings its own speed to the collision, so the same swing hits a pitched ball a few mph
 * harder than one on a tee. Averaging the two would make whichever bat got more tee work look dead, so it's one or the
 * other: whichever there's more of, pitched on a tie.
 */
function exitVeloStat(swings: SwingRecord[]): SpeedStat | null {
  const pitched = speedStat(swings.filter((s) => !offTee(s)), "exitVelocity");
  const tee = speedStat(swings.filter(offTee), "exitVelocity");
  if (tee && (!pitched || tee.n > pitched.n)) return { ...tee, off: "tee" };
  return pitched && { ...pitched, off: "pitch" };
}

/** Can these two bats' exit velos be put side by side? Not when one was hit off a tee and the other off pitching. */
export function sameKindOfHits(a: BatStats, b: BatStats): boolean {
  return !a.exitVelocity || !b.exitVelocity || a.exitVelocity.off === b.exitVelocity.off;
}

/** A speed per swing: the player's sensor/radar reading if they entered one, else the slo-mo measurement. */
export function speedStat(swings: SwingRecord[], k: "batSpeed" | "launchAngle" | "exitVelocity"): SpeedStat | null {
  const xs: number[] = [];
  let sensor = 0;
  let video = 0;
  for (const s of swings) {
    const ext = (s.external ?? []).filter((e) => e.key === k).map((e) => e.value);
    if (ext.length) {
      xs.push(...ext);
      sensor += ext.length;
      continue;
    }
    const m = s.analysis.metrics[k];
    if (m && m.source === "cv_estimated" && m.value !== null && m.plusMinus !== undefined) {
      xs.push(m.value);
      video++;
    }
  }
  const m = mean(xs);
  if (m === null) return null;
  const top = [...xs].sort((a, b) => b - a).slice(0, 3);
  return { avg: m, n: xs.length, best: mean(top)!, sensor, video };
}

export function batStats(bat: Bat, all: SwingRecord[], sessions: Map<string, Session>): BatStats {
  const swings = all.filter((s) => batOf(s, sessions) === bat.id);
  const scores = swings.map((s) => s.analysis.score.overall).filter((x): x is number => x !== null);
  const scoreSd = sd(scores);
  const timing = metricValues(swings, "strideTiming");
  const timingSd = sd(timing);

  const cats: Record<string, number[]> = {};
  for (const s of swings) for (const c of s.analysis.score.categories ?? []) if (c.score !== null) (cats[c.key] ??= []).push(c.score);
  const categories: Partial<Record<string, number>> = {};
  for (const [k, xs] of Object.entries(cats)) categories[k] = Math.round(mean(xs)!);

  const micChecked = swings.filter((s) => s.analysis.metrics.contact?.source === "measured");
  const inPlay = swings.filter((s) => s.tag?.type && s.tag.type !== "miss" && s.tag.type !== "foul");
  return {
    batId: bat.id,
    swings: swings.length,
    enough: swings.length >= MIN_SWINGS_TO_COMPARE,
    needMore: Math.max(0, MIN_SWINGS_TO_COMPARE - swings.length),
    avgScore: scores.length ? Math.round(mean(scores)!) : null,
    scoreConsistency: scoreSd === null ? null : Math.max(0, Math.round(100 - scoreSd * 3)),
    timingSpreadMs: timingSd === null ? null : Math.round(timingSd),
    categories,
    batSpeed: speedStat(swings, "batSpeed"),
    launchAngle: speedStat(swings, "launchAngle"),
    exitVelocity: exitVeloStat(swings),
    contactRate: micChecked.length ? { rate: micChecked.filter((s) => s.analysis.metrics.contact?.value === 1).length / micChecked.length, n: micChecked.length } : null,
    linerRate: inPlay.length ? { rate: inPlay.filter((s) => s.tag?.type === "liner").length / inPlay.length, n: inPlay.length } : null,
  };
}
