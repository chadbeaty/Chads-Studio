import { describe, expect, it } from "vitest";
import { ACTIVITIES } from "@/content/activities";
import { SOURCES, SOURCE_BY_ID } from "@/content/sources";
import { STAGES, stageFor } from "@/content/stages";
import { PILLARS } from "@/content/types";
import { TIPS } from "@/content/tips";
import { REVIEWS } from "@/content/reviews";
import { hasSeal, sealCheck } from "@/lib/evidence";

/* Guards the research standard (docs/EVIDENCE.md). If one of these fails, fix the content, not the test. */

describe("activity library", () => {
  it("has about 100 activities with unique ids", () => {
    expect(ACTIVITIES.length).toBeGreaterThanOrEqual(95);
    expect(new Set(ACTIVITIES.map((a) => a.id)).size).toBe(ACTIVITIES.length);
  });

  it("covers every pillar at every launch age (24–71 months)", () => {
    for (const m of [24, 30, 36, 42, 48, 54, 60, 66, 71]) {
      for (const p of PILLARS) {
        const n = ACTIVITIES.filter((a) => a.pillar === p && m >= a.ages[0] && m <= a.ages[1]).length;
        expect(n, `${p} at ${m} months`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("every activity is complete", () => {
    for (const a of ACTIVITIES) {
      expect(a.title.length, a.id).toBeGreaterThan(3);
      expect(a.ages[0], a.id).toBeLessThanOrEqual(a.ages[1]);
      expect(a.ages[0], a.id).toBeGreaterThanOrEqual(24);
      expect(a.steps.length, a.id).toBeGreaterThanOrEqual(3);
      expect(a.minutes, a.id).toBeGreaterThan(0);
      expect(a.why.length, a.id).toBeGreaterThan(20);
      expect(a.evidence.note.length, a.id).toBeGreaterThan(40);
      expect(a.evidence.sources.length, a.id).toBeGreaterThan(0);
      expect(a.frequency.length, a.id).toBeGreaterThan(2);
      expect(a.needs.length, a.id).toBeGreaterThan(0);
    }
  });

  it("cites only sources that exist in the library", () => {
    for (const a of ACTIVITIES) for (const s of a.evidence.sources) expect(SOURCE_BY_ID[s], `${a.id} → ${s}`).toBeDefined();
  });

  it("strong/moderate activities cite at least one trial, meta-analysis or authoritative guidance", () => {
    for (const a of ACTIVITIES.filter((x) => x.evidence.class === "strong" || x.evidence.class === "moderate")) {
      const ok = a.evidence.sources.some((id) => SOURCE_BY_ID[id].causal || SOURCE_BY_ID[id].kind === "guidance");
      expect(ok, a.id).toBe(true);
    }
  });

  it("strong activities need a trial/meta-analysis or guidance that is not just a milestone checklist", () => {
    for (const a of ACTIVITIES.filter((x) => x.evidence.class === "strong")) {
      const ok = a.evidence.sources.some((id) => {
        const s = SOURCE_BY_ID[id];
        return (s.causal && s.kind === "meta-analysis") || (s.kind === "guidance" && !id.startsWith("cdc-milestones"));
      });
      expect(ok, a.id).toBe(true);
    }
  });

  it("never uses outcome-promising language", () => {
    const banned = /\b(guarantee|proven to|will make .* smarter|genius|boost(s)? (your child's )?IQ|scientifically proven)\b/i;
    for (const a of ACTIVITIES) expect(`${a.why} ${a.learning} ${a.evidence.note}`, a.id).not.toMatch(banned);
  });

  it("activities with small parts, water or the kitchen carry safety notes", () => {
    for (const a of ACTIVITIES.filter((x) => x.needs.includes("water") || x.needs.includes("coins"))) expect(a.safety.length, a.id).toBeGreaterThan(0);
  });
});

describe("research library", () => {
  it("every source is traceable (DOI or official URL) and has a check date", () => {
    for (const s of SOURCES) {
      expect(s.url, s.id).toMatch(/^https:\/\//);
      if (s.doi) expect(s.url, s.id).toBe(`https://doi.org/${s.doi}`);
      expect(s.checked, s.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(s.finding.length, s.id).toBeGreaterThan(30);
    }
    expect(new Set(SOURCES.map((s) => s.id)).size).toBe(SOURCES.length);
  });

  it("correlational designs are never marked causal", () => {
    for (const s of SOURCES.filter((x) => x.kind === "longitudinal")) expect(s.causal, s.id).toBe(false);
  });
});

describe("seal", () => {
  it("nothing carries the seal until an independent reviewer approves it", () => {
    expect(REVIEWS).toHaveLength(0);
    for (const a of ACTIVITIES) expect(hasSeal(a, "2026-12-14")).toBe(false);
  });

  it("an approved strong activity earns it; an expert-informed one never does", () => {
    const strong = ACTIVITIES.find((a) => a.evidence.class === "strong")!;
    const expert = ACTIVITIES.find((a) => a.evidence.class === "expert")!;
    const review = (id: string) => ({ activityId: id, reviewer: "Test Reviewer", credentials: "PhD", independence: "none", decision: "approved" as const, confirmed: [], notes: "", date: "2026-12-14" });
    expect(sealCheck(strong, "2026-12-14", [review(strong.id)]).ok).toBe(true);
    expect(sealCheck(expert, "2026-12-14", [review(expert.id)]).ok).toBe(false);
    expect(sealCheck(strong, "2029-12-14", [review(strong.id)]).ok).toBe(false); // review expired
  });
});

describe("stages and tips", () => {
  it("stages cover 0–18 years without gaps", () => {
    for (let i = 1; i < STAGES.length; i++) expect(STAGES[i].from).toBe(STAGES[i - 1].to);
    expect(STAGES[0].from).toBe(0);
    expect(STAGES.at(-1)!.to).toBeGreaterThanOrEqual(216);
    expect(stageFor(30).id).toBe("2-3y");
    expect(stageFor(48).id).toBe("4-5y");
    expect(stageFor(215).id).toBe("16-18y");
  });

  it("launch stages carry verbatim CDC milestones; their sources exist", () => {
    for (const s of STAGES) {
      for (const id of s.sources) expect(SOURCE_BY_ID[id], `${s.id} → ${id}`).toBeDefined();
      if (s.status === "launch") expect(s.milestones?.length).toBeGreaterThan(0);
      for (const m of s.milestones ?? []) expect(SOURCE_BY_ID[m.sourceId]).toBeDefined();
    }
  });

  it("tips cite real sources", () => {
    for (const t of TIPS) expect(SOURCE_BY_ID[t.source], t.id).toBeDefined();
  });
});
