import type { Effect } from "@/engine/types";

/** Shorthand for writers: fx({ deal: 15, escalation: -8 }) → [{ stat: "deal", delta: 15 }, …]. */
export const fx = (o: Record<string, number>): Effect[] => Object.entries(o).map(([stat, delta]) => ({ stat, delta }));

export const SATIRE =
  "Satire. A fictional what-if with fictionalised versions of public figures. Not a prediction, not real events, not real statements.";
export const FICTION =
  "Fiction. Every person, company, document and piece of evidence in this case is invented. Any resemblance to real people is unintended.";
