import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS, levelFor, streak, xpFor } from "@/lib/progress";
import { dailyFor } from "@/lib/daily";
import type { RunRecord } from "@/lib/types";

const run = (o: Partial<RunRecord>): RunRecord => ({ id: Math.random().toString(36), scenario: "iran-endgame", mode: "whatif", seed: 1, ending: "cold", tone: "stalemate", splash: "", score: 300, at: "2026-12-10T10:00:00Z", tags: [], ...o });

describe("progression", () => {
  it("awards XP and levels from real runs only", () => {
    expect(xpFor([])).toBe(0);
    const runs = [run({}), run({ ending: "accord", tone: "triumph", day: "2026-12-10" })];
    const xp = xpFor(runs);
    expect(xp).toBeGreaterThan(300);
    expect(levelFor(0).name).toBe("Rookie");
    expect(levelFor(1300).name).toBe("Power Broker");
    expect(levelFor(99999).next).toBeNull();
    const earned = ACHIEVEMENTS.filter((a) => a.earned(runs)).map((a) => a.id);
    expect(earned).toEqual(expect.arrayContaining(["sworn-in", "peacekeeper", "negotiator", "daily"]));
    expect(earned).not.toContain("truth-hurts");
  });

  it("streaks forgive one missed day", () => {
    const runs = ["2026-12-10", "2026-12-11", "2026-12-13", "2026-12-14"].map((d) => run({ at: `${d}T09:00:00Z` }));
    expect(streak(runs, "2026-12-14")).toBe(4);
    expect(streak(runs, "2026-12-16")).toBe(4);
    expect(streak(runs, "2026-12-18")).toBe(0);
  });

  it("the Daily Crisis is the same for everyone on a day and rotates", () => {
    const a = dailyFor("2026-12-16");
    expect(dailyFor("2026-12-16")).toEqual(a);
    expect(dailyFor("2026-12-17").scenario).not.toBe(a.scenario);
    expect(dailyFor("2026-12-16", { scenario: "leader-swap", character: "kim" })).toMatchObject({ scenario: "leader-swap", character: "kim" });
  });
});
