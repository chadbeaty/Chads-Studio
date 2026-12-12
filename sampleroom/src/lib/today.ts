import { dailyConcepts } from "./content";
import { nicheNumbers } from "./economics";
import { verdictFor, type Verdict } from "./verdict";
import type { Concept, Niche, Workspace } from "./types";

/** Niches that should be posting every day. */
export const postingNiches = (w: Workspace) => w.niches.filter((n) => n.stage === "listing" || n.stage === "live" || n.stage === "scaling");

/** The day's concepts for one niche: anything already saved for that day, plus the generated set. */
export function conceptsForDay(w: Workspace, niche: Niche, day: string): Concept[] {
  const saved = w.concepts.filter((c) => c.nicheId === niche.id && c.day === day);
  const savedIds = new Set(saved.map((c) => c.id));
  const generated = dailyConcepts({
    niche,
    baseline: w.baselines.find((b) => b.id === niche.baselineId),
    brand: w.brands.find((b) => b.nicheId === niche.id),
    day,
    count: w.settings.conceptsPerDay,
    history: w.concepts,
  }).filter((c) => !savedIds.has(c.id));
  return [...saved, ...generated].sort((a, b) => a.id.localeCompare(b.id));
}

export type Task = { id: string; kind: "post" | "supplier" | "sample" | "results" | "decide" | "setup"; title: string; detail: string; href: string };

export function todayTasks(w: Workspace, day: string): { tasks: Task[]; verdicts: { niche: Niche; verdict: Verdict }[] } {
  const tasks: Task[] = [];
  const nicheName = (id: string | null) => w.niches.find((n) => n.id === id)?.name ?? "baseline";

  for (const n of postingNiches(w)) {
    const list = conceptsForDay(w, n, day);
    const left = list.filter((c) => c.status === "idea" || c.status === "filmed").length;
    if (left > 0) tasks.push({ id: `post-${n.id}`, kind: "post", title: `Post for ${n.name}`, detail: `${left} of ${list.length} concepts still to film or post today.`, href: `/studio?niche=${n.id}` });
  }

  for (const q of w.quotes) {
    const s = w.suppliers.find((x) => x.id === q.supplierId);
    if ((q.status === "asking" || q.status === "negotiating") && q.followUpOn && q.followUpOn <= day) {
      tasks.push({ id: `sup-${q.id}`, kind: "supplier", title: `Chase ${s?.name ?? "supplier"}`, detail: `Quote for ${nicheName(q.nicheId)}: follow-up was due ${q.followUpOn}.`, href: `/sourcing/${q.supplierId}?quote=${q.id}` });
    }
    if (q.sample === "requested" || q.sample === "paid" || q.sample === "shipped") {
      tasks.push({ id: `smp-${q.id}`, kind: "sample", title: `Sample ${q.sample}: ${s?.name ?? "supplier"}`, detail: `For ${nicheName(q.nicheId)}. Mark it received when it lands, then approve or reject.`, href: `/sourcing/${q.supplierId}?quote=${q.id}` });
    }
  }

  const twoDaysAgo = new Date(Date.parse(day) - 2 * 86_400_000).toISOString().slice(0, 10);
  const missing = w.concepts.filter((c) => c.status === "posted" && !c.metrics && (c.postedOn ?? c.day) <= twoDaysAgo);
  if (missing.length) tasks.push({ id: "results", kind: "results", title: `Log results for ${missing.length} video${missing.length === 1 ? "" : "s"}`, detail: "Views, link clicks and orders, so the next concepts lean toward what sells.", href: "/studio?view=posted" });

  for (const n of w.niches) {
    if (n.stage === "idea" && !n.saturation) tasks.push({ id: `sat-${n.id}`, kind: "setup", title: `Check how crowded "${n.name}" is`, detail: "Search for this niche version and log what you see before sourcing it.", href: `/products/${n.baselineId}?niche=${n.id}` });
    if (n.stage === "sourcing" && !w.quotes.some((q) => q.nicheId === n.id)) tasks.push({ id: `src-${n.id}`, kind: "setup", title: `Get quotes for ${n.name}`, detail: "Ask 2–3 suppliers about the custom version and its MOQ.", href: `/sourcing?niche=${n.id}` });
  }

  const verdicts = w.niches
    .filter((n) => n.stage === "live" || n.stage === "scaling")
    .map((n) => ({ niche: n, verdict: verdictFor(n, nicheNumbers(n, w, w.settings, day), w.settings) }));
  for (const v of verdicts) {
    if (v.verdict.kind !== "testing") tasks.push({ id: `dec-${v.niche.id}`, kind: "decide", title: `${v.verdict.label}: ${v.niche.name}`, detail: v.verdict.why, href: `/numbers?niche=${v.niche.id}` });
  }
  return { tasks, verdicts };
}
