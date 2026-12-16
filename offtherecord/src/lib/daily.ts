import { SCENARIOS } from "@/content/scenarios";
import { daySeed, pick } from "@/engine/rng";

export interface Daily {
  day: string;
  scenario: string;
  character?: string; // fixed for everyone, so results are comparable
  seed: number;
  headline: string;
}

export const today = (d = new Date()) => d.toISOString().slice(0, 10);

const HEADLINES: Record<string, string> = {
  "leader-swap": "Today's Crisis: Two leaders, one clerical error.",
  "iran-endgame": "Today's Crisis: The peace deal nobody expected.",
  "who-runs-the-world": "Today's Crisis: Nine names. One leak. Is it real?",
  "billionaire-power": "Today's Crisis: The billionaire power struggle.",
  "missing-trillion": "Today's Crisis: One trillion, gone overnight.",
  "last-billionaire": "Today's Crisis: Last billionaire standing.",
  "ai-arms-race": "Today's Crisis: The machine asks for more.",
  "ai-knows-too-much": "Today's Crisis: The AI that knows too much.",
};

/** Everyone gets the same scenario, character and seed on the same UTC day. An admin override wins. */
export function dailyFor(day: string, override?: { scenario: string; character?: string | null; headline?: string | null } | null): Daily {
  const seed = daySeed(day);
  const n = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
  const s = (override && SCENARIOS.find((x) => x.id === override.scenario)) || SCENARIOS[n % SCENARIOS.length];
  const character = s.mode === "conspiracy" ? undefined : override?.character && s.cast.includes(override.character) ? override.character : pick(seed, "daily-char", s.cast);
  return { day, scenario: s.id, character, seed, headline: override?.headline || HEADLINES[s.id] || `Today's Crisis: ${s.title}` };
}
