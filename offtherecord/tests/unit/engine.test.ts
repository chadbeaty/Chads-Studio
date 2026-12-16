import { describe, expect, it } from "vitest";
import { SCENARIOS } from "@/content/scenarios";
import { CHARACTER_MAP, CHARACTERS } from "@/content/characters";
import { choose, currentBeat, EngineError, finish, replay, start, useForesight, type Ctx } from "@/engine/sim";
import { accuse, act, CaseError, replayCase, startCase, truthMeter } from "@/engine/case";
import { validateScenario } from "@/engine/validate";
import type { CaseScenario, DecisionScenario } from "@/engine/types";
import { walk } from "./explore";
import { play, revealActions, subsets } from "./cases";

const decisions = SCENARIOS.filter((s): s is DecisionScenario => s.mode !== "conspiracy");
const cases = SCENARIOS.filter((s): s is CaseScenario => s.mode === "conspiracy");

describe("content", () => {
  it("has 3 What If, 3 Conspiracy and 2 Chaos scenarios and 10 characters", () => {
    expect(SCENARIOS.filter((s) => s.mode === "whatif")).toHaveLength(3);
    expect(cases).toHaveLength(3);
    expect(SCENARIOS.filter((s) => s.mode === "chaos")).toHaveLength(2);
    expect(CHARACTERS).toHaveLength(10);
  });

  it.each(SCENARIOS.map((s) => [s.id, s] as const))("%s passes the validator", (_id, s) => {
    expect(validateScenario(s, CHARACTER_MAP)).toEqual([]);
  });

  it("every scenario is labelled as satire or fiction", () => {
    for (const s of SCENARIOS) expect(s.disclaimer).toMatch(/Satire|Fiction/);
  });

  it("conspiracy cases use only invented people, never the real-figure roster", () => {
    for (const c of cases) for (const p of c.people) expect(CHARACTERS.map((x) => x.name)).not.toContain(p.name);
  });

  it("character traits differ meaningfully", () => {
    const sigs = new Set(CHARACTERS.map((c) => JSON.stringify(c.traits)));
    expect(sigs.size).toBe(CHARACTERS.length);
    expect(new Set(CHARACTERS.map((c) => c.ability.kind)).size).toBe(CHARACTERS.length);
  });
});

describe("decision engine", () => {
  const ctx: Ctx = { scenario: decisions[0], characters: CHARACTER_MAP };

  it("is deterministic: same seed and picks, same everything", () => {
    for (const s of decisions) {
      const c = { scenario: s, characters: CHARACTER_MAP };
      const paths = walk(s, CHARACTER_MAP, [42]).slice(0, 50);
      for (const p of paths) {
        const again = replay(c, p.character, 42, p.state.picks);
        expect(again.result.ending.id).toBe(p.ending);
        expect(again.result.score).toBe(p.score);
        expect(again.state.stats).toEqual(p.state.stats);
      }
    }
  });

  it.each(decisions.map((s) => [s.id, s] as const))("%s: every ending is reachable and scores stay sane", (_id, s) => {
    const runs = [
      ...walk(s, CHARACTER_MAP, [1, 2]),
      ...walk(s, CHARACTER_MAP, [3, 4, 5, 6], (st, r) => ({ offRecord: r === st.seed % 3, ability: r === 1 })),
    ];
    const reached = new Set(runs.map((r) => r.ending));
    for (const e of s.endings) expect(reached, `ending ${e.id}`).toContain(e.id);
    for (const r of runs) {
      expect(r.score).toBeGreaterThanOrEqual(0);
      expect(r.score).toBeLessThan(3000);
      for (const v of Object.values(r.state.stats)) expect(v).toBeGreaterThanOrEqual(0);
      for (const v of Object.values(r.state.stats)) expect(v).toBeLessThanOrEqual(100);
    }
    // No ending dominates: the most common is under 65% of all paths.
    const counts = [...reached].map((e) => runs.filter((r) => r.ending === e).length);
    expect(Math.max(...counts) / runs.length).toBeLessThan(0.65);
  });

  it("characters change the game: exclusive options and different outcomes", () => {
    const iran = decisions.find((s) => s.id === "iran-endgame")!;
    const c = { scenario: iran, characters: CHARACTER_MAP };
    const macron = currentBeat(c, start(c, "macron", 1))!;
    const xi = currentBeat(c, start(c, "xi", 1))!;
    expect(macron.choices.find((x) => x.choice.id === "convene")!.available).toBe(true);
    expect(xi.choices.find((x) => x.choice.id === "convene")!.available).toBe(false);
    // Same picks, different characters → different final stats (traits scale effects).
    const picks = ["secret", "call", "address", "timeline", "sign"].map((choice) => ({ choice }));
    const a = replay(c, "macron", 5, picks).state.stats;
    const b = replay(c, "putin", 5, picks).state.stats;
    expect(a).not.toEqual(b);
  });

  it("delayed consequences fire later (the butterfly effect)", () => {
    const iran = decisions.find((s) => s.id === "iran-endgame")!;
    const c = { scenario: iran, characters: CHARACTER_MAP };
    let s = start(c, "trump", 7);
    s = choose(c, s, { choice: "sanctions" });
    s = choose(c, s, { choice: "escort" });
    s = choose(c, s, { choice: "address" });
    const bloc = s.log.find((l) => l.id === "bloc");
    expect(bloc?.butterfly).toBe(true);
    expect(bloc?.origin).toBe("opening.sanctions");
    expect(currentBeat(c, s)!.beat.id).toBe("bloc");
  });

  it("off the record hides public effects, and they can leak later", () => {
    const iran = decisions.find((s) => s.id === "iran-endgame")!;
    const c = { scenario: iran, characters: CHARACTER_MAP };
    let leaks = 0;
    let buried = 0;
    for (let seed = 0; seed < 40; seed++) {
      let s = start(c, "trump", seed);
      s = choose(c, s, { choice: "secret", offRecord: true });
      const move = s.log.find((l) => l.kind === "choice")!;
      expect(move.applied.some((a) => a.stat === "approval")).toBe(false); // the -5 approval was held back
      expect(move.hidden).toEqual([{ stat: "approval", delta: -5 }]);
      s = choose(c, s, { choice: "escort" });
      if (s.log.some((l) => l.kind === "leak")) leaks++;
      if (s.log.some((l) => l.kind === "buried")) buried++;
      expect(() => choose(c, s, { choice: "address", offRecord: true })).toThrow(EngineError); // once per game
    }
    expect(leaks).toBeGreaterThan(0);
    expect(buried).toBeGreaterThan(0);
    // Putin's ability: it never leaks.
    for (let seed = 0; seed < 20; seed++) {
      let s = start(c, "putin", seed);
      s = choose(c, s, { choice: "secret", offRecord: true });
      s = choose(c, s, { choice: "escort" });
      expect(s.leaked).toBe(false);
    }
  });

  it("abilities work once and do what they say", () => {
    const iran = decisions.find((s) => s.id === "iran-endgame")!;
    const c = { scenario: iran, characters: CHARACTER_MAP };
    const plain = choose(c, start(c, "trump", 1), { choice: "ultimatum" });
    const amped = choose(c, start(c, "trump", 1), { choice: "ultimatum", ability: true });
    expect(amped.stats.approval - 50).toBe(2 * (plain.stats.approval - 50));
    expect(() => choose(c, amped, { choice: "call", ability: true })).toThrow(EngineError);
    const shielded = choose(c, start(c, "netanyahu", 1), { choice: "ultimatum", ability: true });
    expect(shielded.stats.deal).toBe(15);
    const xi = useForesight(c, start(c, "xi", 1));
    expect(currentBeat(c, xi)!.choices.find((x) => x.choice.id === "sanctions")!.foresight![0]).toMatch(/rival bloc/i);
  });

  it("rejects locked options and illegal moves (no client-side cheating)", () => {
    const iran = decisions.find((s) => s.id === "iran-endgame")!;
    const c = { scenario: iran, characters: CHARACTER_MAP };
    expect(() => choose(c, start(c, "xi", 1), { choice: "convene" })).toThrow(EngineError);
    expect(() => choose(c, start(c, "xi", 1), { choice: "made-up" })).toThrow(EngineError);
    expect(() => start(c, "kim", 1)).toThrow(EngineError);
    expect(() => replay(c, "trump", 1, [{ choice: "secret" }])).toThrow(EngineError);
  });

  it("results explain the game: best and worst decisions, surprise, teaser", () => {
    const paths = walk(decisions[1], CHARACTER_MAP, [9]);
    const r = finish({ scenario: decisions[1], characters: CHARACTER_MAP }, paths[0].state);
    expect(r.breakdown.length).toBeGreaterThan(1);
    expect(r.teaser).not.toBeNull();
    expect(paths.some((p) => finish({ scenario: decisions[1], characters: CHARACTER_MAP }, p.state).best)).toBe(true);
    expect(paths.some((p) => finish({ scenario: decisions[1], characters: CHARACTER_MAP }, p.state).worst)).toBe(true);
    expect(ctx.scenario).toBeTruthy();
  });

  it("chaos runs deal a secret objective", () => {
    for (const s of decisions.filter((x) => x.mode === "chaos")) {
      const st = start({ scenario: s, characters: CHARACTER_MAP }, s.cast[0], 11);
      expect(s.secrets!.map((x) => x.id)).toContain(st.secret);
    }
  });
});

describe("investigation engine", () => {
  it.each(cases.map((c) => [c.id, c] as const))("%s: the best ending is achievable within the budget, and every ending is reachable", (_id, c) => {
    const best = c.endings[0];
    const reached = new Set<string>();
    const seen = new Set<string>();
    let solved = false;
    for (const set of subsets(revealActions(c), c.budget)) {
      const s = play(c, set);
      if (!s) continue;
      const sig = [...s.found].sort().join(",") + "#" + s.links.length;
      if (seen.has(sig)) continue;
      seen.add(sig);
      for (const t of c.theories) {
        for (const ex of subsets(s.found, 3)) {
          if (!ex.length) continue;
          const r = accuse(c, s, { theory: t.id, exhibits: ex });
          reached.add(r.ending.id);
          if (r.ending.id === best.id) solved = true;
        }
      }
    }
    expect(solved).toBe(true);
    for (const e of c.endings) expect(reached, `ending ${e.id}`).toContain(e.id);
  });

  it("evidence credibility is hidden until checked, and the Truth Meter responds to reasoning", () => {
    const c = cases[0];
    let s = startCase(c);
    const before = truthMeter(c, s, "cabal");
    s = act(c, s, { type: "verify", id: "chart" });
    expect(truthMeter(c, s, "cabal")).toBeLessThan(before);
    expect(s.log.at(-1)!.text).toMatch(/Planted/);
    expect(s.actionsLeft).toBe(c.budget - 1);
  });

  it("connections are free; wrong ones say so", () => {
    const c = cases[0];
    let s = startCase(c);
    s = act(c, s, { type: "link", a: "chart", b: "photo" });
    expect(s.log.at(-1)!.kind).toBe("miss");
    expect(s.actionsLeft).toBe(c.budget);
    expect(() => act(c, s, { type: "link", a: "chart", b: "photo" })).toThrow(CaseError);
  });

  it("can't cite what you haven't found and can't exceed the budget", () => {
    const c = cases[1];
    let s = startCase(c);
    expect(() => accuse(c, s, { theory: "skim", exhibits: ["transfers"] })).toThrow(CaseError);
    const opens = c.leads.filter((l) => !l.requires).map((l) => ({ type: "lead" as const, id: l.id }));
    const asks = c.people.flatMap((p) => p.questions.filter((q) => !q.requires).map((q) => ({ type: "ask" as const, person: p.id, q: q.id })));
    for (const a of [...opens, ...asks].slice(0, c.budget)) s = act(c, s, a);
    expect(s.actionsLeft).toBe(0);
    expect(() => act(c, s, { type: "verify", id: "balance" })).toThrow(CaseError);
  });

  it("server replay matches the client", () => {
    const c = cases[1];
    const actions = [
      { type: "lead" as const, id: "it" },
      { type: "lead" as const, id: "forensics" },
      { type: "ask" as const, person: "halloran", q: "kf217" },
      { type: "lead" as const, id: "ledger" },
      { type: "link" as const, a: "screenshot", b: "screenmeta" },
      { type: "link" as const, a: "screenmeta", b: "workstation" },
    ];
    const { result } = replayCase(c, actions, { theory: "skim", exhibits: ["screenmeta", "workstation", "transfers"] });
    expect(result.ending.id).toBe("full");
    expect(result.score).toBeGreaterThan(600);
  });
});
