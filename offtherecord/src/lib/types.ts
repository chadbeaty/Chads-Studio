import type { Accusation, CaseAction } from "@/engine/case";
import type { Move } from "@/engine/sim";
import type { Ending, Mode } from "@/engine/types";

/** One finished game, as kept on the device and (when signed in) on the server. */
export interface RunRecord {
  id: string;
  scenario: string;
  mode: Mode;
  character?: string;
  seed: number;
  picks?: Move[];
  actions?: CaseAction[];
  accusation?: Accusation;
  ending: string;
  tone: Ending["tone"];
  splash: string;
  score: number;
  day?: string; // set for a Daily Crisis run
  at: string; // ISO time
  tags: RunTag[];
  predictions?: { round: number; guess: string }[];
  verified?: boolean; // the server replayed it and agreed
}

export type RunTag = "butterfly" | "leaked" | "buried" | "ability" | "maxchaos" | "solved" | "secret" | "unpopular";
