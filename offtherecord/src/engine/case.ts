// The investigation engine for Conspiracy mode. The player spends a limited number of actions following leads,
// questioning people and lab-checking evidence, connects evidence on the light table, then makes a call:
// a theory plus up to three exhibits. Deterministic; the server replays the action list to check a score.

import type { CaseEnding, CaseScenario, Credibility, Evidence } from "./types";

export type CaseAction =
  | { type: "lead"; id: string }
  | { type: "ask"; person: string; q: string }
  | { type: "verify"; id: string }
  | { type: "link"; a: string; b: string };

export interface Accusation {
  theory: string;
  exhibits: string[];
}

export interface CaseLog {
  kind: "lead" | "ask" | "verify" | "link" | "miss";
  title: string;
  text: string;
  found: string[];
}

export interface CaseState {
  scenario: string;
  actionsLeft: number;
  found: string[];
  verified: string[];
  leads: string[];
  asked: string[]; // "personId.questionId"
  links: string[]; // "a|b" sorted
  misses: string[];
  actions: CaseAction[];
  log: CaseLog[];
}

export class CaseError extends Error {}

export const CRED: Record<Credibility, { label: string; weight: number; tone: "good" | "mid" | "bad" }> = {
  confirmed: { label: "Confirmed", weight: 18, tone: "good" },
  strong: { label: "Strong circumstantial", weight: 12, tone: "good" },
  weak: { label: "Weak or incomplete", weight: 5, tone: "mid" },
  anonymous: { label: "Unreliable anonymous source", weight: 2, tone: "mid" },
  misleading: { label: "Misleading", weight: -10, tone: "bad" },
  planted: { label: "Planted misinformation", weight: -15, tone: "bad" },
};
const UNVERIFIED = 6;

const key = (a: string, b: string) => [a, b].sort().join("|");

export function startCase(c: CaseScenario): CaseState {
  return {
    scenario: c.id,
    actionsLeft: c.budget,
    found: c.evidence.filter((e) => e.start).map((e) => e.id),
    verified: [],
    leads: [],
    asked: [],
    links: [],
    misses: [],
    actions: [],
    log: [],
  };
}

const ev = (c: CaseScenario, id: string): Evidence => {
  const e = c.evidence.find((x) => x.id === id);
  if (!e) throw new CaseError(`Unknown evidence ${id}`);
  return e;
};

const holds = (s: CaseState, ids?: string[]) => (ids ?? []).every((id) => s.found.includes(id));

export function leadOpen(c: CaseScenario, s: CaseState, id: string) {
  const l = c.leads.find((x) => x.id === id);
  return Boolean(l) && !s.leads.includes(id) && holds(s, l!.requires);
}

export function questionOpen(c: CaseScenario, s: CaseState, person: string, q: string) {
  const p = c.people.find((x) => x.id === person);
  const qq = p?.questions.find((x) => x.id === q);
  return Boolean(qq) && !s.asked.includes(`${person}.${q}`) && holds(s, qq!.requires);
}

function reveal(s: CaseState, ids: string[] = []) {
  const fresh = ids.filter((id) => !s.found.includes(id));
  s.found.push(...fresh);
  return fresh;
}

export function act(c: CaseScenario, s0: CaseState, a: CaseAction): CaseState {
  const s = structuredClone(s0);
  if (a.type === "link") {
    if (!s.found.includes(a.a) || !s.found.includes(a.b) || a.a === a.b) throw new CaseError("Connect two pieces of evidence you hold");
    const k = key(a.a, a.b);
    if (s.links.includes(k) || s.misses.includes(k)) throw new CaseError("Already tried");
    const link = c.links.find((l) => key(l.a, l.b) === k);
    s.actions.push(a);
    if (link) {
      s.links.push(k);
      const found = reveal(s, link.reveals);
      s.log.push({ kind: "link", title: "The line holds", text: link.insight, found });
    } else {
      s.misses.push(k);
      s.log.push({ kind: "miss", title: "The line doesn't hold", text: `Nothing connects "${ev(c, a.a).title}" to "${ev(c, a.b).title}". Not yet, anyway.`, found: [] });
    }
    return s;
  }

  if (s.actionsLeft <= 0) throw new CaseError("No actions left. Time to make the call.");
  if (a.type === "lead") {
    const l = c.leads.find((x) => x.id === a.id);
    if (!l || !leadOpen(c, s, a.id)) throw new CaseError("That lead isn't open");
    s.leads.push(l.id);
    const found = reveal(s, l.reveals);
    s.log.push({ kind: "lead", title: l.label, text: l.result, found });
  } else if (a.type === "ask") {
    if (!questionOpen(c, s, a.person, a.q)) throw new CaseError("You can't ask that yet");
    const p = c.people.find((x) => x.id === a.person)!;
    const q = p.questions.find((x) => x.id === a.q)!;
    s.asked.push(`${a.person}.${a.q}`);
    const found = reveal(s, q.reveals);
    s.log.push({ kind: "ask", title: `${p.name}: "${q.ask}"`, text: q.answer, found });
  } else if (a.type === "verify") {
    if (!s.found.includes(a.id) || s.verified.includes(a.id)) throw new CaseError("Can't check that");
    s.verified.push(a.id);
    const e = ev(c, a.id);
    s.log.push({ kind: "verify", title: `Lab check: ${e.title}`, text: `${CRED[e.credibility].label}. ${e.verdict}`, found: [] });
  }
  s.actionsLeft--;
  s.actions.push(a);
  return s;
}

/** How well the evidence the player holds backs a theory, as they understand it (0–100). Not a real-world probability. */
export function truthMeter(c: CaseScenario, s: CaseState, theory: string): number {
  let v = 20;
  for (const id of s.found) {
    const e = ev(c, id);
    const w = s.verified.includes(id) ? CRED[e.credibility].weight : UNVERIFIED;
    if (e.supports.includes(theory)) v += w;
    if (e.undermines?.includes(theory)) v -= Math.abs(w);
  }
  for (const k of s.links) {
    const l = c.links.find((x) => key(x.a, x.b) === k)!;
    if (!l.supports?.length) v += l.strength / 2;
    else if (l.supports.includes(theory)) v += l.strength;
  }
  return Math.max(0, Math.min(100, Math.round(v)));
}

export interface CaseResult {
  ending: CaseEnding;
  score: number;
  breakdown: { label: string; points: number }[];
  solid: number;
  tainted: string[];
  teaser: CaseEnding | null;
  correctTheory: string; // the theory of the best ending, revealed after the call
}

export function caseEnding(c: CaseScenario, s: CaseState, a: Accusation): CaseEnding {
  const cited = a.exhibits.map((id) => ev(c, id));
  const solid = cited.filter((e) => e.credibility === "confirmed" || e.credibility === "strong").length;
  const tainted = cited.some((e) => e.credibility === "planted" || e.credibility === "misleading");
  return (
    c.endings.find((end) => {
      const w = end.when ?? {};
      if (w.theory && !w.theory.includes(a.theory)) return false;
      if (w.solid !== undefined && solid < w.solid) return false;
      if (w.tainted !== undefined && w.tainted !== tainted) return false;
      if (w.links !== undefined && s.links.length < w.links) return false;
      return true;
    }) ?? c.endings[c.endings.length - 1]
  );
}

export function accuse(c: CaseScenario, s: CaseState, a: Accusation, seenEndings: string[] = []): CaseResult {
  if (!c.theories.some((t) => t.id === a.theory)) throw new CaseError("Pick a theory");
  if (a.exhibits.length < 1 || a.exhibits.length > 3) throw new CaseError("Cite one to three exhibits");
  if (new Set(a.exhibits).size !== a.exhibits.length) throw new CaseError("Each exhibit once");
  for (const id of a.exhibits) if (!s.found.includes(id)) throw new CaseError("You can only cite evidence you found");

  const end = caseEnding(c, s, a);
  const cited = a.exhibits.map((id) => ev(c, id));
  const solid = cited.filter((e) => e.credibility === "confirmed" || e.credibility === "strong").length;
  const tainted = cited.filter((e) => e.credibility === "planted" || e.credibility === "misleading").map((e) => e.id);
  const breakdown = [
    { label: "Verdict", points: end.bonus },
    { label: "Solid exhibits cited", points: solid * 60 },
    ...(tainted.length ? [{ label: "Tainted exhibits cited", points: tainted.length * -80 }] : []),
    { label: "Connections made", points: s.links.length * 30 },
    { label: "Actions to spare", points: s.actionsLeft * 20 },
  ];
  const score = Math.max(0, breakdown.reduce((x, b) => x + b.points, 0));
  const best = c.endings[0];
  return {
    ending: end,
    score,
    breakdown,
    solid,
    tainted,
    teaser: c.endings.find((e) => e.id !== end.id && !seenEndings.includes(e.id)) ?? null,
    correctTheory: best.when?.theory?.[0] ?? "",
  };
}

export function replayCase(c: CaseScenario, actions: CaseAction[], a: Accusation) {
  let s = startCase(c);
  for (const x of actions) s = act(c, s, x);
  return { state: s, result: accuse(c, s, a) };
}
