import type { Scenario } from "@/engine/types";
import { iranEndgame } from "./iran-endgame";
import { aiArmsRace } from "./ai-arms-race";
import { billionairePower } from "./billionaire-power";
import { whoRunsTheWorld } from "./who-runs-the-world";
import { missingTrillion } from "./missing-trillion";
import { aiKnowsTooMuch } from "./ai-knows-too-much";
import { leaderSwap } from "./leader-swap";
import { lastBillionaire } from "./last-billionaire";

/** The built-in library. Published scenarios from the database (when connected) override these by id. */
export const SCENARIOS: Scenario[] = [
  leaderSwap,
  iranEndgame,
  whoRunsTheWorld,
  billionairePower,
  missingTrillion,
  lastBillionaire,
  aiArmsRace,
  aiKnowsTooMuch,
];

export const SCENARIO_MAP: Record<string, Scenario> = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));
