import { CHARACTER_MAP } from "@/content/characters";
import { SCENARIO_MAP } from "@/content/scenarios";
import { counterpartFor } from "@/engine/sim";
import { isCase } from "@/engine/types";

/** Reads a shared result from the link. Only ids and a number come from the URL; all text comes from our content. */
export function sharedResult(scenarioId: string, endingId: string, q: { s?: string; c?: string; d?: string }) {
  const s = SCENARIO_MAP[scenarioId];
  if (!s) return null;
  const e = (s.endings as { id: string; title: string; splash: string; tone: string }[]).find((x) => x.id === endingId);
  if (!e) return null;
  const score = Math.max(0, Math.min(99_999, Number.parseInt(q.s ?? "", 10) || 0));
  const character = !isCase(s) && q.c && s.cast.includes(q.c) ? CHARACTER_MAP[q.c] : null;
  const them = character && !isCase(s) ? CHARACTER_MAP[counterpartFor(s, character.id)] : null;
  const fill = (t: string) => t.replaceAll("{me}", character?.short ?? "You").replaceAll("{meFull}", character?.name ?? "You").replaceAll("{them}", them?.short ?? "your rival").replaceAll("{themFull}", them?.name ?? "your rival");
  const day = q.d && /^\d{4}-\d{2}-\d{2}$/.test(q.d) ? q.d : undefined;
  return { scenario: s, ending: { ...e, title: fill(e.title), splash: fill(e.splash) }, score, character, day };
}
