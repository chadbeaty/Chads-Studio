import { describe, expect, it } from "vitest";
import { SOFTBALL_12, collisionEfficiency } from "@/engine/ballflight";
import { MotionTracker } from "@/engine/motion";
import { analyzeSpeeds, teeContactFromFrames } from "@/engine/speeds";
import { renderHit, type SynthOpts } from "../support/synth";

/** Renders a hit off a tee and runs the speed engine in tee (or pitch) mode, the way the video pipeline does. */
function runTee(o: SynthOpts, mode: "pitch" | "tee" = "tee") {
  const clip = renderHit({ tee: true, ...o });
  const mt = new MotionTracker(clip.w, clip.h);
  for (const f of clip.frames) mt.push(f.t, f.rgba);
  // Body tracking gives the scale at the batter, which sets how big a ball can look (the synthetic ball is 9 ft away).
  const truthD = (clip.cam.fPx * (SOFTBALL_12.diamIn / 12)) / 9;
  const res = analyzeSpeeds(mt.frames(), {
    bodyPxPerIn: truthD / SOFTBALL_12.diamIn,
    ball: SOFTBALL_12,
    cam: clip.cam,
    // Body tracking's contact guess is never spot on.
    hintT: clip.contactT + 15,
    fps: o.fps ?? 240,
    frameHeight: clip.h,
    certification: "USA",
    mode,
    tee: { from: clip.contactT - 120, to: clip.contactT + 200 },
  });
  return { clip, res };
}

describe("tee mode: slow motion", () => {
  const cases: SynthOpts[] = [
    { evMph: 60, launchDeg: 15, sprayDeg: 0 },
    { evMph: 75, launchDeg: 5, sprayDeg: 15 },
    { evMph: 50, launchDeg: 25, sprayDeg: -10, dir: -1 },
  ];
  for (const o of cases) {
    it(`reads ${o.evMph} mph at ${o.launchDeg}° off the tee`, () => {
      const { clip, res } = runTee(o);
      const ev = res.metrics.exitVelocity!;
      expect(ev.source).toBe("cv_estimated");
      expect(Math.abs(ev.value! - o.evMph) / o.evMph).toBeLessThan(0.06);
      expect(Math.abs(res.metrics.launchAngle!.value! - o.launchDeg)).toBeLessThanOrEqual(3);
      // Contact from the ball's own flight, run back to where it sat.
      expect(res.tee?.contactFrom).toBe("flight");
      expect(Math.abs(res.contactT! - clip.contactT)).toBeLessThan(4);
      expect(res.tee?.leftTee).toBe(true);
      // The tee mark is the ball at rest: the right size (the cup hides its bottom, not its width).
      const truthD = (clip.cam.fPx * (SOFTBALL_12.diamIn / 12)) / 9;
      expect(Math.abs(res.tee!.tee!.d - truthD) / truthD).toBeLessThan(0.06);
      // No pitch, so no pitch numbers, and bat speed needs no pitch speed.
      expect(res.metrics.pitchSpeed).toBeUndefined();
      expect(res.metrics.descentAngle).toBeUndefined();
      const e = collisionEfficiency("USA");
      expect(res.metrics.batSpeed!.value!).toBeCloseTo(ev.value! / (1 + e.eA), 0);
      expect(res.metrics.batSpeed!.reason).toMatch(/still ball/);
    });
  }

  it("needs tee mode: the pitch finder sees no pitch on a tee clip", () => {
    const { res } = runTee({ evMph: 60, launchDeg: 15, sprayDeg: 0 }, "pitch");
    expect(res.metrics.exitVelocity?.source === "unavailable" || res.metrics.exitVelocity?.value === undefined || Math.abs(res.metrics.exitVelocity!.value! - 60) > 3).toBe(true);
  });

  it("a whiff leaves the ball on the tee: no contact, no speeds", () => {
    const { res } = runTee({ evMph: 60, launchDeg: 15, sprayDeg: 0, whiff: true });
    expect(res.tee?.leftTee).toBeNull();
    expect(res.contactT).toBeNull();
    expect(res.metrics.exitVelocity?.source).toBe("unavailable");
  });
});

describe("tee mode: normal speed", () => {
  for (const fps of [30, 60]) {
    it(`finds when the ball left the tee at ${fps} fps`, () => {
      const { clip, res } = runTee({ evMph: 60, launchDeg: 15, sprayDeg: 0, fps });
      expect(res.tee?.contactFrom).toBe("tee");
      expect(res.tee?.leftTee).toBe(true);
      expect(Math.abs(res.contactT! - clip.contactT)).toBeLessThanOrEqual(res.tee!.contactPm + 0.5);
      // Speeds still need slow motion.
      expect(res.metrics.exitVelocity?.source).toBe("unavailable");
      expect(res.metrics.exitVelocity?.reason).toMatch(/slo-mo/);
    });
  }
});

describe("tee mode: live path", () => {
  it("finds contact from a small 30 fps picture, as the live session sees it", () => {
    const clip = renderHit({ tee: true, evMph: 65, launchDeg: 12, sprayDeg: 0, fps: 30, w: 480, h: 270 });
    const mt = new MotionTracker(clip.w, clip.h, { minArea: 3 });
    for (const f of clip.frames) mt.push(f.t, f.rgba);
    const truthD = (clip.cam.fPx * (SOFTBALL_12.diamIn / 12)) / 9;
    const res = teeContactFromFrames(mt.frames(), { from: clip.contactT - 120, to: clip.contactT + 200 }, { bodyPxPerIn: truthD / SOFTBALL_12.diamIn, ball: SOFTBALL_12, frameHeight: clip.h });
    expect(res.leftTee).toBe(true);
    expect(Math.abs(res.contactT! - clip.contactT)).toBeLessThanOrEqual(res.contactPm + 0.5);
  });
});
