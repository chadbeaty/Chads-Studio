import { describe, expect, it } from "vitest";
import { SCENARIO_MAP, SCENARIOS } from "@/content/scenarios";
import { CHARACTER_MAP } from "@/content/characters";
import { actorsIn, chanceOf, choose, currentBeat, finish, FREEZE, isOver, preview, replay, start, useIntel, type Ctx, type SimState } from "@/engine/sim";
import type { DecisionScenario } from "@/engine/types";
import { verifyRun, type SubmittedRun } from "@/lib/verify";
import { dailyFor } from "@/lib/daily";

// The world layer: rivals with their own stance, risky moves with real odds, intel, the Chaos clock and fires.
// All of it must stay deterministic so the server can replay a run and get the same score.

const ctxOf = (id: string): Ctx => ({ scenario: SCENARIO_MAP[id] as DecisionScenario, characters: CHARACTER_MAP });
const firstAvailable = (ctx: Ctx, s: SimState) => currentBeat(ctx, s)!.choices.find((c) => c.available)!.choice.id;

describe("world layer", () => {
  it("every decision scenario has a living map: a theatre, rivals and reactions", () => {
    for (const s of SCENARIOS.filter((x): x is DecisionScenario => x.mode !== "conspiracy")) {
      expect(s.theater, s.id).toBeDefined();
      expect(s.actors?.length ?? 0, s.id).toBeGreaterThanOrEqual(4);
      expect(s.reactions?.length ?? 0, s.id).toBeGreaterThanOrEqual(4);
      // every move says what kind of move it is
      for (const r of s.rounds) for (const b of r.beats) for (const c of b.choices) expect(c.verb, `${s.id} ${c.id}`).toBeDefined();
    }
  });

  it("you never negotiate with yourself: your own country leaves the board", () => {
    const ai = ctxOf("ai-arms-race");
    expect(actorsIn(ai, start(ai, "trump", 1)).map((a) => a.id)).not.toContain("usa");
    expect(actorsIn(ai, start(ai, "xi", 1)).map((a) => a.id)).not.toContain("china");
    const swap = ctxOf("leader-swap");
    const eu = actorsIn(swap, start(swap, "macron", 1)).find((a) => a.id === "europe")!;
    expect(eu.countries).not.toContain("france");
    expect(eu.countries).toContain("germany");
  });

  it("rival stances move with the numbers they care about", () => {
    const ctx = ctxOf("iran-endgame");
    const s0 = start(ctx, "trump", 7);
    const s1 = choose(ctx, s0, { choice: "secret" });
    expect(s1.actors.iran).toBeGreaterThan(s0.actors.iran);
  });

  it("risky moves roll real, seeded odds: some come off, some backfire, the same way every time", () => {
    const ctx = ctxOf("leader-swap");
    const outcomes = new Set<boolean>();
    for (let seed = 1; seed <= 40; seed++) {
      const s = start(ctx, "trump", seed);
      const chance = chanceOf(ctx, s, currentBeat(ctx, s)!.choices.find((c) => c.choice.id === "presser")!.choice);
      expect(chance).toBeGreaterThan(0.1);
      expect(chance).toBeLessThan(0.9);
      const a = choose(ctx, s, { choice: "presser" });
      const b = choose(ctx, s, { choice: "presser" });
      expect(a.log).toEqual(b.log);
      const move = a.log.find((e) => e.kind === "choice")!;
      expect(move.roll).toBeDefined();
      outcomes.add(move.roll!.won);
      if (!move.roll!.won) expect(move.text).toMatch(/wrong name/);
    }
    expect(outcomes).toEqual(new Set([true, false]));
  });

  it("intel is limited and shows exactly what a move will do", () => {
    const ctx = ctxOf("iran-endgame");
    const s0 = start(ctx, "trump", 3);
    const tokens = s0.intel;
    expect(tokens).toBeGreaterThanOrEqual(2);
    const s1 = useIntel(ctx, s0);
    expect(s1.intel).toBe(tokens - 1);
    expect(() => useIntel(ctx, s1)).toThrow(); // once per decision
    const p = preview(ctx, s1, "secret");
    const s2 = choose(ctx, s1, { choice: "secret", intel: true });
    const actual = s2.log.find((e) => e.kind === "choice")!.applied;
    expect(actual).toEqual(p.applied);
  });

  it("the Chaos clock: freezing is a move, with its own cost, and replays the same", () => {
    const ctx = ctxOf("leader-swap");
    const s0 = start(ctx, "trump", 5);
    const s1 = choose(ctx, s0, { choice: FREEZE });
    expect(s1.picks[0].choice).toBe(FREEZE);
    expect(s1.log.some((e) => e.kind === "freeze")).toBe(true);
    expect(s1.stats.host).toBeLessThan(s0.stats.host);
    let s = s1;
    while (!isOver(ctx, s)) s = choose(ctx, s, { choice: FREEZE });
    const again = replay(ctx, "trump", 5, s.picks);
    expect(again.result.score).toBe(finish(ctx, s).score);
    // What If? has no clock, so freezing isn't allowed there.
    const iran = ctxOf("iran-endgame");
    expect(() => choose(iran, start(iran, "trump", 1), { choice: FREEZE })).toThrow();
  });

  it("fires keep burning every turn until a move puts them out", () => {
    const ctx = ctxOf("leader-swap");
    const s0 = start(ctx, "trump", 9);
    expect(s0.fires).toContain("intern");
    const burning = choose(ctx, s0, { choice: "redecorate" });
    expect(burning.fires).toContain("intern");
    expect(burning.log.some((e) => e.kind === "fire" && e.id === "intern")).toBe(true);
    const out = choose(ctx, s0, { choice: "binder" });
    expect(out.fires).not.toContain("intern");
    expect(out.doused).toContain("intern");
    expect(out.log.some((e) => e.kind === "fire" && e.id === "intern")).toBe(false);
  });

  it("rivals act on their own, but each reaction happens at most once", () => {
    let reacted = 0;
    for (const id of ["iran-endgame", "ai-arms-race", "billionaire-power", "leader-swap", "last-billionaire"]) {
      const ctx = ctxOf(id);
      for (let seed = 1; seed <= 25; seed++) {
        let s = start(ctx, ctx.scenario.cast[seed % ctx.scenario.cast.length], seed);
        let i = seed;
        while (!isOver(ctx, s)) {
          const opts = currentBeat(ctx, s)!.choices.filter((c) => c.available);
          s = choose(ctx, s, { choice: opts[i++ % opts.length].choice.id });
        }
        const ids = s.log.filter((e) => e.kind === "reaction").map((e) => e.id);
        expect(new Set(ids).size).toBe(ids.length);
        reacted += ids.length;
      }
    }
    expect(reacted).toBeGreaterThan(20);
  });

  it("the server accepts an honest run with intel and freezes, and rejects intel that wasn't there", () => {
    const ctx = ctxOf("leader-swap");
    let s = start(ctx, "macron", 11);
    s = choose(ctx, s, { choice: firstAvailable(ctx, s), intel: true });
    s = choose(ctx, s, { choice: FREEZE });
    while (!isOver(ctx, s)) s = choose(ctx, s, { choice: firstAvailable(ctx, s) });
    const r = finish(ctx, s);
    const run: SubmittedRun = { id: crypto.randomUUID(), scenario: "leader-swap", mode: "chaos", character: "macron", seed: 11, picks: s.picks, ending: r.ending.id, score: r.score };
    const today = "2026-12-16";
    expect(verifyRun(run, SCENARIOS, CHARACTER_MAP, dailyFor, today).ok).toBe(true);
    const greedy = { ...run, picks: run.picks!.map((p) => ({ ...p, intel: true })) };
    expect(verifyRun(greedy, SCENARIOS, CHARACTER_MAP, dailyFor, today).ok).toBe(false);
  });
});
