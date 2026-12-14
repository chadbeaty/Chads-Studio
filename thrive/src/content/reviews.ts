import type { ReviewRecord } from "./types";

/*
  Independent expert review records. An activity only earns the THRIVE EVIDENCE REVIEWED seal when it has an
  "approved" record here from a qualified reviewer (docs/REVIEW.md), and meets the evidence rules in
  src/lib/evidence.ts.

  This list is intentionally empty: no independent professional has reviewed the library yet. Do not add records
  without a real, signed review. Never invent a reviewer.
*/
export const REVIEWS: ReviewRecord[] = [];
