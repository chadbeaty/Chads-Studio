import { describe, expect, it } from "vitest";
import { analyzeSwing } from "@/engine/analyzer";
import { buildCues } from "@/engine/feedback";
import { footDownVerdict } from "@/engine/gap";
import { detectSwings } from "@/engine/detector";
import { scoreSwing } from "@/engine/scoring";
import type { MetricKey, MetricValue, PoseFrame } from "@/engine/types";
import { synthSwing, GEOM } from "../support/synthetic";
import { feetClip, thin, type FeetClip } from "../support/feetClips";

function read(clip: FeetClip, frames: PoseFrame[]) {
  const w = detectSwings(frames, clip.geom).swings.find((s) => s.launch < clip.contactT + 50 && s.end > clip.contactT - 100);
  if (!w) return null;
  return analyzeSwing(frames.filter((f) => f.t >= w.clipStart && f.t <= w.clipEnd), w, {
    geom: clip.geom, hand: "R", view: "front", heightIn: 72, cameraFps: 100, audioContactT: null, micOn: false,
  });
}

/** How far each reading landed from the heel-down seen in the video, ms. */
function misses(clip: FeetClip, sets: PoseFrame[][]) {
  return sets.map((f) => {
    const p = read(clip, f)?.phases.footPlant;
    return p == null ? NaN : p - clip.heelDownT;
  });
}

const seeds = Array.from({ length: 12 }, (_, i) => i + 1);

describe.each(["a", "b", "c"] as const)("front heel down, real swing %s", (name) => {
  const clip = feetClip(name);

  it("lands where the video shows it, with every frame", () => {
    const [m] = misses(clip, [clip.frames]);
    expect(Math.abs(m)).toBeLessThanOrEqual(25);
  });

  it("gives the same answer when a third of the frames are missed", () => {
    for (const m of misses(clip, seeds.map((s) => thin(clip.frames, 1, 0, 0.33, s)))) expect(Math.abs(m)).toBeLessThanOrEqual(30);
  });

  it("holds at 50 frames a second", () => {
    for (const m of misses(clip, [0, 1].map((o) => thin(clip.frames, 2, o)))) expect(Math.abs(m)).toBeLessThanOrEqual(35);
  });

  it("stays within a frame and a half at 33 frames a second", () => {
    for (const m of misses(clip, [0, 1, 2].map((o) => thin(clip.frames, 3, o)))) expect(Math.abs(m)).toBeLessThanOrEqual(50);
  });
});

describe("how sure the foot-down time is", () => {
  it.each(["a", "b", "c"] as const)("carries a ± range that covers what the video shows (swing %s)", (name) => {
    const clip = feetClip(name);
    const truth = clip.contactT - clip.heelDownT;
    for (const f of [clip.frames, thin(clip.frames, 2), thin(clip.frames, 3)]) {
      const m = read(clip, f)!.metrics.strideTiming!;
      expect(m.plusMinus).toBeGreaterThan(0);
      expect(Math.abs(m.value! - truth)).toBeLessThanOrEqual(2 * m.plusMinus!);
    }
  });

  it("is tighter when the contact was heard", () => {
    const clip = feetClip("a");
    const w = detectSwings(clip.frames, clip.geom).swings[0];
    const at = (audioContactT: number | null) =>
      analyzeSwing(clip.frames, w, { geom: clip.geom, hand: "R", view: "front", heightIn: 72, cameraFps: 100, audioContactT, micOn: true }).metrics.strideTiming!;
    expect(at(clip.contactT).plusMinus!).toBeLessThan(at(null).plusMinus! / 2);
  });

  it("doesn't read contact half a frame late", () => {
    // Hands peak 110 ms after launch in the synthetic swing.
    const errs = [30, 40, 60].map((fps) => {
      const s = synthSwing({ fps, jitterPx: 0 });
      const w = detectSwings(s.frames, GEOM).swings[0];
      const a = analyzeSwing(s.frames, w, { geom: GEOM, hand: "R", view: "side", heightIn: 70, cameraFps: fps, audioContactT: null, micOn: false });
      return (a.phases.contact - (s.launchT + 110)) / (1000 / fps);
    });
    for (const e of errs) expect(Math.abs(e)).toBeLessThanOrEqual(0.51);
    expect(Math.abs(errs.reduce((a, b) => a + b, 0) / errs.length)).toBeLessThan(0.3);
  });
});

describe("still landing when the hands started", () => {
  it("is only said when the gap is bigger than the timing error", () => {
    const clip = feetClip("a");
    const w = detectSwings(clip.frames, clip.geom).swings[0];
    const at = (launch: number) =>
      analyzeSwing(clip.frames, { ...w, launch }, { geom: clip.geom, hand: "R", view: "front", heightIn: 72, cameraFps: 100, audioContactT: null, micOn: false });
    const plant = at(w.launch).phases.footPlant!;
    const said = [10, 60].map((lateBy) => at(plant - lateBy).metrics.strideTiming!.text ?? null);
    expect(said).toEqual([null, "Still landing when the hands started"]);
  });
});

describe("the verdict only says what the range supports", () => {
  it.each([
    [90, 15, "quick"],
    [130, 40, "close"],
    [150, 40, "close"],
    [220, 40, "window"],
    [370, 40, "close"],
    [450, 40, "waited"],
    [130, 0, "quick"],
  ] as const)("%d ± %d ms is %s", (ms, pm, want) => expect(footDownVerdict(ms, pm).verdict).toBe(want));

  const mv = (key: MetricKey, value: number, confidence = 0.8, plusMinus?: number): MetricValue => ({ key, source: "cv_estimated", value, confidence, plusMinus });
  const timing = (ms: number, pm: number) => scoreSwing({ strideTiming: mv("strideTiming", ms, 0.8, pm) }, "front").categories!.find((c) => c.key === "timing")!.score;

  it("doesn't take points off for a late foot the range can't confirm", () => {
    expect(timing(110, 40)).toBe(100);
    expect(timing(60, 15)!).toBeLessThan(65);
  });

  it("doesn't coach a late foot the range can't confirm", () => {
    const cues = (ms: number, pm: number) =>
      buildCues({ strideTiming: mv("strideTiming", ms, 0.8, pm) }, { view: "front", micOn: false, headFwdIn: 0, headDownIn: 0, lateFoot: true }).map((c) => c.id);
    expect(cues(110, 40)).not.toContain("lateFoot");
    expect(cues(50, 15)).toContain("lateFoot");
  });

  it("keeps low-confidence hints out of the score", () => {
    const parts = scoreSwing({ hipLead: mv("hipLead", -80, 0.35), frontLegBlock: mv("frontLegBlock", 10, 0.5) }, "front").components.map((c) => c.key);
    expect(parts).toEqual(["frontLeg"]);
  });

  it("says why a part isn't scored when all it had was a rough read", () => {
    const rotation = (m: Parameters<typeof scoreSwing>[0]) => scoreSwing(m, "side").categories!.find((c) => c.key === "rotation")!;
    const rough = rotation({ frontLegBlock: mv("frontLegBlock", 10, 0.3) });
    expect(rough.score).toBeNull();
    expect(rough.reason).toMatch(/rough read/);
    expect(rotation({}).reason).not.toMatch(/rough read/);
  });
});
