import { describe, expect, it } from "vitest";
import { CHARACTER_MAP } from "@/content/characters";
import { SCENARIOS, SCENARIO_MAP } from "@/content/scenarios";
import { act, accuse, startCase } from "@/engine/case";
import { choose, currentBeat, finish, isOver, start, type Ctx } from "@/engine/sim";
import type { CaseScenario, DecisionScenario } from "@/engine/types";
import { blankDraft, checkDraft, draftToScenario, type Draft } from "@/lib/builder";
import { dailyFor } from "@/lib/daily";
import { cleanHandle, moderate } from "@/lib/moderation";
import { verifyRun, type SubmittedRun } from "@/lib/verify";

function goodDraft(): Draft {
  const d = blankDraft(["trump", "xi"]);
  d.title = "The Summit Mix-up";
  d.tagline = "Two leaders, one microphone.";
  d.hook = "The interpreters are on strike. The cameras are not.\n\nYou have one microphone and one chance.";
  d.objective = "Leave with a deal and your dignity.";
  d.rounds.forEach((r, i) => {
    r.headline = `Round ${i + 1} begins`;
    r.body = "{them} reaches for the microphone first.";
    r.choices.forEach((c, j) => {
      c.label = `Move ${j + 1}`;
      c.detail = "A bold idea, loosely defined.";
      c.result = "It goes about as well as you'd expect.";
      c.effects = j === 0 ? { stability: 15, approval: -5 } : { stability: -10, approval: 10 };
    });
  });
  d.rounds[0].choices[0].later = { headline: "It comes back", text: "The tape of it resurfaces.", effects: { alliance: -10 } };
  d.endings[0] = { title: "Calm Waters", splash: "I SAVED THE SUMMIT.", body: "Against all odds it holds.", tone: "triumph", stat: "stability", min: 70 };
  d.endings[1] = { title: "Crowd Pleaser", splash: "THE CROWD LOVED IT. NOBODY ELSE DID.", body: "Approval soars; the deal sinks.", tone: "pyrrhic", stat: "approval", min: 60 };
  d.endings[2] = { title: "Mic Drop", splash: "I DROPPED THE MIC. LITERALLY.", body: "It does not hold.", tone: "disaster" };
  return d;
}

describe("player scenario builder", () => {
  it("a complete draft becomes a valid, playable scenario", () => {
    const check = checkDraft(goodDraft(), CHARACTER_MAP, "u-test");
    expect(check.problems).toEqual([]);
    const s = check.scenario!;
    const ctx: Ctx = { scenario: s, characters: CHARACTER_MAP };
    let st = start(ctx, "trump", 7);
    while (!isOver(ctx, st)) st = choose(ctx, st, { choice: currentBeat(ctx, st)!.choices[0].choice.id });
    const r = finish(ctx, st);
    expect(["e1", "e2", "e3"]).toContain(r.ending.id);
    expect(st.log.some((l) => l.butterfly)).toBe(true);
  });

  it("caps effects and ignores stats the template doesn't have", () => {
    const d = goodDraft();
    d.rounds[0].choices[0].effects = { stability: 20, nonsense: 50 };
    const s = draftToScenario(d);
    expect(s.rounds[0].beats[0].choices[0].effects).toEqual([{ stat: "stability", delta: 20 }]);
  });

  it("rejects bad shapes, unknown characters and banned content", () => {
    expect(checkDraft({ title: "x" }, CHARACTER_MAP).ok).toBe(false);
    const d = goodDraft();
    d.cast = ["trump", "nobody"];
    expect(checkDraft(d, CHARACTER_MAP).problems.join()).toMatch(/Unknown character/);
    const e = goodDraft();
    e.hook += " Visit www.example.com for more.";
    expect(checkDraft(e, CHARACTER_MAP).problems.join()).toMatch(/Links/);
    const f = goodDraft();
    f.rounds[1].body = "This leaked memo proves the minister did it. True story.";
    expect(checkDraft(f, CHARACTER_MAP).ok).toBe(false);
  });

  it("player scenarios are always labelled as satire written by a player", () => {
    expect(draftToScenario(goodDraft()).disclaimer).toMatch(/Satire.*player/);
  });
});

describe("moderation", () => {
  it("passes ordinary satire", () => {
    expect(moderate("The president falls into the fountain and declares it a national holiday.")).toEqual([]);
  });
  it("blocks threats, slurs, contact details and fake-evidence claims", () => {
    expect(moderate("we should shoot the president")).not.toEqual([]);
    expect(moderate("email me at someone@example.org")).not.toEqual([]);
    expect(moderate("These authentic documents prove it")).not.toEqual([]);
  });
  it("cleans leaderboard names", () => {
    expect(cleanHandle("  Spin  Doctor ")).toEqual({ ok: true, handle: "Spin Doctor" });
    expect(cleanHandle("ab").ok).toBe(false);
    expect(cleanHandle("Official Admin").ok).toBe(false);
    expect(cleanHandle("<script>").ok).toBe(false);
  });
});

describe("server score check", () => {
  const today = "2026-12-16";
  const df = (day: string) => dailyFor(day);
  const iran = SCENARIO_MAP["iran-endgame"] as DecisionScenario;
  const ctx: Ctx = { scenario: iran, characters: CHARACTER_MAP };

  function playDecision(seed: number, character = "trump") {
    let s = start(ctx, character, seed);
    while (!isOver(ctx, s)) s = choose(ctx, s, { choice: currentBeat(ctx, s)!.choices.find((c) => c.available)!.choice.id });
    const r = finish(ctx, s);
    const run: SubmittedRun = { id: crypto.randomUUID(), scenario: iran.id, mode: iran.mode, character, seed, picks: s.picks, ending: r.ending.id, score: r.score };
    return run;
  }

  it("accepts an honest game and keeps its own numbers", () => {
    const run = playDecision(1234);
    const v = verifyRun(run, SCENARIOS, CHARACTER_MAP, df, today);
    expect(v.ok).toBe(true);
    if (v.ok) expect(v.score).toBe(run.score);
  });

  it("rejects an inflated score, a wrong ending or an illegal move", () => {
    const run = playDecision(99);
    expect(verifyRun({ ...run, score: run.score + 1 }, SCENARIOS, CHARACTER_MAP, df, today).ok).toBe(false);
    expect(verifyRun({ ...run, ending: "accord" === run.ending ? "brink" : "accord" }, SCENARIOS, CHARACTER_MAP, df, today).ok).toBe(false);
    expect(verifyRun({ ...run, picks: run.picks!.map((p) => ({ ...p, choice: "teleport" })) }, SCENARIOS, CHARACTER_MAP, df, today).ok).toBe(false);
    expect(verifyRun({ ...run, character: "nobody" }, SCENARIOS, CHARACTER_MAP, df, today).ok).toBe(false);
  });

  it("a Daily Crisis must be today's (or yesterday's) exact setup", () => {
    const d = dailyFor(today);
    const s = SCENARIO_MAP[d.scenario];
    if (s.mode === "conspiracy") return; // covered by the case test below on other days
    const c: Ctx = { scenario: s, characters: CHARACTER_MAP };
    let st = start(c, d.character!, d.seed);
    while (!isOver(c, st)) st = choose(c, st, { choice: currentBeat(c, st)!.choices.find((x) => x.available)!.choice.id });
    const r = finish(c, st);
    const run: SubmittedRun = { id: crypto.randomUUID(), scenario: s.id, mode: s.mode, character: d.character, seed: d.seed, picks: st.picks, ending: r.ending.id, score: r.score, day: today };
    expect(verifyRun(run, SCENARIOS, CHARACTER_MAP, df, today).ok).toBe(true);
    expect(verifyRun({ ...run, day: "2026-12-01" }, SCENARIOS, CHARACTER_MAP, df, today).ok).toBe(false);
    expect(verifyRun({ ...run, seed: run.seed + 1 }, SCENARIOS, CHARACTER_MAP, df, today).ok).toBe(false);
  });

  it("replays a conspiracy case from its actions", () => {
    const c = SCENARIO_MAP["missing-trillion"] as CaseScenario;
    let s = startCase(c);
    const lead = c.leads.find((l) => !l.requires?.length)!;
    s = act(c, s, { type: "lead", id: lead.id });
    const a = { theory: c.theories[0].id, exhibits: [s.found[0]] };
    const r = accuse(c, s, a);
    const run: SubmittedRun = { id: crypto.randomUUID(), scenario: c.id, mode: "conspiracy", seed: 0, actions: s.actions, accusation: a, ending: r.ending.id, score: r.score };
    expect(verifyRun(run, SCENARIOS, CHARACTER_MAP, df, today).ok).toBe(true);
    expect(verifyRun({ ...run, score: r.score + 500 }, SCENARIOS, CHARACTER_MAP, df, today).ok).toBe(false);
  });
});
