// The decision engine for What If? and Chaos. Deterministic: the same scenario, character, seed and picks
// always give the same state, ending and score. The UI steps through it one decision at a time; the server
// replays a whole run with `replay()` to check a submitted score.

import { test, type CondContext } from "./cond";
import { pick, roll } from "./rng";
import type { Character, Choice, DecisionScenario, Effect, Ending, GameEvent, StatDef } from "./types";

/** The move the engine records when a Chaos countdown runs out. */
export const FREEZE = "__freeze";

export interface Move {
  choice: string;
  offRecord?: boolean;
  ability?: boolean;
  /** Intel was spent on this decision before choosing. */
  intel?: boolean;
}

/** How a map actor's stance moved. */
export interface Swing {
  actor: string;
  delta: number;
}

export interface Applied {
  stat: string;
  delta: number; // what actually changed after clamping
  impact: number; // change in score quality, weighted
}

export interface LogEntry {
  kind: "choice" | "event" | "wildcard" | "leak" | "buried" | "ability" | "reaction" | "fire" | "freeze";
  round: number;
  origin: string; // "roundId.choiceId" that caused it, or the event id
  id: string;
  headline: string;
  text: string;
  applied: Applied[];
  swings?: Swing[];
  /** Map actor behind it (reactions, some events). */
  actor?: string;
  /** For risky moves: the shown chance and whether it came off. */
  roll?: { chance: number; won: boolean };
  /** Fires this entry lit or put out. */
  lit?: string;
  doused?: string[];
  butterfly?: boolean;
  /** Off-the-record effects held back from public stats. */
  hidden?: Effect[];
}

interface Queued {
  event: string;
  at: number; // round index it fires before (>= rounds.length means the aftermath)
  origin: string;
}

export interface SimState {
  scenario: string;
  character: string;
  counterpart: string;
  seed: number;
  round: number; // index of the next decision; === rounds.length when over
  stats: Record<string, number>;
  flags: string[];
  picked: Record<string, string>;
  picks: Move[];
  queue: Queued[];
  log: LogEntry[];
  abilityUsed: boolean;
  foresightRound: number | null;
  offRecordUsed: boolean;
  stash: { round: number; origin: string; effects: Effect[] } | null;
  leaked: boolean;
  wildcards: number;
  wildUsed: string[];
  absurd: number;
  secret: string | null;
  /** Map actors' stance toward the player, 0–100. */
  actors: Record<string, number>;
  /** Fires (event ids) still burning, and the ones put out. */
  fires: string[];
  doused: string[];
  /** Intel left to spend, and the rounds it was spent on. */
  intel: number;
  intelRounds: number[];
  /** Reactions that already happened (each fires once). */
  reacted: string[];
}

export interface Ctx {
  scenario: DecisionScenario;
  characters: Record<string, Character>;
}

export class EngineError extends Error {}

const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));

export function quality(def: StatDef, v: number): number {
  if (def.good === "high") return v;
  if (def.good === "low") return 100 - v;
  return 100 - 2 * Math.abs(v - 50);
}

export function relationOf(me: Character, them: Character | undefined): "rival" | "ally" | "neutral" {
  if (!them) return "neutral";
  if (me.rivals.includes(them.id) || them.rivals.includes(me.id)) return "rival";
  if (me.allies.includes(them.id) || them.allies.includes(me.id)) return "ally";
  return "neutral";
}

function me(ctx: Ctx, s: SimState) {
  const c = ctx.characters[s.character];
  if (!c) throw new EngineError(`Unknown character ${s.character}`);
  return c;
}

function condCtx(ctx: Ctx, s: SimState): CondContext {
  const m = me(ctx, s);
  return {
    stats: s.stats,
    flags: s.flags,
    picked: s.picked,
    me: m,
    relation: relationOf(m, ctx.characters[s.counterpart]),
    leaked: s.leaked,
    wildcards: s.wildcards,
    actors: s.actors,
    fires: s.fires,
  };
}

export function counterpartFor(scenario: DecisionScenario, characterId: string): string {
  const c = scenario.counterpart[characterId] ?? scenario.counterpart["*"];
  return c;
}

export function start(ctx: Ctx, characterId: string, seed: number): SimState {
  const { scenario } = ctx;
  if (!scenario.cast.includes(characterId)) throw new EngineError(`${characterId} can't play ${scenario.id}`);
  const stats: Record<string, number> = {};
  for (const d of scenario.stats) stats[d.key] = d.start;
  const secret = scenario.secrets?.length ? pick(seed, "secret", scenario.secrets).id : null;
  const m = ctx.characters[characterId];
  const actors: Record<string, number> = {};
  // A side the player is running isn't on the board as someone to win over.
  for (const a of scenario.actors ?? []) if (!a.countries.every((c) => m?.home?.includes(c))) actors[a.id] = a.start;
  const s: SimState = {
    scenario: scenario.id,
    character: characterId,
    counterpart: counterpartFor(scenario, characterId),
    seed,
    round: 0,
    stats,
    flags: [],
    picked: {},
    picks: [],
    queue: [],
    log: [],
    abilityUsed: false,
    foresightRound: null,
    offRecordUsed: false,
    stash: null,
    leaked: false,
    wildcards: 0,
    wildUsed: [],
    absurd: 0,
    secret,
    actors,
    fires: [],
    doused: [],
    intel: intelFor(m),
    intelRounds: [],
    reacted: [],
  };
  for (const f of scenario.fires ?? []) fireEvent(ctx, s, f, "start", "event");
  return s;
}

/** Intel tokens for a run: two, three for strong strategists. */
export function intelFor(m: Character | undefined): number {
  return 2 + ((m?.traits.strategy ?? 0) >= 75 ? 1 : 0);
}

/** Chance (0–1) that a risky option comes off for this character. Shown to the player before choosing. */
export function chanceOf(ctx: Ctx, s: SimState, c: Choice): number | undefined {
  if (!c.odds) return undefined;
  const t = me(ctx, s).traits[c.odds.trait];
  return Math.max(0.1, Math.min(0.9, c.odds.base + (t - 50) / 100));
}

export const isOver = (ctx: Ctx, s: SimState) => s.round >= ctx.scenario.rounds.length;

/* ───────────── Reading the current decision ───────────── */

export interface ChoiceView {
  choice: Choice;
  available: boolean;
  exclusive: boolean; // unlocked by this character's traits or identity
  lockedReason?: string;
  /** Only filled after Foresight or intel: the hidden delayed consequences of this option. */
  foresight?: string[];
  /** For risky moves: the chance it comes off. */
  chance?: number;
  /** Fires this move puts out, by label. */
  douses?: string[];
}

export function currentBeat(ctx: Ctx, s: SimState) {
  if (isOver(ctx, s)) return null;
  const round = ctx.scenario.rounds[s.round];
  const cc = condCtx(ctx, s);
  const beat = round.beats.find((b) => test(b.when, cc)) ?? round.beats[round.beats.length - 1];
  const choices: ChoiceView[] = beat.choices.map((choice) => {
    const available = test(choice.requires, cc);
    const v: ChoiceView = { choice, available, exclusive: Boolean(choice.requires) && available, chance: chanceOf(ctx, s, choice) };
    const out = (choice.douse ?? []).filter((f) => s.fires.includes(f));
    if (out.length) v.douses = out.map((f) => ctx.scenario.events.find((e) => e.id === f)?.fire?.label ?? f);
    if (!available) v.lockedReason = choice.lockedReason ?? "Not available to this character";
    if (s.foresightRound === s.round) {
      v.foresight = (choice.schedule ?? []).map((sc) => {
        const ev = ctx.scenario.events.find((e) => e.id === sc.event);
        const when = sc.in === 1 ? "next turn" : `in ${sc.in} turns`;
        const odds = sc.chance !== undefined && sc.chance < 1 ? ` (${Math.round(sc.chance * 100)}% chance)` : "";
        return `${ev?.headline ?? sc.event}, ${when}${odds}`;
      });
    }
    return v;
  });
  return { round, beat, choices, index: s.round, total: ctx.scenario.rounds.length };
}

/* ───────────── Applying effects ───────────── */

function defOf(ctx: Ctx, key: string) {
  const d = ctx.scenario.stats.find((x) => x.key === key);
  if (!d) throw new EngineError(`Unknown stat ${key} in ${ctx.scenario.id}`);
  return d;
}

function apply(ctx: Ctx, s: SimState, effects: Effect[]): Applied[] {
  const out: Applied[] = [];
  for (const e of effects) {
    const d = defOf(ctx, e.stat);
    const before = s.stats[e.stat];
    const after = clamp(before + e.delta);
    s.stats[e.stat] = after;
    if (after !== before) {
      out.push({ stat: e.stat, delta: after - before, impact: (quality(d, after) - quality(d, before)) * d.weight });
    }
  }
  return out;
}

/** Moves map actors' stance: each reacts to the stat changes it cares about, plus any direct sway. */
/** The map actors in play for this run (the player's own side is left out). */
export function actorsIn(ctx: Ctx, s: SimState) {
  const home = ctx.characters[s.character]?.home ?? [];
  return (ctx.scenario.actors ?? []).filter((a) => a.id in s.actors).map((a) => ({ ...a, countries: a.countries.filter((c) => !home.includes(c)) }));
}

function swayActors(ctx: Ctx, s: SimState, applied: Applied[], direct?: Record<string, number>): Swing[] {
  const out: Swing[] = [];
  for (const a of actorsIn(ctx, s)) {
    let d = direct?.[a.id] ?? 0;
    for (const x of applied) d += (a.cares[x.stat] ?? 0) * x.delta;
    const before = s.actors[a.id] ?? a.start;
    const after = clamp(before + d);
    s.actors[a.id] = after;
    if (after !== before) out.push({ actor: a.id, delta: after - before });
  }
  return out;
}

function scaled(e: Effect, factor: number): Effect {
  return { stat: e.stat, delta: Math.round(e.delta * factor) };
}

function hasTag(ctx: Ctx, stat: string, tag: NonNullable<StatDef["tags"]>[number]) {
  return defOf(ctx, stat).tags?.includes(tag) ?? false;
}

/** The engine's own events: leaks and wildcard framing. */
const LEAK: Pick<GameEvent, "kicker" | "headline" | "body"> = {
  kicker: "3:12 A.M. · AN UNLISTED LIVESTREAM",
  headline: "THE TAPE LEAKS",
  body: "Somebody kept a recording. Your off-the-record move is now very much on the record, and everyone is quoting the worst ten seconds.",
};
const BURIED: Pick<GameEvent, "kicker" | "headline" | "body"> = {
  kicker: "NO COMMENT",
  headline: "IT STAYED BURIED",
  body: "Not a whisper. Your off-the-record move never surfaced, and the people who know aren't talking.",
};

export function fill(text: string, ctx: Ctx, s: SimState): string {
  const m = ctx.characters[s.character];
  const t = ctx.characters[s.counterpart];
  return text
    .replaceAll("{me}", m?.short ?? "You")
    .replaceAll("{meFull}", m?.name ?? "You")
    .replaceAll("{them}", t?.short ?? "your rival")
    .replaceAll("{themFull}", t?.name ?? "your rival");
}

function eventText(ctx: Ctx, s: SimState, ev: { body: string; bodyBy?: Record<string, string> }) {
  return fill(ev.bodyBy?.[s.character] ?? ev.body, ctx, s);
}

function fireEvent(ctx: Ctx, s: SimState, id: string, origin: string, kind: LogEntry["kind"]) {
  const ev = ctx.scenario.events.find((e) => e.id === id);
  if (!ev) throw new EngineError(`Unknown event ${id}`);
  if (!test(ev.when, condCtx(ctx, s))) return;
  const applied = apply(ctx, s, ev.effects);
  const swings = swayActors(ctx, s, applied, ev.sway);
  for (const f of ev.flags ?? []) if (!s.flags.includes(f)) s.flags.push(f);
  const lit = ev.fire && !s.fires.includes(id) && !s.doused.includes(id) ? id : undefined;
  if (lit) s.fires.push(lit);
  if (kind === "wildcard") {
    s.wildcards++;
    s.wildUsed.push(id);
  }
  s.absurd += ev.absurd ?? 0;
  s.log.push({
    kind,
    round: s.round,
    origin,
    id,
    headline: fill(ev.headline, ctx, s),
    text: eventText(ctx, s, ev),
    applied,
    swings,
    actor: ev.actor,
    lit,
    butterfly: ev.butterfly,
  });
}

/** Every fire still burning costs its penalty again, before anything else happens between decisions. */
function burn(ctx: Ctx, s: SimState) {
  for (const id of s.fires) {
    const ev = ctx.scenario.events.find((e) => e.id === id);
    if (!ev?.fire) continue;
    const applied = apply(ctx, s, ev.fire.penalty);
    s.log.push({ kind: "fire", round: s.round, origin: id, id, headline: ev.fire.label, text: "Still burning.", applied, swings: swayActors(ctx, s, applied) });
  }
}

/** Actors act on their own: the first reaction whose moment has come, once each. */
function react(ctx: Ctx, s: SimState) {
  const cc = condCtx(ctx, s);
  const r = (ctx.scenario.reactions ?? []).find((x) => !s.reacted.includes(x.id) && test(x.when, cc));
  if (!r) return;
  s.reacted.push(r.id);
  const applied = apply(ctx, s, r.effects);
  for (const f of r.flags ?? []) if (!s.flags.includes(f)) s.flags.push(f);
  s.log.push({ kind: "reaction", round: s.round, origin: `react:${r.id}`, id: r.id, headline: fill(r.headline, ctx, s), text: fill(r.text, ctx, s), applied, swings: swayActors(ctx, s, applied, r.sway), actor: r.actor });
}

function leakCheck(ctx: Ctx, s: SimState) {
  const stash = s.stash;
  if (!stash) return;
  s.stash = null;
  const m = me(ctx, s);
  const chaos = ctx.scenario.stats.find((d) => d.tags?.includes("chaos"));
  const p = 0.4 + (chaos ? s.stats[chaos.key] / 250 : 0) + m.traits.chaos / 500;
  const leaks = m.ability.kind !== "deniable" && roll(s.seed, `leak:${stash.round}`) < p;
  if (leaks) {
    s.leaked = true;
    if (!s.flags.includes("leaked")) s.flags.push("leaked");
    // The hidden public fallout lands at double strength, plus the embarrassment of hiding it.
    const effects: Effect[] = stash.effects.map((e) => (e.delta < 0 ? scaled(e, 2) : scaled(e, 0)));
    for (const d of ctx.scenario.stats.filter((x) => x.tags?.includes("public"))) {
      effects.push({ stat: d.key, delta: d.good === "low" ? 8 : -8 });
    }
    const applied = apply(ctx, s, effects);
    s.log.push({ kind: "leak", round: s.round, origin: stash.origin, id: "leak", ...LEAK, text: LEAK.body, applied, swings: swayActors(ctx, s, applied), butterfly: true });
  } else {
    if (!s.flags.includes("buried")) s.flags.push("buried");
    s.log.push({ kind: "buried", round: s.round, origin: stash.origin, id: "buried", ...BURIED, text: BURIED.body, applied: [] });
  }
}

function rollWildcard(ctx: Ctx, s: SimState, key: string, force: boolean) {
  const pool = ctx.scenario.wildcards.filter((w) => !s.wildUsed.includes(w));
  if (!pool.length) return;
  const m = me(ctx, s);
  const chaos = ctx.scenario.stats.find((d) => d.tags?.includes("chaos"));
  const p = ctx.scenario.wildcardChance + (chaos ? s.stats[chaos.key] / 400 : 0) + m.traits.chaos / 800;
  if (force || roll(s.seed, `wild:${key}`) < p) {
    fireEvent(ctx, s, pick(s.seed, `wildpick:${key}`, pool), `wildcard:${key}`, "wildcard");
  }
}

/** Runs whatever happens between decisions: delayed consequences, leaks, then maybe a wildcard. */
function gap(ctx: Ctx, s: SimState) {
  const last = s.round >= ctx.scenario.rounds.length;
  burn(ctx, s);
  const due = s.queue.filter((q) => q.at <= s.round || last);
  s.queue = s.queue.filter((q) => !due.includes(q));
  for (const q of due) {
    if (q.event === "__leak") leakCheck(ctx, s);
    else fireEvent(ctx, s, q.event, q.origin, "event");
  }
  react(ctx, s);
  if (!last) rollWildcard(ctx, s, String(s.round), false);
}

/* ───────────── Choosing ───────────── */

/** Uses Foresight before choosing (only for characters whose ability is foresight). */
export function useForesight(ctx: Ctx, s0: SimState): SimState {
  const s = structuredClone(s0);
  const m = me(ctx, s);
  if (m.ability.kind !== "foresight" || s.abilityUsed || isOver(ctx, s)) throw new EngineError("Foresight unavailable");
  s.abilityUsed = true;
  s.foresightRound = s.round;
  return s;
}

/** Spends one intel on the current decision: reveals exact effects, reactions and delayed consequences. */
export function useIntel(ctx: Ctx, s0: SimState): SimState {
  const s = structuredClone(s0);
  if (isOver(ctx, s) || s.intel <= 0 || s.intelRounds.includes(s.round)) throw new EngineError("No intel to spend");
  s.intel--;
  s.intelRounds.push(s.round);
  s.foresightRound = s.round;
  return s;
}

export const hasIntel = (s: SimState) => s.intelRounds.includes(s.round) || s.foresightRound === s.round;

/** What a move would do right now (for intel): the stat changes and stance swings, without rolling any dice. */
export function preview(ctx: Ctx, s0: SimState, choiceId: string, outcome: "win" | "fail" = "win"): { applied: Applied[]; swings: Swing[] } {
  const s = structuredClone(s0);
  const view = currentBeat(ctx, s);
  const choice = view?.choices.find((c) => c.choice.id === choiceId)?.choice;
  if (!choice) return { applied: [], swings: [] };
  const effects = outcome === "fail" && choice.odds ? choice.odds.fail.effects : baseEffects(ctx, s, choice);
  const applied = apply(ctx, s, effects);
  const swings = swayActors(ctx, s, applied, outcome === "fail" && choice.odds ? choice.odds.fail.sway : choice.sway);
  return { applied, swings };
}

function baseEffects(ctx: Ctx, s: SimState, choice: Choice): Effect[] {
  const m = me(ctx, s);
  return choice.effects.map((e) => {
    if (choice.scale && e.delta > 0) return scaled(e, 0.6 + (m.traits[choice.scale] / 100) * 0.8);
    return { ...e };
  });
}

export function canUseAbility(ctx: Ctx, s: SimState): boolean {
  const k = me(ctx, s).ability.kind;
  return !s.abilityUsed && k !== "deniable" && !isOver(ctx, s);
}

export function choose(ctx: Ctx, s0: SimState, p: Move): SimState {
  const s = structuredClone(s0);
  const view = currentBeat(ctx, s);
  if (!view) throw new EngineError("The scenario is over");
  if (p.intel && !s.intelRounds.includes(s.round)) {
    if (s.intel <= 0) throw new EngineError("No intel to spend");
    s.intel--;
    s.intelRounds.push(s.round);
    s.foresightRound = s.round;
  }
  if (p.choice === FREEZE) return freeze(ctx, s, view.round.id, Boolean(p.intel));
  const cv = view.choices.find((c) => c.choice.id === p.choice);
  if (!cv) throw new EngineError(`No option ${p.choice} in ${view.round.id}`);
  if (!cv.available) throw new EngineError(`Option ${p.choice} is locked`);
  const m = me(ctx, s);
  const choice = cv.choice;
  const origin = `${view.round.id}.${choice.id}`;

  let ability = m.ability.kind;
  let useAbility = Boolean(p.ability);
  if (ability === "foresight") {
    // Foresight is spent before choosing; a pick flagged with it just marks that it was used this round.
    if (useAbility && !s.abilityUsed) {
      s.abilityUsed = true;
      s.foresightRound = s.round;
    }
    useAbility = false;
  }
  if (useAbility && (s.abilityUsed || ability === "deniable")) throw new EngineError("Ability unavailable");
  if (!useAbility) ability = "deniable"; // i.e. no active ability this turn

  const offRecord = Boolean(p.offRecord);
  if (offRecord && (s.offRecordUsed || choice.offRecord === false)) throw new EngineError("Can't go off the record here");

  // 1. Base effects, scaled by the character's trait. Risky moves roll first; a failure swaps in its fallout.
  const chance = chanceOf(ctx, s, choice);
  const won = chance === undefined ? true : roll(s.seed, `odds:${s.round}`) < chance;
  const failed = !won && choice.odds ? choice.odds.fail : null;
  let effects: Effect[] = failed ? failed.effects.map((e) => ({ ...e })) : baseEffects(ctx, s, choice);

  // 2. Abilities.
  let gambleWon: boolean | null = null;
  if (ability === "amplify") effects = effects.map((e) => (e.delta > 0 ? scaled(e, 2) : e));
  if (ability === "shield") effects = effects.filter((e) => e.delta > 0);
  if (ability === "spin") effects = effects.map((e) => (e.delta < 0 && hasTag(ctx, e.stat, "public") ? { ...e, delta: -e.delta } : e));
  if (ability === "hedge") effects = effects.map((e) => scaled(e, 0.5));
  if (ability === "summit")
    effects = effects
      .filter((e) => !(e.delta < 0 && hasTag(ctx, e.stat, "diplomacy")))
      .map((e) => (e.delta > 0 && hasTag(ctx, e.stat, "diplomacy") ? scaled(e, 2) : e));
  if (ability === "gamble") {
    gambleWon = roll(s.seed, `gamble:${s.round}`) < 0.5;
    effects = effects.map((e) => scaled(e, gambleWon ? 2 : 0));
  }
  if (ability === "surge") {
    for (const d of ctx.scenario.stats) if (d.tags?.some((t) => t === "tech" || t === "economy")) effects.push({ stat: d.key, delta: d.good === "low" ? -10 : 10 });
  }

  // 3. Off the record: public-facing effects are held back for now.
  let hidden: Effect[] | undefined;
  if (offRecord) {
    hidden = effects.filter((e) => hasTag(ctx, e.stat, "public"));
    effects = effects.filter((e) => !hasTag(ctx, e.stat, "public"));
    s.offRecordUsed = true;
    s.stash = { round: s.round, origin, effects: hidden };
    s.queue.push({ event: "__leak", at: s.round + 2, origin });
  }

  if (useAbility) s.abilityUsed = true;
  const applied = apply(ctx, s, effects);
  const swings = swayActors(ctx, s, applied, failed ? failed.sway : choice.sway);
  for (const f of (failed ? failed.flags : choice.flags) ?? []) if (!s.flags.includes(f)) s.flags.push(f);
  const doused = (choice.douse ?? []).filter((f) => s.fires.includes(f));
  if (doused.length) {
    s.fires = s.fires.filter((f) => !doused.includes(f));
    s.doused.push(...doused);
  }
  s.picked[view.round.id] = choice.id;
  s.picks.push({ choice: choice.id, ...(offRecord ? { offRecord: true } : {}), ...(p.ability ? { ability: true } : {}), ...(p.intel ? { intel: true } : {}) });
  s.absurd += (choice.absurd ?? 0) + (offRecord ? 15 : 0);

  const text = fill(failed ? failed.result : (choice.resultBy?.[s.character] ?? choice.result), ctx, s);
  s.log.push({
    kind: "choice",
    round: s.round,
    origin,
    id: choice.id,
    headline: choice.label,
    text,
    applied,
    swings,
    hidden,
    ...(chance !== undefined ? { roll: { chance, won } } : {}),
    ...(doused.length ? { doused } : {}),
  });
  if (useAbility) {
    const note =
      ability === "gamble"
        ? gambleWon
          ? "The gamble paid off: every effect doubled."
          : "The gamble flopped: the move did nothing at all."
        : m.ability.text;
    s.log.push({ kind: "ability", round: s.round, origin, id: m.ability.kind, headline: m.ability.name, text: note, applied: [] });
  }

  // 4. Delayed consequences (the butterfly effect). Hedge cancels them, and so does a failed gamble.
  if (ability !== "hedge" && !failed) {
    (choice.schedule ?? []).forEach((sc, i) => {
      const hit = sc.chance === undefined || roll(s.seed, `sched:${origin}:${i}`) < sc.chance;
      if (hit) s.queue.push({ event: sc.event, at: s.round + sc.in, origin });
    });
  }

  if (ability === "wildcard") {
    rollWildcard(ctx, s, `ability:${s.round}`, true);
    s.absurd += 40;
  }

  // 5. Next round.
  s.round++;
  gap(ctx, s);
  return s;
}

/** The countdown ran out: the scenario's freeze fallout lands and the world moves on without you. */
function freeze(ctx: Ctx, s: SimState, roundId: string, intel: boolean): SimState {
  const f = ctx.scenario.freeze;
  if (!f) throw new EngineError("This scenario has no countdown");
  const applied = apply(ctx, s, f.effects);
  s.picked[roundId] = FREEZE;
  s.picks.push({ choice: FREEZE, ...(intel ? { intel: true } : {}) });
  s.absurd += 10;
  s.log.push({ kind: "freeze", round: s.round, origin: `${roundId}.${FREEZE}`, id: FREEZE, headline: fill(f.headline, ctx, s), text: fill(f.text, ctx, s), applied, swings: swayActors(ctx, s, applied) });
  s.round++;
  gap(ctx, s);
  return s;
}

/* ───────────── Ending and score ───────────── */

export interface Result {
  ending: Ending;
  score: number;
  breakdown: { label: string; points: number }[];
  best: { origin: string; label: string; impact: number } | null;
  worst: { origin: string; label: string; impact: number } | null;
  surprise: LogEntry | null;
  secret: { text: string; done: boolean } | null;
  teaser: Ending | null;
}

export function ending(ctx: Ctx, s: SimState): Ending {
  const cc = condCtx(ctx, s);
  return ctx.scenario.endings.find((e) => test(e.when, cc)) ?? ctx.scenario.endings[ctx.scenario.endings.length - 1];
}

export function finish(ctx: Ctx, s: SimState, seenEndings: string[] = []): Result {
  if (!isOver(ctx, s)) throw new EngineError("The scenario isn't over yet");
  const { scenario } = ctx;
  const end = ending(ctx, s);
  const cc = condCtx(ctx, s);
  const breakdown: { label: string; points: number }[] = [];

  const weighted = scenario.stats.filter((d) => d.weight > 0);
  const wsum = weighted.reduce((a, d) => a + d.weight, 0) || 1;
  const avg = weighted.reduce((a, d) => a + quality(d, s.stats[d.key]) * d.weight, 0) / wsum;
  const red = weighted.filter((d) => quality(d, s.stats[d.key]) < 20).length;

  const secretDef = s.secret ? scenario.secrets?.find((x) => x.id === s.secret) : undefined;
  const secretDone = secretDef ? test(secretDef.when, cc) : false;

  const actors = actorsIn(ctx, s);
  const standing = actors.length ? actors.reduce((a, x) => a + (s.actors[x.id] ?? x.start), 0) / actors.length : 50;
  if (scenario.mode === "whatif") {
    breakdown.push({ label: "Strategic position", points: Math.round(avg * 6) });
    if (actors.length) breakdown.push({ label: "World standing", points: Math.round((standing - 50) * 4) });
    if (red) breakdown.push({ label: "Risk left in the red", points: -40 * red });
    if (s.intel) breakdown.push({ label: "Intel to spare", points: s.intel * 15 });
    breakdown.push({ label: "Ending", points: end.bonus });
  } else {
    const chaosDef = scenario.stats.find((d) => d.tags?.includes("chaos"));
    breakdown.push({ label: "Absurdity", points: s.absurd });
    if (chaosDef) breakdown.push({ label: chaosDef.label, points: s.stats[chaosDef.key] * 3 });
    if (s.wildcards) breakdown.push({ label: "Wildcards survived", points: s.wildcards * 60 });
    breakdown.push({ label: "Still standing", points: Math.round(avg * 2) });
    if (s.doused.length) breakdown.push({ label: "Fires put out", points: s.doused.length * 40 });
    if (s.fires.length) breakdown.push({ label: "Fires still burning", points: s.fires.length * -50 });
    if (secretDef && secretDone) breakdown.push({ label: "Secret objective", points: secretDef.points });
    breakdown.push({ label: "Ending", points: end.bonus });
  }
  const score = Math.max(0, breakdown.reduce((a, b) => a + b.points, 0));

  // Which decisions helped and hurt most, counting their delayed consequences too.
  const impact = new Map<string, number>();
  for (const l of s.log) {
    if (!l.origin.includes(".")) continue;
    impact.set(l.origin, (impact.get(l.origin) ?? 0) + l.applied.reduce((a, x) => a + x.impact, 0));
  }
  const labelOf = (origin: string) => {
    const [r, c] = origin.split(".");
    const round = scenario.rounds.find((x) => x.id === r);
    if (c === FREEZE) return "Froze";
    for (const b of round?.beats ?? []) {
      const ch = b.choices.find((x) => x.id === c);
      if (ch) return ch.label;
    }
    return c;
  };
  const ranked = [...impact.entries()].sort((a, b) => b[1] - a[1]);
  const best = ranked.length && ranked[0][1] > 0 ? { origin: ranked[0][0], label: labelOf(ranked[0][0]), impact: ranked[0][1] } : null;
  const last = ranked[ranked.length - 1];
  const worst = ranked.length && last[1] < 0 ? { origin: last[0], label: labelOf(last[0]), impact: last[1] } : null;

  const mag = (l: LogEntry) => l.applied.reduce((a, x) => a + Math.abs(x.impact), 0);
  const surprising = s.log.filter((l) => l.butterfly || l.kind === "wildcard" || l.kind === "leak");
  const surprise = surprising.sort((a, b) => Number(b.butterfly ?? 0) - Number(a.butterfly ?? 0) || mag(b) - mag(a))[0] ?? null;

  const teaser = scenario.endings.find((e) => e.id !== end.id && !seenEndings.includes(e.id)) ?? null;

  return {
    ending: end,
    score,
    breakdown,
    best,
    worst,
    surprise,
    secret: secretDef ? { text: secretDef.text, done: secretDone } : null,
    teaser,
  };
}

/** Replays a whole run from its picks. Used by the server to check scores; throws on any illegal pick. */
export function replay(ctx: Ctx, characterId: string, seed: number, picks: Move[]) {
  if (picks.length !== ctx.scenario.rounds.length) throw new EngineError("Wrong number of decisions");
  let s = start(ctx, characterId, seed);
  for (const p of picks) s = choose(ctx, s, p);
  return { state: s, result: finish(ctx, s) };
}
