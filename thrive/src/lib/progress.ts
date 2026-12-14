import type { Activity } from "@/content/types";
import { TIPS, type Tip } from "@/content/tips";
import { addDays, ageOn, daysBetween } from "./age";
import { hash01 } from "./engine";
import type { ActivityEvent } from "./model";

/*
  Light memory of what you've done together, plus the daily tip. There are no weekly reports, streaks or scores:
  the engine reads history quietly to keep ideas varied, and the parent never has to keep anything up.
*/

/** What you've done together lately, newest first. A memory, not a report: nothing here is a score. */
export function recentTogether(events: ActivityEvent[], library: Activity[], childId: string, today: string, days = 30): { event: ActivityEvent; activity: Activity }[] {
  const byId = new Map(library.map((a) => [a.id, a]));
  const from = addDays(today, -(days - 1));
  return events
    .filter((e) => e.childId === childId && !e.deleted && e.type === "done" && e.date >= from && e.date <= today)
    .map((event) => ({ event, activity: byId.get(event.activityId) }))
    .filter((x): x is { event: ActivityEvent; activity: Activity } => Boolean(x.activity))
    .sort((a, b) => b.event.at.localeCompare(a.event.at));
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
