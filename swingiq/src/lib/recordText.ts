import { footDownVerdict } from "@/engine/gap";
import { CLOCK_NOTE } from "@/engine/speeds";
import type { HitFrom, MetricKey, MetricValue } from "@/engine/types";

type Metrics = Partial<Record<MetricKey, MetricValue>>;

const speed = (label: string, m?: MetricValue) =>
  m && m.source !== "unavailable" && m.value !== null ? `${label} ${Math.round(m.value)}${m.plusMinus !== undefined ? ` ± ${Math.round(m.plusMinus)}` : ""} mph` : null;

/** The speeds on a results card. Each stands on its own: bat speed doesn't need exit velo. */
export function speedSummary(m: Metrics): string | null {
  return [speed("Exit velo", m.exitVelocity), speed("Bat", m.batSpeed)].filter(Boolean).join(" · ") || null;
}

/** A tee or a toss gets named; a pitched ball is the normal case and shows its pitch speed instead. */
export function hitFromLabel(from?: HitFrom): string | null {
  return from === "tee" ? "Off a tee" : from === "toss" ? "Side toss" : null;
}

/**
 * True when exit velo rests on a slo-mo setting picked by hand that nothing in the clip could check (no pitch falling
 * in to prove the clock, as off a tee). The number is only right if that setting is.
 */
export function slowMoUnchecked(m?: MetricValue): boolean {
  return !!m && m.source !== "unavailable" && m.value !== null && !!m.reason?.includes(CLOCK_NOTE);
}

/** "Every frame" only when it was. */
export function framesLabel(coverage?: number): string {
  if (coverage === undefined) return "Processed from video";
  return coverage >= 0.995 ? "Processed from video · every frame" : `Processed from video · ${Math.floor(coverage * 100)}% of frames`;
}

/** The bat to start on: the last one used that's still in the bag, or the only one there. */
export function lastBat(sessions: { startedAt: number; batId?: string | null }[], bats: { id: string }[]): string {
  const used = [...sessions].sort((a, b) => b.startedAt - a.startedAt).find((s) => s.batId && bats.some((b) => b.id === s.batId));
  return used?.batId ?? (bats.length === 1 ? bats[0].id : "");
}

/** Share of swings with the front foot down on time, from the swings whose ± range settles it. Null under three. */
export function onTimeShare(reads: { value: number; plusMinus?: number }[]): number | null {
  const called = reads.map((r) => footDownVerdict(r.value, r.plusMinus).verdict).filter((v) => v !== "close");
  return called.length < 3 ? null : Math.round((called.filter((v) => v === "window").length / called.length) * 100);
}
