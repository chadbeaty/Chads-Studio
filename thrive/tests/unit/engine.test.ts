import { describe, expect, it } from "vitest";
import { ACTIVITIES } from "@/content/activities";
import { PILLARS } from "@/content/types";
import { ageOn, addDays } from "@/lib/age";
import { eligible, pillarExposure, rank, suggest, swapFor, type EngineInput } from "@/lib/engine";
import type { ActivityEvent } from "@/lib/model";
import { recentTogether } from "@/lib/progress";
import { CATEGORIES, browse } from "@/content/explore";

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
      const plan = suggest(input({ child: kid(dob) }));
      expect(plan.length, dob).toBeGreaterThan(0);
      for (const p of plan) {
        const a = ACTIVITIES.find((x) => x.id === p.id)!;
        expect(m, `${a.id} for ${m}m`).toBeGreaterThanOrEqual(a.ages[0]);
        expect(m).toBeLessThanOrEqual(a.ages[1]);
      }
    }
  });

  it("offers today's idea plus backups, each within the usual time, from different areas", () => {
    for (const minutes of [10, 15, 20, 30] as const) {
      const plan = suggest(input({ prefs: { minutes, missing: [] } }));
      const acts = plan.map((p) => ACTIVITIES.find((a) => a.id === p.id)!);
      expect(plan.length).toBe(4);
      for (const a of acts) expect(a.minutes).toBeLessThanOrEqual(minutes);
      expect(new Set(acts.map((a) => a.pillar)).size).toBe(acts.length);
    }
  });

  it("is deterministic for the same day and changes across days", () => {
    expect(suggest(input())).toEqual(suggest(input()));
    const week = new Set(Array.from({ length: 7 }, (_, i) => suggest(input({ today: addDays(TODAY, i) })).map((p) => p.id).join()));
    expect(week.size).toBeGreaterThan(3);
  });

  it("favours pillars with fewer recent opportunities", () => {
    const lang = ACTIVITIES.filter((a) => a.pillar === "language" && a.ages[0] <= 42 && a.ages[1] >= 42);
    const events = lang.flatMap((a, i) => [ev(a.id, addDays(TODAY, -1 - (i % 6)))]);
    const exp = pillarExposure(events, ACTIVITIES, "kid-1", TODAY);
    expect(exp.language).toBeGreaterThan(exp.social);
    let langPicks = 0;
    for (let i = 0; i < 14; i++) {
      const plan = suggest(input({ events, today: TODAY, child: { ...kid("2023-06-01"), id: "kid-1" }, exclude: [] , prefs: { minutes: 20, missing: [] } }));
      langPicks += plan.filter((p) => ACTIVITIES.find((a) => a.id === p.id)!.pillar === "language").length;
    }
    expect(langPicks).toBe(0);
  });

  it("doesn't repeat something done in the last two days", () => {
    const first = suggest(input())[0].id;
    const plan = suggest(input({ events: [ev(first, addDays(TODAY, -1))] }));
    expect(plan.map((p) => p.id)).not.toContain(first);
  });

  it("leaves out hidden, unavailable and missing-material activities", () => {
    const plan = suggest(input());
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
      const plan = suggest(input({ child: kid("2022-06-01", ["music"]), today: addDays(TODAY, i) }));
      hits += plan.filter((p) => ACTIVITIES.find((a) => a.id === p.id)!.interests.includes("music")).length;
    }
    expect(hits).toBeGreaterThan(3);
  });

  it("swaps for something new, never a repeat of today's options", () => {
    const plan = suggest(input()).map((p) => p.id);
    const swap = swapFor(input(), plan, plan[0]);
    expect(swap).toBeDefined();
    expect(plan).not.toContain(swap!.id);
  });

  it("free plan limit gives one idea", () => {
    expect(suggest(input({ max: 1 }))).toHaveLength(1);
  });

  it("every pillar is reachable at every launch age", () => {
    for (const dob of ["2024-12-01", "2023-12-01", "2022-12-01", "2021-12-20"]) {
      const pool = eligible(input({ child: kid(dob), prefs: { minutes: 30, missing: [] } }));
      for (const p of PILLARS) expect(pool.some((a) => a.pillar === p), `${p} ${dob}`).toBe(true);
    }
  });
});

describe("no admin", () => {
  it("a family back after three weeks away gets a full, fresh set of ideas, with nothing overdue", () => {
    const events = suggest(input()).map((p, i) => ev(p.id, addDays(TODAY, -25 - i)));
    const back = suggest(input({ events }));
    expect(back).toHaveLength(4);
    expect(new Set(back.map((p) => ACTIVITIES.find((a) => a.id === p.id)!.pillar)).size).toBe(4);
  });

  it("works the same with no history at all (marking things done is optional)", () => {
    expect(suggest(input({ events: [] }))).toHaveLength(4);
  });

  it("today's idea leans short on most days", () => {
    let short = 0;
    let total = 0;
    for (const dob of ["2024-06-01", "2023-09-15", "2022-12-01", "2022-03-10", "2021-08-20"]) {
      for (let d = 0; d < 20; d++) {
        const first = suggest(input({ child: kid(dob), today: addDays(TODAY, d) }))[0];
        total++;
        if (ACTIVITIES.find((a) => a.id === first.id)!.minutes <= 10) short++;
      }
    }
    expect(short / total).toBeGreaterThan(0.6);
  });

  it("learns from 'did they enjoy it?' without being asked to", () => {
    const id = suggest(input())[0].id;
    const disliked: ActivityEvent = { ...ev(id, addDays(TODAY, -20)), feedback: { enjoyed: false } };
    const liked: ActivityEvent = { ...ev(id, addDays(TODAY, -20)), feedback: { enjoyed: true } };
    const pos = (events: ActivityEvent[]) => rank(input({ events })).findIndex((a) => a.id === id);
    expect(pos([liked])).toBeLessThan(pos([disliked]));
  });

  it("keeps a light memory of what you've done, newest first", () => {
    const events = [ev("phys-catch", addDays(TODAY, -2)), ev("lang-peer-reading", TODAY), ev("phys-catch", addDays(TODAY, -40))];
    const r = recentTogether(events, ACTIVITIES, "kid-1", TODAY);
    expect(r.map((x) => x.activity.id)).toEqual(["lang-peer-reading", "phys-catch"]);
  });
});

describe("explore", () => {
  it("every category has ideas at every launch age, and every activity is in at least one", () => {
    for (const dob of ["2024-06-01", "2023-06-01", "2022-06-01", "2021-06-01"]) {
      const pool = rank(input({ child: kid(dob), prefs: { minutes: 30, missing: [] } }));
      for (const c of CATEGORIES) expect(browse(pool, c.id, []).length, `${c.id} ${dob}`).toBeGreaterThan(0);
    }
    for (const a of ACTIVITIES) expect(CATEGORIES.some((c) => c.test(a)), a.id).toBe(true);
  });

  it("filters combine sensibly", () => {
    const quick = browse(ACTIVITIES, null, ["5", "nothing"]);
    expect(quick.length).toBeGreaterThan(0);
    for (const a of quick) {
      expect(a.minutes).toBeLessThanOrEqual(5);
      expect(a.materials.length === 0 || a.needs.includes("none")).toBe(true);
    }
    const outside = browse(ACTIVITIES, "outdoor", ["outside"]);
    for (const a of outside) expect(a.setting).not.toBe("indoor");
  });

  it("ranks only what suits the child: their age, nothing hidden, nothing they're missing", () => {
    const pool = rank(input({ prefs: { minutes: 30, missing: ["books"] } }));
    const m = ageOn("2023-06-01", TODAY).totalMonths;
    for (const a of pool) {
      expect(m).toBeGreaterThanOrEqual(a.ages[0]);
      expect(a.needs).not.toContain("books");
    }
  });
});
