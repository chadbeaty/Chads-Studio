import { describe, expect, it } from "vitest";
import { ACTIVITIES } from "@/content/activities";
import { PILLARS } from "@/content/types";
import { ageOn, addDays } from "@/lib/age";
import { eligible, planDay, pillarExposure, swapFor, type EngineInput } from "@/lib/engine";
import type { ActivityEvent } from "@/lib/model";
import { weekFor, nextFocus } from "@/lib/progress";

const TODAY = "2026-12-14";
const kid = (dob: string, interests: string[] = []) => ({ id: "kid-1", dob, interests });
const input = (over: Partial<EngineInput> = {}): EngineInput => ({
  child: kid("2023-06-01"),
  today: TODAY,
  events: [],
  prefs: { minutes: 15, missing: [] },
  library: ACTIVITIES,
  ...over,
});
let n = 0;
const ev = (activityId: string, date: string, type: ActivityEvent["type"] = "done"): ActivityEvent => ({
  id: `e${n++}`,
  childId: "kid-1",
  activityId,
  type,
  date,
  at: `${date}T10:00:00Z`,
  deleted: false,
});

describe("engine", () => {
  it("only recommends activities for the child's exact age", () => {
    for (const dob of ["2024-12-14", "2023-12-15", "2022-06-10", "2021-01-20"]) {
      const m = ageOn(dob, TODAY).totalMonths;
      const plan = planDay(input({ child: kid(dob) }));
      expect(plan.length, dob).toBeGreaterThan(0);
      for (const p of plan) {
        const a = ACTIVITIES.find((x) => x.id === p.id)!;
        expect(m, `${a.id} for ${m}m`).toBeGreaterThanOrEqual(a.ages[0]);
        expect(m).toBeLessThanOrEqual(a.ages[1]);
      }
    }
  });

  it("gives 1–3 activities within the time budget, across different pillars", () => {
    for (const minutes of [10, 15, 20, 30] as const) {
      const plan = planDay(input({ prefs: { minutes, missing: [] } }));
      const acts = plan.map((p) => ACTIVITIES.find((a) => a.id === p.id)!);
      expect(plan.length).toBeGreaterThanOrEqual(1);
      expect(plan.length).toBeLessThanOrEqual(3);
      expect(acts.reduce((t, a) => t + a.minutes, 0)).toBeLessThanOrEqual(minutes + 5);
      expect(new Set(acts.map((a) => a.pillar)).size).toBe(acts.length);
    }
  });

  it("is deterministic for the same day and changes across days", () => {
    expect(planDay(input())).toEqual(planDay(input()));
    const week = new Set(Array.from({ length: 7 }, (_, i) => planDay(input({ today: addDays(TODAY, i) })).map((p) => p.id).join()));
    expect(week.size).toBeGreaterThan(3);
  });

  it("favours pillars with fewer recent opportunities", () => {
    const lang = ACTIVITIES.filter((a) => a.pillar === "language" && a.ages[0] <= 42 && a.ages[1] >= 42);
    const events = lang.flatMap((a, i) => [ev(a.id, addDays(TODAY, -1 - (i % 6)))]);
    const exp = pillarExposure(events, ACTIVITIES, "kid-1", TODAY);
    expect(exp.language).toBeGreaterThan(exp.social);
    let langPicks = 0;
    for (let i = 0; i < 14; i++) {
      const plan = planDay(input({ events, today: TODAY, child: { ...kid("2023-06-01"), id: "kid-1" }, exclude: [] , prefs: { minutes: 20, missing: [] } }));
      langPicks += plan.filter((p) => ACTIVITIES.find((a) => a.id === p.id)!.pillar === "language").length;
    }
    expect(langPicks).toBe(0);
  });

  it("doesn't repeat something done in the last two days", () => {
    const first = planDay(input())[0].id;
    const plan = planDay(input({ events: [ev(first, addDays(TODAY, -1))] }));
    expect(plan.map((p) => p.id)).not.toContain(first);
  });

  it("leaves out hidden, unavailable and missing-material activities", () => {
    const plan = planDay(input());
    const events = [ev(plan[0].id, TODAY, "hidden"), ...(plan[1] ? [ev(plan[1].id, TODAY, "unavailable")] : [])];
    const pool = eligible(input({ events, prefs: { minutes: 30, missing: ["books", "music"] } }));
    expect(pool.map((a) => a.id)).not.toContain(plan[0].id);
    if (plan[1]) expect(pool.map((a) => a.id)).not.toContain(plan[1].id);
    expect(pool.some((a) => a.needs.includes("books") || a.needs.includes("music"))).toBe(false);
    // Unavailable comes back after 60 days; hidden never does.
    const later = eligible(input({ events, today: addDays(TODAY, 61) }));
    if (plan[1]) expect(later.map((a) => a.id)).toContain(plan[1].id);
    expect(later.map((a) => a.id)).not.toContain(plan[0].id);
  });

  it("respects interests", () => {
    let hits = 0;
    for (let i = 0; i < 10; i++) {
      const plan = planDay(input({ child: kid("2022-06-01", ["music"]), today: addDays(TODAY, i) }));
      hits += plan.filter((p) => ACTIVITIES.find((a) => a.id === p.id)!.interests.includes("music")).length;
    }
    expect(hits).toBeGreaterThan(3);
  });

  it("swaps for something new, never a repeat of today's options", () => {
    const plan = planDay(input()).map((p) => p.id);
    const swap = swapFor(input(), plan, plan[0]);
    expect(swap).toBeDefined();
    expect(plan).not.toContain(swap!.id);
  });

  it("free plan limit gives one activity", () => {
    expect(planDay(input({ max: 1 }))).toHaveLength(1);
  });

  it("every pillar is reachable at every launch age", () => {
    for (const dob of ["2024-12-01", "2023-12-01", "2022-12-01", "2021-12-20"]) {
      const pool = eligible(input({ child: kid(dob), prefs: { minutes: 30, missing: [] } }));
      for (const p of PILLARS) expect(pool.some((a) => a.pillar === p), `${p} ${dob}`).toBe(true);
    }
  });
});

describe("progress", () => {
  it("counts opportunities by pillar and finds the quiet ones", () => {
    const a = ACTIVITIES.find((x) => x.id === "lang-peer-reading")!;
    const events = [ev(a.id, TODAY), ev("phys-catch", addDays(TODAY, -2)), ev("phys-catch", addDays(TODAY, -9))];
    const w = weekFor(events, ACTIVITIES, "kid-1", TODAY);
    expect(w.done).toHaveLength(2);
    expect(w.marks.language).toBe(1);
    expect(w.marks.physical).toBe(1);
    expect(w.fewer).not.toContain("language");
    expect(w.daysTogether).toBe(2);
    const focus = nextFocus(input({ events }), w);
    expect(focus).toBeDefined();
    expect(focus!.activities.length).toBeGreaterThan(0);
    expect(w.marks[focus!.pillar]).toBe(Math.min(...Object.values(w.marks)));
  });
});

describe("plan shape", () => {
  it("with 15 minutes, usually offers two short, different activities rather than one long one", () => {
    let multi = 0;
    let total = 0;
    for (const dob of ["2024-06-01", "2023-09-15", "2022-12-01", "2022-03-10", "2021-08-20"]) {
      for (let d = 0; d < 20; d++) {
        const plan = planDay(input({ child: kid(dob), today: addDays(TODAY, d), prefs: { minutes: 15, missing: [] } }));
        total++;
        if (plan.length >= 2) multi++;
      }
    }
    expect(multi / total).toBeGreaterThan(0.6);
  });
});
