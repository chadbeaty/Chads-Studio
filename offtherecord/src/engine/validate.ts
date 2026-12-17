// Content validator: run on every built-in scenario in tests, and on every scenario saved in the admin or
// submitted by a player, so broken content can never reach the engine.

import { refs } from "./cond";
import type { Character, Cond, DecisionScenario, CaseScenario, Scenario } from "./types";

export function validateScenario(s: Scenario, characters: Record<string, Character>): string[] {
  const errs: string[] = [];
  if (!/^[a-z0-9-]{3,60}$/.test(s.id ?? "")) errs.push("id must be 3–60 lowercase letters, numbers or dashes");
  if (!s.title?.trim()) errs.push("title is required");
  if (!s.hook?.trim()) errs.push("hook is required");
  if (s.mode === "conspiracy") errs.push(...validateCase(s));
  else if (s.mode === "whatif" || s.mode === "chaos") errs.push(...validateDecision(s, characters));
  else errs.push("mode must be whatif, chaos or conspiracy");
  return errs;
}

function validateDecision(s: DecisionScenario, characters: Record<string, Character>): string[] {
  const errs: string[] = [];
  const stats = new Set((s.stats ?? []).map((d) => d.key));
  const events = new Set((s.events ?? []).map((e) => e.id));
  const actors = new Set((s.actors ?? []).map((a) => a.id));
  const fires = new Set((s.events ?? []).filter((e) => e.fire).map((e) => e.id));
  const checkSway = (sw: Record<string, number> | undefined, where: string) => {
    for (const [k, v] of Object.entries(sw ?? {})) {
      if (!actors.has(k)) errs.push(`${where}: unknown actor ${k}`);
      if (Math.abs(v) > 40) errs.push(`${where}: sway must be between -40 and 40`);
    }
  };
  for (const a of s.actors ?? []) {
    if (!a.countries?.length) errs.push(`actor ${a.id} needs at least one country`);
    if (a.start < 0 || a.start > 100) errs.push(`actor ${a.id} must start between 0 and 100`);
    for (const k of Object.keys(a.cares ?? {})) if (!stats.has(k)) errs.push(`actor ${a.id}: unknown stat ${k}`);
    if (a.leader && !characters[a.leader]) errs.push(`actor ${a.id}: unknown leader ${a.leader}`);
  }
  if (s.theater && (s.theater.length !== 4 || s.theater[2] <= 0 || s.theater[3] <= 0)) errs.push("theater must be [x, y, width, height]");
  if (s.timer !== undefined && (s.timer < 5 || s.timer > 60)) errs.push("timer must be 5–60 seconds");
  if (s.timer !== undefined && !s.freeze) errs.push("a scenario with a timer needs freeze fallout");
  for (const e of s.freeze?.effects ?? []) if (!stats.has(e.stat)) errs.push(`freeze: unknown stat ${e.stat}`);
  for (const f of s.fires ?? []) if (!fires.has(f)) errs.push(`starting fire ${f} is not an event with fire`);
  if (stats.size < 3) errs.push("needs at least 3 stats");
  for (const d of s.stats ?? []) if (d.start < 0 || d.start > 100) errs.push(`stat ${d.key} must start between 0 and 100`);
  if (!s.cast?.length) errs.push("cast must list at least one character");
  for (const c of s.cast ?? []) if (!characters[c]) errs.push(`unknown character ${c} in cast`);
  for (const [k, v] of Object.entries(s.counterpart ?? {})) {
    if (k !== "*" && !characters[k]) errs.push(`counterpart key ${k} is not a character`);
    if (!characters[v]) errs.push(`counterpart ${v} is not a character`);
  }
  if (!s.counterpart?.["*"]) errs.push("counterpart needs a default (*)");
  const rounds = s.rounds ?? [];
  if (rounds.length < 3 || rounds.length > 5) errs.push("needs 3–5 rounds");
  const roundIds = new Set<string>();
  const choiceIds = new Set<string>();
  const checkCond = (c: Cond | undefined, where: string) => {
    const r = refs(c, { stats: [], flags: [], chose: [], chars: [], actors: [], fires: [] });
    for (const a of r.actors ?? []) if (!actors.has(a)) errs.push(`${where}: unknown actor ${a}`);
    for (const f of r.fires ?? []) if (!fires.has(f)) errs.push(`${where}: unknown fire ${f}`);
    for (const st of r.stats) if (!stats.has(st)) errs.push(`${where}: unknown stat ${st}`);
    for (const ch of r.chars) if (!characters[ch]) errs.push(`${where}: unknown character ${ch}`);
    for (const x of r.chose) if (!/^[\w-]+\.[\w-]+$/.test(x)) errs.push(`${where}: 'chose' must be round.choice`);
  };
  for (const r of rounds) {
    if (roundIds.has(r.id)) errs.push(`duplicate round ${r.id}`);
    roundIds.add(r.id);
    if (!r.beats?.length) errs.push(`round ${r.id} has no beats`);
    if (r.beats?.length && r.beats[r.beats.length - 1].when) errs.push(`round ${r.id}: the last beat must have no condition (fallback)`);
    for (const b of r.beats ?? []) {
      checkCond(b.when, `${r.id}/${b.id}`);
      if (b.choices.length < 2 || b.choices.length > 4) errs.push(`${r.id}/${b.id} needs 2–4 choices`);
      if (b.choices.filter((c) => !c.requires).length < 2) errs.push(`${r.id}/${b.id} needs at least 2 options open to everyone`);
      const ids = new Set<string>();
      for (const c of b.choices) {
        if (ids.has(c.id)) errs.push(`${r.id}/${b.id}: duplicate choice ${c.id}`);
        ids.add(c.id);
        choiceIds.add(`${r.id}.${c.id}`);
        if (!c.label?.trim() || !c.result?.trim()) errs.push(`${r.id}.${c.id}: label and result are required`);
        for (const e of c.effects) {
          if (!stats.has(e.stat)) errs.push(`${r.id}.${c.id}: unknown stat ${e.stat}`);
          if (Math.abs(e.delta) > 40) errs.push(`${r.id}.${c.id}: effects must be between -40 and 40`);
        }
        for (const sc of c.schedule ?? []) {
          if (!events.has(sc.event)) errs.push(`${r.id}.${c.id}: unknown event ${sc.event}`);
          if (sc.in < 1) errs.push(`${r.id}.${c.id}: schedule.in must be at least 1`);
        }
        checkCond(c.requires, `${r.id}.${c.id}`);
        checkSway(c.sway, `${r.id}.${c.id}`);
        for (const f of c.douse ?? []) if (!fires.has(f)) errs.push(`${r.id}.${c.id}: douses unknown fire ${f}`);
        if (c.odds) {
          if (!(c.odds.base > 0 && c.odds.base < 1)) errs.push(`${r.id}.${c.id}: odds.base must be between 0 and 1`);
          if (!c.odds.fail?.result?.trim()) errs.push(`${r.id}.${c.id}: a risky move needs a fail result`);
          for (const e of c.odds.fail?.effects ?? []) if (!stats.has(e.stat)) errs.push(`${r.id}.${c.id}: fail has unknown stat ${e.stat}`);
          checkSway(c.odds.fail?.sway, `${r.id}.${c.id} fail`);
        }
        if (c.id === "__freeze") errs.push(`${r.id}: __freeze is reserved`);
      }
    }
  }
  for (const e of s.events ?? []) {
    checkCond(e.when, `event ${e.id}`);
    for (const x of e.effects) if (!stats.has(x.stat)) errs.push(`event ${e.id}: unknown stat ${x.stat}`);
    for (const x of e.fire?.penalty ?? []) if (!stats.has(x.stat)) errs.push(`fire ${e.id}: unknown stat ${x.stat}`);
    checkSway(e.sway, `event ${e.id}`);
    if (e.actor && !actors.has(e.actor)) errs.push(`event ${e.id}: unknown actor ${e.actor}`);
  }
  for (const r of s.reactions ?? []) {
    if (!actors.has(r.actor)) errs.push(`reaction ${r.id}: unknown actor ${r.actor}`);
    checkCond(r.when, `reaction ${r.id}`);
    for (const x of r.effects) if (!stats.has(x.stat)) errs.push(`reaction ${r.id}: unknown stat ${x.stat}`);
    checkSway(r.sway, `reaction ${r.id}`);
  }
  for (const w of s.wildcards ?? []) if (!events.has(w)) errs.push(`unknown wildcard ${w}`);
  const endings = s.endings ?? [];
  if (endings.length < 3) errs.push("needs at least 3 endings");
  if (endings.length && endings[endings.length - 1].when) errs.push("the last ending must have no condition (fallback)");
  for (const e of endings) checkCond(e.when, `ending ${e.id}`);
  for (const x of s.secrets ?? []) checkCond(x.when, `secret ${x.id}`);
  const allConds = [
    ...rounds.flatMap((r) => r.beats.flatMap((b) => [b.when, ...b.choices.map((c) => c.requires)])),
    ...(s.events ?? []).map((e) => e.when),
    ...endings.map((e) => e.when),
    ...(s.secrets ?? []).map((x) => x.when),
    ...(s.reactions ?? []).map((x) => x.when),
  ];
  for (const c of allConds) for (const x of refs(c, { stats: [], flags: [], chose: [], chars: [] }).chose) if (!choiceIds.has(x)) errs.push(`condition refers to unknown choice ${x}`);
  if (s.mode === "chaos" && !(s.stats ?? []).some((d) => d.tags?.includes("chaos"))) errs.push("chaos scenarios need a stat tagged chaos");
  return errs;
}

function validateCase(c: CaseScenario): string[] {
  const errs: string[] = [];
  const ev = new Set((c.evidence ?? []).map((e) => e.id));
  const theories = new Set((c.theories ?? []).map((t) => t.id));
  const people = new Set((c.people ?? []).map((p) => p.id));
  if (ev.size !== (c.evidence ?? []).length) errs.push("duplicate evidence ids");
  if ((c.theories ?? []).length < 2) errs.push("needs at least 2 theories");
  if (!c.evidence?.some((e) => e.start)) errs.push("at least one piece of evidence must be on the table at the start");
  if (!(c.budget >= 3 && c.budget <= 12)) errs.push("budget must be 3–12 actions");
  for (const e of c.evidence ?? []) for (const t of [...e.supports, ...(e.undermines ?? [])]) if (!theories.has(t)) errs.push(`evidence ${e.id}: unknown theory ${t}`);
  for (const l of c.leads ?? []) for (const id of [...l.reveals, ...(l.requires ?? [])]) if (!ev.has(id)) errs.push(`lead ${l.id}: unknown evidence ${id}`);
  for (const p of c.people ?? []) for (const q of p.questions) for (const id of [...(q.reveals ?? []), ...(q.requires ?? [])]) if (!ev.has(id)) errs.push(`question ${p.id}.${q.id}: unknown evidence ${id}`);
  for (const k of c.links ?? []) {
    if (!ev.has(k.a) || !ev.has(k.b)) errs.push(`link ${k.a}–${k.b}: unknown evidence`);
    for (const t of k.supports ?? []) if (!theories.has(t)) errs.push(`link ${k.a}–${k.b}: unknown theory ${t}`);
  }
  for (const t of c.theories ?? []) if (t.suspect && !people.has(t.suspect)) errs.push(`theory ${t.id}: unknown suspect ${t.suspect}`);
  const endings = c.endings ?? [];
  if (endings.length < 3) errs.push("needs at least 3 endings");
  if (endings.length && Object.keys(endings[endings.length - 1].when ?? {}).length) errs.push("the last ending must have no condition (fallback)");
  for (const e of endings) for (const t of e.when?.theory ?? []) if (!theories.has(t)) errs.push(`ending ${e.id}: unknown theory ${t}`);
  // Every piece of evidence must be reachable.
  const reachable = new Set(c.evidence.filter((e) => e.start).map((e) => e.id));
  let grew = true;
  while (grew) {
    grew = false;
    const sources = [
      ...c.leads.map((l) => ({ req: l.requires ?? [], rev: l.reveals })),
      ...c.people.flatMap((p) => p.questions.map((q) => ({ req: q.requires ?? [], rev: q.reveals ?? [] }))),
      ...c.links.map((l) => ({ req: [l.a, l.b], rev: l.reveals ?? [] })),
    ];
    for (const s of sources)
      if (s.req.every((r) => reachable.has(r)))
        for (const r of s.rev)
          if (!reachable.has(r)) {
            reachable.add(r);
            grew = true;
          }
  }
  for (const id of ev) if (!reachable.has(id)) errs.push(`evidence ${id} can never be found`);
  return errs;
}
