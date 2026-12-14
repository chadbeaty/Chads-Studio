import type { Activity, PillarId } from "@/content/types";
import { PILLARS } from "@/content/types";
import { TIPS, type Tip } from "@/content/tips";
import { addDays, ageOn, daysBetween } from "./age";
import { bestForPillar, hash01, type EngineInput } from "./engine";
import type { ActivityEvent } from "./model";

/*
  Progress, counted as opportunities, never as ability. We report what you did together and which areas got fewer
  chances. Nothing here is a score of the child.
*/

export type Week = {
  from: string;
  to: string;
  done: { event: ActivityEvent; activity: Activity }[];
  minutes: number;
  /** Opportunities per pillar this week (primary 1, secondary 0.5). */
  marks: Record<PillarId, number>;
  practiced: PillarId[];
  fewer: PillarId[];
  daysTogether: number;
};

export function weekFor(events: ActivityEvent[], library: Activity[], childId: string, today: string): Week {
  const byId = new Map(library.map((a) => [a.id, a]));
  const from = addDays(today, -6);
  const done = events
    .filter((e) => e.childId === childId && !e.deleted && e.type === "done" && e.date >= from && e.date <= today)
    .map((event) => ({ event, activity: byId.get(event.activityId) }))
    .filter((x): x is { event: ActivityEvent; activity: Activity } => Boolean(x.activity))
    .sort((a, b) => b.event.at.localeCompare(a.event.at));
  const marks = Object.fromEntries(PILLARS.map((p) => [p, 0])) as Record<PillarId, number>;
  for (const { activity } of done) {
    marks[activity.pillar] += 1;
    for (const p of activity.also ?? []) marks[p] += 0.5;
  }
  const practiced = PILLARS.filter((p) => marks[p] >= 1);
  const min = Math.min(...PILLARS.map((p) => marks[p]));
  const fewer = done.length ? PILLARS.filter((p) => marks[p] === min).slice(0, 3) : [];
  return {
    from,
    to: today,
    done,
    minutes: done.reduce((n, d) => n + d.activity.minutes, 0),
    marks,
    practiced,
    fewer,
    daysTogether: new Set(done.map((d) => d.event.date)).size,
  };
}

/** Next week's suggested focus: the pillar with the fewest recent chances, with two activities to try. */
export function nextFocus(input: EngineInput, week: Week): { pillar: PillarId; activities: Activity[] } | undefined {
  const order = [...PILLARS].sort((a, b) => week.marks[a] - week.marks[b]);
  for (const p of order) {
    const activities = bestForPillar(input, p, 2);
    if (activities.length) return { pillar: p, activities };
  }
  return undefined;
}

/** Recent weeks for the little history strip: count of days with at least one activity. */
export function recentDays(events: ActivityEvent[], childId: string, today: string, days = 28): { date: string; n: number }[] {
  const out: { date: string; n: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = addDays(today, -i);
    out.push({ date, n: events.filter((e) => e.childId === childId && !e.deleted && e.type === "done" && e.date === date).length });
  }
  return out;
}

/** One tip per day, suited to the youngest child, the same all day. */
export function tipFor(today: string, dobs: string[]): Tip {
  const months = dobs.length ? Math.min(...dobs.map((d) => ageOn(d, today).totalMonths)) : 36;
  const fit = TIPS.filter((t) => months >= t.minAge && months <= t.maxAge);
  const list = fit.length ? fit : TIPS;
  return list[Math.floor(hash01(`tip|${today}`) * list.length)];
}

export function isRecent(date: string, today: string, days: number): boolean {
  const d = daysBetween(date, today);
  return d >= 0 && d < days;
}
