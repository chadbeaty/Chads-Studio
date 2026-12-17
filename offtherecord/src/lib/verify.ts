// Server-side score check. A finished game arrives as the player's moves only; the server replays it with the same
// deterministic engine and keeps the ending, score and tags it computes itself. Nothing the phone claims about the
// outcome is trusted. Shared with the client so both compute tags the same way.

import { z } from "zod";
import { replayCase } from "@/engine/case";
import { replay, type Result, type SimState } from "@/engine/sim";
import { isCase, type Character, type DecisionScenario, type Scenario } from "@/engine/types";
import type { Daily } from "./daily";
import type { RunTag } from "./types";

const id = z.string().min(1).max(64);

export const RunSchema = z.object({
  id: z.string().uuid(),
  scenario: id,
  mode: z.enum(["whatif", "conspiracy", "chaos"]),
  character: id.optional(),
  seed: z.number().int().min(0).max(2 ** 32),
  picks: z.array(z.object({ choice: id, offRecord: z.boolean().optional(), ability: z.boolean().optional(), intel: z.boolean().optional() })).max(8).optional(),
  actions: z
    .array(
      z.union([
        z.object({ type: z.literal("lead"), id }),
        z.object({ type: z.literal("ask"), person: id, q: id }),
        z.object({ type: z.literal("verify"), id }),
        z.object({ type: z.literal("link"), a: id, b: id }),
      ]),
    )
    .max(120)
    .optional(),
  accusation: z.object({ theory: id, exhibits: z.array(id).min(1).max(3) }).optional(),
  ending: id,
  score: z.number().int().min(0).max(100_000),
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  predictions: z.array(z.object({ round: z.number().int().min(0).max(7), guess: id })).max(8).optional(),
});
export type SubmittedRun = z.infer<typeof RunSchema>;

export function decisionTags(scenario: DecisionScenario, s: SimState, r: Result): RunTag[] {
  const tags: RunTag[] = [];
  if (s.log.some((l) => l.butterfly && l.kind === "event")) tags.push("butterfly");
  if (s.leaked) tags.push("leaked");
  if (s.log.some((l) => l.kind === "buried")) tags.push("buried");
  if (s.abilityUsed) tags.push("ability");
  const chaosKey = scenario.stats.find((d) => d.tags?.includes("chaos"))?.key;
  if (scenario.mode === "chaos" && chaosKey && s.stats[chaosKey] >= 90) tags.push("maxchaos");
  if (r.secret?.done) tags.push("secret");
  return tags;
}

export type Verified =
  | { ok: true; ending: string; tone: string; splash: string; score: number; tags: RunTag[] }
  | { ok: false; reason: string };

/**
 * Replays a submitted run. `dailyFor` gives the Daily Crisis for a day (with any admin override); `today` is the
 * server's UTC date. A daily run must be for today or yesterday (time zones) and match that day's setup exactly.
 */
export function verifyRun(run: SubmittedRun, scenarios: Scenario[], characters: Record<string, Character>, dailyFor: (day: string) => Daily, today: string): Verified {
  const scenario = scenarios.find((s) => s.id === run.scenario);
  if (!scenario) return { ok: false, reason: "Unknown scenario" };
  if (scenario.mode !== run.mode) return { ok: false, reason: "Mode doesn't match" };

  if (run.day) {
    const yesterday = new Date(Date.parse(`${today}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
    if (run.day !== today && run.day !== yesterday) return { ok: false, reason: "That Daily Crisis is closed" };
    const d = dailyFor(run.day);
    if (d.scenario !== run.scenario) return { ok: false, reason: "Not that day's crisis" };
    if (!isCase(scenario) && (d.character !== run.character || d.seed !== run.seed)) return { ok: false, reason: "Not that day's setup" };
  }

  try {
    if (isCase(scenario)) {
      if (!run.actions || !run.accusation) return { ok: false, reason: "Missing moves" };
      const { result } = replayCase(scenario, run.actions, run.accusation);
      if (result.ending.id !== run.ending || result.score !== run.score) return { ok: false, reason: "Score doesn't match the moves" };
      const tags: RunTag[] = result.ending.id === scenario.endings[0].id ? ["solved"] : [];
      return { ok: true, ending: result.ending.id, tone: result.ending.tone, splash: result.ending.splash, score: result.score, tags };
    }
    if (!run.character || !run.picks || !scenario.cast.includes(run.character) || !characters[run.character]) return { ok: false, reason: "Missing character or moves" };
    const { state, result } = replay({ scenario, characters }, run.character, run.seed, run.picks);
    if (result.ending.id !== run.ending || result.score !== run.score) return { ok: false, reason: "Score doesn't match the moves" };
    return { ok: true, ending: result.ending.id, tone: result.ending.tone, splash: result.ending.splash, score: result.score, tags: decisionTags(scenario, state, result) };
  } catch (e) {
    return { ok: false, reason: e instanceof Error ? e.message : "Couldn't replay" };
  }
}
