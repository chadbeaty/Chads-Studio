import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { analyzeSwing } from "@/engine/analyzer";
import { detectSwings } from "@/engine/detector";
import type { PoseFrame } from "@/engine/types";

/**
 * Live mode on a busy phone tracks 12 to 20 frames a second, unevenly. This is one real swing, tracked at the camera's
 * 30 fps, with frames left out the way the live tracker leaves them out. In the video the front heel is down at 3.52 s
 * and contact is at 3.65 s; the follow-through swings the hands fast again at about 4.1 s.
 */
const clip = JSON.parse(readFileSync(join(__dirname, "../fixtures/pose-fullbody-front-30fps.json"), "utf8")) as {
  width: number;
  height: number;
  frames: PoseFrame[];
};
const geom = { width: clip.width, height: clip.height };
const HEEL_DOWN = 3520;
const CONTACT = 3650;

/** Even tracking at a lower rate, starting at a different point in the first gap each time. */
function steady(fps: number, phase: number): PoseFrame[] {
  const step = 1000 / fps;
  let next = phase * step;
  return clip.frames.filter((f) => {
    if (f.t + 1 < next) return false;
    next = Math.max(next + step, f.t + 1);
    return true;
  });
}

/** Uneven tracking: after each frame the tracker skips none, one or two. Averages about 17 fps. */
function uneven(seed: number): PoseFrame[] {
  let s = seed * 7919;
  const rand = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const out: PoseFrame[] = [];
  for (let i = 0; i < clip.frames.length; ) {
    out.push(clip.frames[i]);
    const r = rand();
    i += r < 0.45 ? 1 : r < 0.85 ? 2 : 3;
  }
  return out;
}

function read(frames: PoseFrame[]) {
  const { swings } = detectSwings(frames, geom);
  if (swings.length !== 1) return { swings: swings.length, heel: NaN, contact: NaN };
  const w = swings[0];
  const a = analyzeSwing(frames.filter((f) => f.t >= w.clipStart && f.t <= w.clipEnd), w, {
    geom, hand: "R", view: "front", heightIn: 70, cameraFps: 30, audioContactT: null, micOn: false,
  });
  return { swings: 1, heel: (a.phases.footPlant ?? NaN) - HEEL_DOWN, contact: a.phases.contact - CONTACT };
}

const phases = Array.from({ length: 10 }, (_, i) => i / 10);

describe("a real swing, tracked slowly", () => {
  it.each([12, 15, 17, 20, 24, 30])("is caught once, at contact and not at the follow-through, at %i fps", (fps) => {
    for (const p of phases) {
      const r = read(steady(fps, p));
      expect(r.swings).toBe(1);
      // Contact read from the hands alone is good to a camera frame or two at best.
      expect(Math.abs(r.contact)).toBeLessThanOrEqual(Math.max(60, 1000 / fps));
    }
  });

  it.each([12, 15, 17, 20, 24, 30])("still has its front heel down at %i fps", (fps) => {
    for (const p of phases) expect(Math.abs(read(steady(fps, p)).heel)).toBeLessThanOrEqual(1000 / fps);
  });

  it("has its front heel down when the tracker skips frames unevenly", () => {
    const misses = Array.from({ length: 200 }, (_, i) => i + 1).filter((seed) => {
      const r = read(uneven(seed));
      return !(r.swings === 1 && Math.abs(r.contact) <= 100 && Math.abs(r.heel) <= 70);
    });
    // Now and then every frame around contact is missing, and there's nothing left to read.
    expect(misses.length).toBeLessThanOrEqual(2);
  });

  it("doesn't invent a landing for a hitter whose front foot never moves", () => {
    // The same swing with the front foot held where it stood, with a little tracking noise.
    const lead = [27, 29, 31];
    const still = clip.frames[0].lm!;
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const frames = uneven(seed).map((f, i) => ({
        ...f,
        lm: f.lm!.map((p, j) => (lead.includes(j) ? { ...p, x: still[j].x + 0.0015 * Math.sin(i * 2.3 + j), y: still[j].y + 0.0015 * Math.cos(i * 1.7 + j * 2) } : p)),
      }));
      expect(read(frames).heel).toBeNaN();
    }
  });
});
