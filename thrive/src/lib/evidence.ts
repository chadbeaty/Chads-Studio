import type { Activity, EvidenceClass, ReviewRecord, Source } from "@/content/types";
import { REVIEWS } from "@/content/reviews";
import { SOURCE_BY_ID } from "@/content/sources";

/*
  The THRIVE EVIDENCE REVIEWED standard, as code (policy in docs/EVIDENCE.md).

  An activity earns the seal only when ALL of these hold:
   1. Its evidence class is strong or moderate. (Emerging and expert-informed activities can still be in the app, clearly
      labeled, but never carry the seal.)
   2. Every cited source exists in the library and was checked within the last 24 months.
   3. At least one cited source supports a causal claim (a trial or a meta-analysis of trials) OR is authoritative
      guidance that recommends this kind of activity.
   4. A qualified, independent reviewer approved it (src/content/reviews.ts) within the last 24 months, after the
      activity's latest content change.

  The seal is our internal quality standard. It is not an endorsement by Harvard, the CDC, the AAP or anyone we cite.
*/

export const SEAL_NAME = "Thrive Evidence Reviewed";
export const REVIEW_VALID_MONTHS = 24;

export const EVIDENCE_LABEL: Record<EvidenceClass, { name: string; short: string; notches: number; explain: string }> = {
  strong: {
    name: "Strong evidence",
    short: "Strong",
    notches: 4,
    explain: "Supported by multiple high-quality studies or established guidance from authoritative bodies.",
  },
  moderate: {
    name: "Moderate evidence",
    short: "Moderate",
    notches: 3,
    explain: "Supported by relevant research with some limits, such as small trials or studies run in classrooms rather than homes.",
  },
  emerging: {
    name: "Emerging evidence",
    short: "Emerging",
    notches: 2,
    explain: "Promising research that needs more testing, often a single study or links that don't prove cause and effect.",
  },
  expert: {
    name: "Expert-informed",
    short: "Expert-informed",
    notches: 1,
    explain: "Age-appropriate with a sensible purpose, recommended by experts, but not directly tested for a specific outcome.",
  },
};

function monthsBetween(a: string, b: string): number {
  const da = new Date(`${a}T00:00:00Z`);
  const db = new Date(`${b}T00:00:00Z`);
  return (db.getUTCFullYear() - da.getUTCFullYear()) * 12 + (db.getUTCMonth() - da.getUTCMonth());
}

export type SealCheck = { ok: boolean; reasons: string[]; review?: ReviewRecord };

export function sealCheck(a: Activity, today: string, reviews: ReviewRecord[] = REVIEWS): SealCheck {
  const reasons: string[] = [];
  if (a.evidence.class !== "strong" && a.evidence.class !== "moderate") reasons.push("Evidence class is below moderate.");
  const sources = a.evidence.sources.map((id) => SOURCE_BY_ID[id]).filter(Boolean) as Source[];
  if (sources.length !== a.evidence.sources.length) reasons.push("A cited source is missing from the library.");
  if (sources.some((s) => monthsBetween(s.checked, today) > REVIEW_VALID_MONTHS)) reasons.push("A source hasn't been re-checked in 24 months.");
  if (!sources.some((s) => s.causal || s.kind === "guidance")) reasons.push("No trial, meta-analysis or authoritative guidance is cited.");
  const review = reviews
    .filter((r) => r.activityId === a.id && r.decision === "approved")
    .sort((x, y) => y.date.localeCompare(x.date))[0];
  if (!review) reasons.push("Not yet approved by an independent reviewer.");
  else {
    if (monthsBetween(review.date, today) > REVIEW_VALID_MONTHS) reasons.push("The review is more than 24 months old.");
    if (review.date < a.updated) reasons.push("The activity changed after it was reviewed.");
  }
  return { ok: reasons.length === 0, reasons, review };
}

export function hasSeal(a: Activity, today: string): boolean {
  return sealCheck(a, today).ok;
}

/** Activities eligible to be put in front of a reviewer for the seal (strong/moderate with traceable sources). */
export function sealCandidates(all: Activity[]): Activity[] {
  return all.filter((a) => a.evidence.class === "strong" || a.evidence.class === "moderate");
}
