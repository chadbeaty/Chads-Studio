// The player scenario builder. Players fill in a small, fixed shape (a "draft"); this file turns it into a real
// scenario the engine can run. The shape is deliberately narrow: a template decides the world variables, effects
// are capped, and every scenario still passes the same validator as the built-in ones. The server runs the same
// conversion and checks again before anything reaches the review queue.

import { z } from "zod";
import { SATIRE } from "@/content/fx";
import type { Character, Cond, DecisionScenario, Ending, GameEvent, StatDef } from "@/engine/types";
import { validateScenario } from "@/engine/validate";
import { moderate } from "./moderation";

export const TEMPLATES: Record<string, { name: string; text: string; mode: "whatif" | "chaos"; stats: StatDef[] }> = {
  crisis: {
    name: "Diplomatic crisis",
    text: "Peace, pride and the polls.",
    mode: "whatif",
    stats: [
      { key: "stability", label: "World stability", start: 50, good: "high", weight: 3, tags: ["diplomacy"], hint: "How close the world is to calm." },
      { key: "approval", label: "Approval at home", start: 50, good: "high", weight: 2, tags: ["public"], hint: "What voters think this week." },
      { key: "alliance", label: "Alliance strength", start: 50, good: "high", weight: 2, tags: ["diplomacy"], hint: "Whether your friends pick up the phone." },
      { key: "economy", label: "Economy", start: 50, good: "high", weight: 2, tags: ["economy"], hint: "Markets, prices, jobs." },
    ],
  },
  tech: {
    name: "Tech showdown",
    text: "Machines, money and who's in charge.",
    mode: "whatif",
    stats: [
      { key: "progress", label: "Progress", start: 50, good: "high", weight: 2, tags: ["tech"], hint: "How fast the breakthrough moves." },
      { key: "control", label: "Who's in control", start: 50, good: "mid", weight: 3, tags: ["tech"], hint: "Too little is risky; too much is a monopoly." },
      { key: "trust", label: "Public trust", start: 50, good: "high", weight: 2, tags: ["public"], hint: "Whether people believe a word of it." },
      { key: "market", label: "Market mood", start: 50, good: "high", weight: 1, tags: ["economy"], hint: "Investors, nervous or giddy." },
    ],
  },
  chaos: {
    name: "Pure chaos",
    text: "Absurd situations, no dignity required.",
    mode: "chaos",
    stats: [
      { key: "chaos", label: "Chaos", start: 40, good: "high", weight: 0, tags: ["chaos"], hint: "Higher is funnier. And worse." },
      { key: "dignity", label: "Dignity", start: 60, good: "high", weight: 2, tags: ["public"], hint: "What's left of it." },
      { key: "fans", label: "Fans", start: 40, good: "high", weight: 2, tags: ["public"], hint: "People cheering, ironically or not." },
    ],
  },
};

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const effects = z.record(z.string(), z.number().int().min(-20).max(20));

export const DraftSchema = z.object({
  title: text(4, 60),
  tagline: text(4, 100),
  hook: text(20, 700),
  objective: text(8, 160),
  template: z.enum(["crisis", "tech", "chaos"]),
  cast: z.array(z.string()).min(1).max(10),
  rounds: z
    .array(
      z.object({
        headline: text(4, 90),
        body: text(10, 500),
        choices: z
          .array(
            z.object({
              label: text(2, 48),
              detail: text(4, 140),
              result: text(6, 400),
              effects,
              later: z.object({ headline: text(4, 90), text: text(6, 300), effects }).optional(),
            }),
          )
          .min(2)
          .max(3),
      }),
    )
    .min(3)
    .max(5),
  endings: z
    .array(
      z.object({
        title: text(3, 60),
        splash: text(6, 90),
        body: text(10, 600),
        tone: z.enum(["triumph", "pyrrhic", "stalemate", "disaster", "absurd"]),
        stat: z.string().optional(),
        min: z.number().int().min(0).max(100).optional(),
      }),
    )
    .min(3)
    .max(4),
});

export type Draft = z.infer<typeof DraftSchema>;

export function blankDraft(cast: string[]): Draft {
  const choice = () => ({ label: "", detail: "", result: "", effects: {} as Record<string, number> });
  return {
    title: "",
    tagline: "",
    hook: "",
    objective: "",
    template: "crisis",
    cast,
    rounds: [0, 1, 2].map(() => ({ headline: "", body: "", choices: [choice(), choice()] })),
    endings: [
      { title: "", splash: "", body: "", tone: "triumph", stat: "stability", min: 65 },
      { title: "", splash: "", body: "", tone: "pyrrhic", stat: "approval", min: 60 },
      { title: "", splash: "", body: "", tone: "disaster" },
    ],
  };
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || "untitled";

const BONUS: Record<Ending["tone"], number> = { triumph: 300, pyrrhic: 150, stalemate: 80, disaster: 0, absurd: 200 };

/** Turns a draft into a scenario. `id` is fixed by the server for stored submissions. */
export function draftToScenario(d: Draft, id = `u-${slug(d.title)}`): DecisionScenario {
  const tpl = TEMPLATES[d.template];
  const keys = new Set(tpl.stats.map((s) => s.key));
  const fx = (o: Record<string, number>) =>
    Object.entries(o)
      .filter(([k, v]) => keys.has(k) && v !== 0)
      .map(([stat, delta]) => ({ stat, delta: Math.max(-20, Math.min(20, Math.round(delta))) }));
  const events: GameEvent[] = [];
  const rounds = d.rounds.map((r, ri) => ({
    id: `r${ri + 1}`,
    beats: [
      {
        id: `r${ri + 1}`,
        kicker: `Decision ${ri + 1}`,
        headline: r.headline,
        body: r.body,
        choices: r.choices.map((c, ci) => {
          const eid = `r${ri + 1}c${ci + 1}-later`;
          const later = c.later;
          if (later) events.push({ id: eid, kicker: "Meanwhile", headline: later.headline, body: later.text, effects: fx(later.effects), butterfly: true });
          return {
            id: `c${ci + 1}`,
            label: c.label,
            detail: c.detail,
            effects: fx(c.effects),
            result: c.result,
            ...(later ? { schedule: [{ event: eid, in: 1 }] } : {}),
            ...(tpl.mode === "chaos" ? { absurd: 40 + ci * 20 } : {}),
          };
        }),
      },
    ],
  }));
  const endings: Ending[] = d.endings.map((e, i) => {
    const last = i === d.endings.length - 1;
    const when: Cond | undefined = !last && e.stat && keys.has(e.stat) ? { stat: e.stat, gte: e.min ?? 60 } : undefined;
    return { id: `e${i + 1}`, ...(when ? { when } : {}), tone: e.tone, title: e.title, splash: e.splash, body: e.body, bonus: BONUS[e.tone], teaser: `Another ending: “${e.title}”.` };
  });
  return {
    id,
    mode: tpl.mode,
    title: d.title,
    tagline: d.tagline,
    pack: "Community",
    difficulty: "standard",
    minutes: Math.max(2, d.rounds.length),
    hook: d.hook,
    objective: d.objective,
    cast: d.cast,
    counterpart: { "*": d.cast.length > 1 ? d.cast[1] : d.cast[0], [d.cast[1] ?? d.cast[0]]: d.cast[0] },
    stats: tpl.stats,
    rounds,
    events,
    wildcards: [],
    wildcardChance: 0,
    endings,
    disclaimer: `${SATIRE} Written by a player.`,
  };
}

const FIELD: Record<string, string> = {
  title: "Title",
  tagline: "One-line pitch",
  hook: "Opening scene",
  objective: "The player's goal",
  cast: "Who can play it",
  headline: "headline",
  body: "situation",
  label: "the move",
  detail: "what it means",
  result: "what happens right after",
  text: "what it turns into",
  splash: "front-page headline",
  later: "delayed consequence",
};

/** Turns a schema complaint into something a player can act on, e.g. "Decision 2, option B: the move is too short." */
function friendly(i: { path: PropertyKey[]; code: string; minimum?: unknown; maximum?: unknown; message: string }): string {
  const parts: string[] = [];
  const p = i.path.map(String);
  for (let k = 0; k < p.length; k++) {
    if (p[k] === "rounds") parts.push(`Decision ${Number(p[++k]) + 1}`);
    else if (p[k] === "choices") parts.push(`option ${String.fromCharCode(65 + Number(p[++k]))}`);
    else if (p[k] === "endings") parts.push(`Ending ${Number(p[++k]) + 1}`);
    else if (p[k] === "effects") parts.push("effects");
    else if (FIELD[p[k]]) parts.push(FIELD[p[k]]);
  }
  const where = parts.join(", ") || "Your scenario";
  if (i.code === "too_small") return `${where}: ${p.at(-1) === "cast" ? "pick at least one character" : p.length > 1 && /^\d+$/.test(p.at(-1) ?? "") ? "add more" : "still needs writing"}.`;
  if (i.code === "too_big") return `${where}: too long or too many.`;
  return `${where}: ${i.message}`;
}

export interface DraftCheck {
  ok: boolean;
  problems: string[];
  scenario: DecisionScenario | null;
}

/** Everything a draft must pass before it can be submitted: shape, content rules and the scenario validator. */
export function checkDraft(raw: unknown, characters: Record<string, Character>, id?: string): DraftCheck {
  const parsed = DraftSchema.safeParse(raw);
  if (!parsed.success) {
    const problems = parsed.error.issues.slice(0, 8).map(friendly);
    return { ok: false, problems, scenario: null };
  }
  const d = parsed.data;
  const problems: string[] = [];
  for (const c of d.cast) if (!characters[c]) problems.push(`Unknown character: ${c}`);
  const all = [d.title, d.tagline, d.hook, d.objective, ...d.rounds.flatMap((r) => [r.headline, r.body, ...r.choices.flatMap((c) => [c.label, c.detail, c.result, c.later?.headline ?? "", c.later?.text ?? ""])]), ...d.endings.flatMap((e) => [e.title, e.splash, e.body])];
  problems.push(...moderate(all.join("\n")));
  if (problems.length) return { ok: false, problems, scenario: null };
  const scenario = draftToScenario(d, id);
  problems.push(...validateScenario(scenario, characters));
  return { ok: problems.length === 0, problems, scenario: problems.length ? null : scenario };
}
