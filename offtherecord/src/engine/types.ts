// OFF THE RECORD: data format for characters, decision scenarios (What If? and Chaos) and investigations
// (Conspiracy). Everything here is plain data, so scenarios can be stored as JSON and edited in the admin
// without code changes. The engine (sim.ts, case.ts) is the only thing that decides outcomes.

export type Mode = "whatif" | "conspiracy" | "chaos";

/* ───────────────────────── Characters ───────────────────────── */

/** Fictional gameplay attributes (0–100). Not claims about the real person. */
export type TraitKey = "influence" | "negotiation" | "risk" | "perception" | "leverage" | "strategy" | "chaos";

export type AbilityKind =
  | "amplify" // double the positive effects of the chosen option
  | "foresight" // reveal hidden delayed consequences for this decision
  | "deniable" // passive: off-the-record moves never leak
  | "wildcard" // trigger a wildcard event now (and score it double in Chaos)
  | "spin" // negative effects on public-facing stats flip positive
  | "shield" // cancel the negative effects of the chosen option
  | "hedge" // halve every effect of the chosen option and cancel its delayed consequences
  | "summit" // double positive effects on diplomacy-tagged stats, cancel negative ones
  | "surge" // +10 to every tech- or economy-tagged stat
  | "gamble"; // the chosen option's effects are doubled or wiped out (seeded coin flip)

export interface Ability {
  kind: AbilityKind;
  name: string;
  text: string;
}

export interface Character {
  id: string;
  name: string;
  /** Short display name for tight spaces. */
  short: string;
  title: string; // e.g. "The Closer"
  bio: string; // satirical, clearly fictionalised
  voice: string; // dialogue style, for writers and the admin
  traits: Record<TraitKey, number>;
  strengths: string[];
  weaknesses: string[];
  ability: Ability;
  rivals: string[];
  allies: string[];
  /** Portrait recipe for the illustrated silhouette (see components/Portrait.tsx). */
  look: Look;
  real: boolean; // a real public figure (shown with the satire label)
  unlock?: { xp: number }; // locked until the player has this much XP
}

export interface Look {
  hair: "swoop" | "neat" | "receding" | "flattop" | "short" | "white-wave" | "white-full" | "side-part" | "silver" | "crop";
  beard?: "stubble" | "full-white";
  outfit: "suit-red-tie" | "suit-dark" | "suit-blue" | "mao" | "fleece" | "vest" | "leather" | "tee";
  glasses?: boolean;
  tone: string; // accent colour for rim light
}

/* ───────────────────────── Conditions ───────────────────────── */

export type Cond =
  | { all: Cond[] }
  | { any: Cond[] }
  | { not: Cond }
  | { stat: string; gte?: number; lte?: number }
  | { flag: string }
  | { char: string[] }
  | { trait: TraitKey; gte?: number; lte?: number }
  | { relation: "rival" | "ally" | "neutral" } // player character vs. counterpart
  | { chose: string } // "roundId.choiceId" was picked
  | { leaked: boolean } // an off-the-record move leaked
  | { wildcards: { gte: number } };

/* ───────────────────────── Decision scenarios ───────────────────────── */

export interface StatDef {
  key: string;
  label: string;
  start: number;
  /** Which end is good. "mid" means the sweet spot is the middle (both extremes hurt). */
  good: "high" | "low" | "mid";
  /** Weight in the final score (0 = shown but not scored). */
  weight: number;
  tags?: ("public" | "diplomacy" | "tech" | "economy" | "chaos")[];
  hint: string; // one line for the meter tooltip
}

export interface Effect {
  stat: string;
  delta: number;
}

export interface Scheduled {
  event: string;
  /** Rounds from now (1 = before the next decision). */
  in: number;
  /** 0–1. Rolled with the run's seed when scheduled. Default 1. */
  chance?: number;
}

export interface Choice {
  id: string;
  label: string; // the move, 2–6 words
  detail: string; // one sentence
  /** Shown before choosing: the visible trade-off. */
  tradeoff?: string;
  effects: Effect[];
  /** Scale positive effects by this trait (50 = ×1.0, 100 = ×1.4, 0 = ×0.6). */
  scale?: TraitKey;
  requires?: Cond;
  /** Why the option is locked, when `requires` fails. */
  lockedReason?: string;
  flags?: string[];
  schedule?: Scheduled[];
  /** Consequence copy, revealed after the choice. {me} {them} tokens. */
  result: string;
  /** Character-specific replacement for `result`. */
  resultBy?: Record<string, string>;
  /** Can be taken off the record (default true in What If and Chaos). */
  offRecord?: boolean;
  /** Chaos mode: absurdity points for picking it. */
  absurd?: number;
}

export interface Beat {
  id: string;
  when?: Cond;
  kicker: string; // small line above the headline (place / time)
  headline: string;
  body: string;
  bodyBy?: Record<string, string>; // per-character line
  speaker?: "me" | "them" | string; // character id, or me/them
  quote?: string; // what the speaker says
  quoteBy?: Record<string, string>;
  choices: Choice[];
}

export interface Round {
  id: string;
  beats: Beat[]; // the first beat whose `when` matches is played
}

export interface GameEvent {
  id: string;
  kicker: string;
  headline: string;
  body: string;
  bodyBy?: Record<string, string>;
  when?: Cond; // checked when it fires; skipped if false
  effects: Effect[];
  flags?: string[];
  /** True for consequences scheduled by an earlier choice (the butterfly effect). */
  butterfly?: boolean;
  absurd?: number;
}

export interface Ending {
  id: string;
  when?: Cond; // evaluated in order; the last ending should have no condition
  tone: "triumph" | "pyrrhic" | "stalemate" | "disaster" | "absurd";
  title: string;
  /** The front-page splash for the share card, e.g. "I SAVED THE WORLD… BUT DESTROYED THE ECONOMY." */
  splash: string;
  body: string;
  bodyBy?: Record<string, string>;
  bonus: number; // added to the score
  /** Shown to players who haven't reached this ending, to tempt a replay. */
  teaser: string;
}

export interface SecretObjective {
  id: string;
  text: string;
  when: Cond;
  points: number;
}

export interface DecisionScenario {
  id: string;
  mode: "whatif" | "chaos";
  title: string;
  tagline: string;
  pack: string;
  difficulty: "intro" | "standard" | "hard";
  minutes: number;
  hook: string; // dramatic opening, 1–3 short paragraphs separated by \n\n
  objective: string;
  cast: string[]; // playable character ids
  /** Counterpart by player character id; "*" is the default. */
  counterpart: Record<string, string>;
  stats: StatDef[];
  rounds: Round[];
  events: GameEvent[];
  /** Random events the engine may roll between rounds (controlled by the seed and the Chaos stat). */
  wildcards: string[];
  wildcardChance: number; // base 0–1 per gap between rounds
  endings: Ending[];
  secrets?: SecretObjective[]; // Chaos mode: one is dealt per run
  disclaimer?: string;
}

/* ───────────────────────── Investigations ───────────────────────── */

export type Credibility = "confirmed" | "strong" | "weak" | "anonymous" | "misleading" | "planted";

export interface Person {
  id: string;
  name: string;
  role: string;
  bio: string;
  look: Look;
  questions: Question[];
}

export interface Question {
  id: string;
  ask: string;
  answer: string;
  reveals?: string[]; // evidence ids
  requires?: string[]; // evidence ids the player must hold to ask it
}

export interface Evidence {
  id: string;
  kind: "document" | "photo" | "record" | "testimony" | "timeline" | "message";
  title: string;
  source: string;
  summary: string;
  /** Document text, one line per entry. Fictional. */
  lines: string[];
  credibility: Credibility;
  /** What a lab check says when the player verifies it. */
  verdict: string;
  supports: string[]; // theory ids
  undermines?: string[];
  start?: boolean;
}

export interface Lead {
  id: string;
  label: string;
  detail: string;
  reveals: string[];
  requires?: string[];
  result: string;
}

export interface Link {
  a: string;
  b: string;
  insight: string;
  reveals?: string[];
  strength: number; // contribution to the Truth Meter (can be negative: a link that only makes sense if you believe a fake)
  /** Theories this connection backs. Empty means it sharpens the picture for every theory (half strength). */
  supports?: string[];
}

export interface Theory {
  id: string;
  label: string;
  summary: string;
  side: "official" | "hidden" | "alternative";
  suspect?: string; // person id
}

export interface CaseEnding {
  id: string;
  tone: Ending["tone"];
  title: string;
  splash: string;
  body: string;
  bonus: number;
  teaser: string;
  /** Leave out on the last (fallback) ending. */
  when?: {
    theory?: string[];
    /** Minimum count of cited exhibits that are confirmed or strong. */
    solid?: number;
    /** Cited any planted or misleading exhibit. */
    tainted?: boolean;
    links?: number;
  };
}

export interface CaseScenario {
  id: string;
  mode: "conspiracy";
  title: string;
  tagline: string;
  pack: string;
  difficulty: "intro" | "standard" | "hard";
  minutes: number;
  hook: string;
  objective: string;
  official: string; // OFFICIAL STORY
  hidden: string; // HIDDEN STORY (what the internet says)
  budget: number; // actions available
  people: Person[];
  evidence: Evidence[];
  leads: Lead[];
  links: Link[];
  theories: Theory[];
  endings: CaseEnding[]; // evaluated in order; last is the fallback
  disclaimer?: string;
}

export type Scenario = DecisionScenario | CaseScenario;

export const isCase = (s: Scenario): s is CaseScenario => s.mode === "conspiracy";
