import type { Baseline, Brand, Concept, Niche } from "./types";

/*
  Daily video concepts without any AI call. A library of short-form formats and hook patterns is filled in with
  the niche's own details (who, their problem, what you changed). Each day's set mixes:
    - "lean in": formats and hooks that have earned the most ORDERS per 1,000 views on this account so far
    - "try new": formats and hooks this account hasn't tested yet
  and avoids anything used for the same niche in the last 14 days. Same niche + same day = same set (repeatable).
  Formats are generic short-form structures, not anyone's script.
*/

export type Format = {
  id: string;
  name: string;
  angle: string;
  lengthSec: number;
  firstFrame: string;
  beats: string[];
  cta: string;
};

export const FORMATS: Format[] = [
  {
    id: "pov-demo",
    name: "POV: the moment it helps",
    angle: "Problem solved in real life",
    lengthSec: 12,
    firstFrame: "Hands mid-task, mid-problem: {pain}",
    beats: ["On-screen: 'POV: you're one of the {niche} and {pain}'", "Reach for the {product} and use it in one move", "Close-up on what's different ({custom}) doing its job", "Back to the task, calm"],
    cta: "Link's in my bio if you're one of us",
  },
  {
    id: "made-for-us",
    name: "Finally made for us",
    angle: "Identity: built for this niche",
    lengthSec: 15,
    firstFrame: "The {product} held up next to a generic one",
    beats: ["Generic one: show why it doesn't fit {niche}", "Swap to yours: point at the {custom}", "Use it the way only {niche} would", "End on the product in its natural spot"],
    cta: "Made for {niche}. Link in bio",
  },
  {
    id: "three-two-one",
    name: "3 reasons, 2 details, 1 surprise",
    angle: "Fast list",
    lengthSec: 18,
    firstFrame: "Three fingers up over the product",
    beats: ["3 reasons {niche} need it (one line each, fast cuts)", "2 details people miss, including the {custom}", "1 surprise use nobody expects", "Freeze on the product"],
    cta: "Which one sold you? Link in bio",
  },
  {
    id: "problem-fix",
    name: "The annoying thing, then the fix",
    angle: "Problem / solution",
    lengthSec: 14,
    firstFrame: "The mess or failure, filmed tight",
    beats: ["Show the {pain} problem for real, no talking", "Text: 'there's a fix for this'", "The {product} solving it in one take", "Side by side: before and after"],
    cta: "Get yours from the link in bio",
  },
  {
    id: "gift",
    name: "Gift for someone in the niche",
    angle: "Gift",
    lengthSec: 13,
    firstFrame: "Wrapped box with a tag that names the niche",
    beats: ["'If you know someone who's into this…'", "Unwrap, reveal the {custom}", "Their reaction or the first use", "Text: 'they'll actually use it'"],
    cta: "Send this to them, link in bio",
  },
  {
    id: "comment-reply",
    name: "Answering a real comment",
    angle: "Objection handling",
    lengthSec: 20,
    firstFrame: "A real comment on screen (only real comments, never invented)",
    beats: ["Read the question or doubt out loud", "Show the answer with the product, not words", "Prove the {custom} with a quick test", "Thank them"],
    cta: "Ask me anything below, link in bio",
  },
  {
    id: "packing-order",
    name: "Packing an order",
    angle: "Behind the scenes / social proof",
    lengthSec: 16,
    firstFrame: "Overhead: empty box, the product, a packing slip",
    beats: ["Pack it slowly, satisfying sounds", "Add the niche insert card, show it", "Seal and label", "Text: 'heading to another one of the {niche}'"],
    cta: "Yours could be next, link in bio",
  },
  {
    id: "generic-vs-ours",
    name: "Generic vs. ours",
    angle: "Comparison",
    lengthSec: 15,
    firstFrame: "Split screen, generic left, yours right",
    beats: ["Same test on both", "Generic fails at the thing {niche} care about", "Yours passes thanks to the {custom}", "Hold on the winner"],
    cta: "Only one of these is made for {niche}. Link in bio",
  },
  {
    id: "day-in-life",
    name: "Where it fits in my day",
    angle: "Routine / lifestyle",
    lengthSec: 20,
    firstFrame: "Morning setup of a {niche} day",
    beats: ["Three quick moments from a real day", "The {product} shows up where it helps", "One close-up of the {custom}", "End of day, it's still there"],
    cta: "Part of the kit now. Link in bio",
  },
  {
    id: "myth",
    name: "Advice the niche keeps hearing",
    angle: "Myth / opinion",
    lengthSec: 17,
    firstFrame: "Text: 'stop doing this' over the old way",
    beats: ["Say the common belief", "Show why it fails", "Show the better way with the product", "One-line takeaway"],
    cta: "Agree? Link in bio for the one I use",
  },
  {
    id: "satisfying-loop",
    name: "Satisfying loop",
    angle: "Sensory / loop",
    lengthSec: 8,
    firstFrame: "Extreme close-up of the {custom} in motion",
    beats: ["One clean action that ends where it started", "No talking, natural sound", "Cut so it loops"],
    cta: "Link in bio",
  },
  {
    id: "made-it",
    name: "Why I made this",
    angle: "Founder story",
    lengthSec: 25,
    firstFrame: "You holding the product, looking at camera",
    beats: ["'I'm one of the {niche} and I got tired of {pain}'", "Show the generic version that let you down", "Show the sample and what you changed: the {custom}", "Show the finished one in use"],
    cta: "If you get it, you get it. Link in bio",
  },
  {
    id: "test",
    name: "Putting it to the test",
    angle: "Proof / durability",
    lengthSec: 14,
    firstFrame: "Text: 'will it survive this?'",
    beats: ["Set up a real-world test {niche} would care about", "Run it, no cuts", "Show the result honestly", "Text with the result"],
    cta: "Passed. Link in bio",
  },
  {
    id: "starter-kit",
    name: "Starter kit for beginners",
    angle: "Beginner / bundle",
    lengthSec: 18,
    firstFrame: "Flat lay of a beginner kit with the product in the middle",
    beats: ["'If you're just starting out…'", "Name each item in two words", "Spend longest on yours and its {custom}", "Pack it all up"],
    cta: "The one in the middle is in my bio",
  },
];

export type HookPattern = { id: string; style: string; text: string };

export const HOOKS: HookPattern[] = [
  { id: "only-niche", style: "Call-out", text: "Only {niche} will understand why this exists" },
  { id: "if-you", style: "Call-out", text: "If you're one of the {niche}, stop scrolling for 10 seconds" },
  { id: "nobody-made", style: "Gap", text: "Nobody made one of these for {niche}, so I did" },
  { id: "tired-of", style: "Pain", text: "Tired of {pain}? Watch this" },
  { id: "worst-part", style: "Pain", text: "The worst part about being one of the {niche}: {pain}" },
  { id: "didnt-know", style: "Curiosity", text: "I didn't know I needed this until it fixed {pain}" },
  { id: "small-thing", style: "Curiosity", text: "The small detail that makes this one different" },
  { id: "watch-till", style: "Curiosity", text: "Watch what happens when I do this" },
  { id: "unpopular", style: "Opinion", text: "Unpopular opinion for {niche}: the generic one isn't good enough" },
  { id: "rate-it", style: "Question", text: "Would you use this? Be honest" },
  { id: "which-one", style: "Question", text: "Which one would you grab: left or right?" },
  { id: "gift-hard", style: "Gift", text: "The {niche} in your life is hard to shop for. Not anymore" },
  { id: "pov", style: "POV", text: "POV: you finally found one made for {niche}" },
  { id: "dont-buy", style: "Reverse", text: "Don't buy the generic one until you've seen this" },
  { id: "test-it", style: "Challenge", text: "I tried to break it so you don't have to" },
  { id: "three-reasons", style: "List", text: "3 reasons every one of the {niche} needs this" },
  { id: "packing", style: "Behind the scenes", text: "Packing an order for another one of the {niche}" },
  { id: "replied", style: "Reply", text: "Replying to a question I get every day" },
];

export const BASE_FORMAT = Object.fromEntries(FORMATS.map((f) => [f.id, f]));
export const BASE_HOOK = Object.fromEntries(HOOKS.map((h) => [h.id, h]));

export type Slots = { niche: string; pain: string; product: string; custom: string; brand: string };

export function slotsFor(niche: Niche, baseline: Baseline | undefined, brand: Brand | undefined): Slots {
  const lower = (s: string) => s.trim().replace(/\.$/, "");
  return {
    niche: lower(niche.audience || niche.name).toLowerCase(),
    pain: lower(niche.pain || "the usual problem").replace(/^./, (c) => c.toLowerCase()),
    // lower-case the first letter only, so "EVA case" stays "EVA case" mid-sentence
    product: lower(baseline?.name ?? "product").replace(/^([A-Z])(?![A-Z])/, (c) => c.toLowerCase()),
    custom: lower(niche.customization || "custom detail").replace(/^./, (c) => c.toLowerCase()),
    brand: brand?.name ?? "",
  };
}

export const fill = (t: string, s: Slots) =>
  t.replace(/\{(niche|pain|product|custom|brand)\}/g, (_, k: keyof Slots) => s[k] || "");

// Small seeded random so the same niche + day always gives the same set.
function seeded(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export type PatternStat = { key: string; posts: number; views: number; clicks: number; orders: number; ordersPer1k: number | null };

/** How each format (or hook) has performed on posted videos: orders per 1,000 views first. */
export function patternStats(concepts: Concept[], by: "formatId" | "hookId"): PatternStat[] {
  const map = new Map<string, PatternStat>();
  for (const c of concepts) {
    if (c.status !== "posted" || !c.metrics) continue;
    const key = c[by];
    const s = map.get(key) ?? { key, posts: 0, views: 0, clicks: 0, orders: 0, ordersPer1k: null };
    s.posts += 1;
    s.views += c.metrics.views;
    s.clicks += c.metrics.linkClicks;
    s.orders += c.metrics.orders;
    map.set(key, s);
  }
  return [...map.values()]
    .map((s) => ({ ...s, ordersPer1k: s.views > 0 ? Math.round((s.orders / s.views) * 1000 * 100) / 100 : null }))
    .sort((a, b) => (b.ordersPer1k ?? -1) - (a.ordersPer1k ?? -1) || b.clicks - a.clicks);
}

/** Score used to "lean in": orders per 1k views, with link clicks as a weaker tie-breaker, shrunk toward zero for few posts. */
function strength(s: PatternStat) {
  const per1k = s.views > 0 ? (s.orders / s.views) * 1000 + (s.clicks / s.views) * 100 * 0.2 : 0;
  return per1k * (s.posts / (s.posts + 2));
}

export type DailyPlanInput = {
  niche: Niche;
  baseline?: Baseline;
  brand?: Brand;
  day: string;
  count: number;
  history: Concept[]; // all concepts (any niche); used for learning and repeats
};

export function dailyConcepts({ niche, baseline, brand, day, count, history }: DailyPlanInput): Concept[] {
  const rand = seeded(`${niche.id}|${day}`);
  const slots = slotsFor(niche, baseline, brand);
  const mine = history.filter((c) => c.nicheId === niche.id);
  // Learn from this niche first; fall back to every niche on the same baseline product (shared formats).
  const siblings = history.filter((c) => c.nicheId !== niche.id);
  const learnFrom = mine.some((c) => c.status === "posted" && c.metrics) ? mine : siblings;

  const cutoff = Date.parse(day) - 14 * 86_400_000;
  const recent = mine.filter((c) => Date.parse(c.day) >= cutoff && c.day !== day && c.status !== "skipped");
  const recentPairs = new Set(recent.map((c) => `${c.formatId}|${c.hookId}`));
  const recentFormats = new Map<string, number>();
  for (const c of recent) recentFormats.set(c.formatId, (recentFormats.get(c.formatId) ?? 0) + 1);

  const fStats = new Map(patternStats(learnFrom, "formatId").map((s) => [s.key, s]));
  const hStats = new Map(patternStats(learnFrom, "hookId").map((s) => [s.key, s]));
  const tested = (m: Map<string, PatternStat>, k: string) => (m.get(k)?.posts ?? 0) > 0;

  const leanCount = fStats.size > 0 ? Math.round(count * 0.6) : 0;

  const pickWeighted = <T,>(items: T[], weight: (t: T) => number): T => {
    const ws = items.map((i) => Math.max(weight(i), 0.0001));
    let r = rand() * ws.reduce((a, b) => a + b, 0);
    for (let i = 0; i < items.length; i++) if ((r -= ws[i]) <= 0) return items[i];
    return items[items.length - 1];
  };

  const out: Concept[] = [];
  const usedToday = new Set<string>();
  const hooksToday = new Set<string>();
  const formatsToday = new Map<string, number>();

  for (let i = 0; i < count; i++) {
    const lean = i < leanCount;
    let pair: [Format, HookPattern] | null = null;
    for (let tries = 0; tries < 40 && !pair; tries++) {
      const f = pickWeighted(FORMATS, (x) => {
        const today = formatsToday.get(x.id) ?? 0;
        // Winners are meant to repeat (post more of what sells), so leaning in only avoids same-day repeats.
        if (lean) return (strength(fStats.get(x.id) ?? ({ posts: 0 } as PatternStat)) ** 2 + 0.001) / (1 + today * 1.5);
        const tired = 1 / (1 + (recentFormats.get(x.id) ?? 0) * 0.5 + today * 3);
        return (tested(fStats, x.id) ? 0.35 : 1) * tired;
      });
      const h = pickWeighted(HOOKS, (x) => {
        if (lean) return strength(hStats.get(x.id) ?? ({ posts: 0 } as PatternStat)) ** 2 + 0.002;
        return tested(hStats, x.id) ? 0.4 : 1;
      });
      const key = `${f.id}|${h.id}`;
      if (!usedToday.has(key) && !hooksToday.has(h.id) && (formatsToday.get(f.id) ?? 0) < 2 && (!recentPairs.has(key) || tries > 30)) pair = [f, h];
    }
    if (!pair) pair = [FORMATS[i % FORMATS.length], HOOKS[i % HOOKS.length]];
    const [f, h] = pair;
    usedToday.add(`${f.id}|${h.id}`);
    hooksToday.add(h.id);
    formatsToday.set(f.id, (formatsToday.get(f.id) ?? 0) + 1);
    out.push({
      id: `${niche.id}-${day}-${i}`,
      nicheId: niche.id,
      day,
      formatId: f.id,
      hookId: h.id,
      angle: lean ? `${f.angle} · leaning in (it has sold before)` : `${f.angle} · new test`,
      hook: fill(h.text, slots),
      beats: f.beats.map((b) => fill(b, slots)),
      firstFrame: fill(f.firstFrame, slots),
      onScreenText: fill(h.text, slots),
      cta: fill(f.cta, slots),
      lengthSec: f.lengthSec,
      source: "library",
      status: "idea",
      platform: null,
      postedUrl: "",
      postedOn: null,
      metrics: null,
    });
  }
  return out;
}
