// Ball speeds when there's no pitch to follow: a ball on a tee, or a side toss.
import { describe, expect, it } from "vitest";
import { SOFTBALL_12, assumedCamera, batSpeedFromCollision, collisionEfficiency } from "@/engine/ballflight";
import { MotionTracker, findHit, type Track } from "@/engine/motion";
import { outwardDir } from "@/engine/geometry";
import { analyzeSpeeds, type SpeedContext } from "@/engine/speeds";
import type { PoseFrame } from "@/engine/types";
import { feetClip } from "../support/feetClips";
import { renderHit, type SynthOpts } from "../support/synth";
import { GEOM, synthSwing } from "../support/synthetic";

const SMALL = { w: 720, h: 405 };

function analyze(o: SynthOpts, extra: Partial<SpeedContext> = {}) {
  const clip = renderHit({ ...SMALL, durationS: 0.5, ...o });
  const mt = new MotionTracker(clip.w, clip.h);
  for (const f of clip.frames) mt.push(f.t, f.rgba);
  const res = analyzeSpeeds(mt.frames(), {
    bodyPxPerIn: null,
    ball: SOFTBALL_12,
    cam: clip.cam,
    hintT: clip.contactT + 10, // body tracking is never exact
    fps: o.fps ?? 240,
    frameHeight: clip.h,
    certification: "USA",
    outDir: o.dir ?? 1,
    ...extra,
  });
  return { clip, res, ev: res.metrics.exitVelocity! };
}

function expectEv(r: ReturnType<typeof analyze>, truth: number, tol = 0.04) {
  expect(r.ev.source, JSON.stringify({ reason: r.ev.reason, debug: r.res.debug })).toBe("cv_estimated");
  expect(Math.abs(r.ev.value! - truth), `read ${r.ev.value}, really ${truth}`).toBeLessThan(truth * tol);
  expect(Math.abs(r.ev.value! - truth)).toBeLessThan(2 * r.ev.plusMinus!);
}

describe("off a tee", () => {
  it("isn't thrown by a phone video's half-resolution color", () => {
    // Phone and web video keep color at half resolution (4:2:0), so a small ball's color bleeds about a pixel past its
    // edge. Its brightness doesn't. A small ball far off (about 17 ft) makes that bleed a big share of its width.
    const clip = renderHit({ w: 640, h: 360, durationS: 0.5, arrive: "tee", evMph: 80, launchDeg: 15, sprayDeg: 10, dir: -1, contact: { X: -1.4, Y: -0.9, Z: 17 } });
    const mt = new MotionTracker(clip.w, clip.h);
    for (const f of clip.frames) mt.push(f.t, halfResColor(f.rgba, clip.w, clip.h));
    const res = analyzeSpeeds(mt.frames(), { bodyPxPerIn: null, ball: SOFTBALL_12, cam: clip.cam, hintT: clip.contactT + 10, fps: 240, frameHeight: clip.h, certification: "USA", outDir: -1 });
    const ev = res.metrics.exitVelocity!;
    expect(res.hitFrom).toBe("tee");
    expect(Math.abs(ev.value! - 80), `read ${ev.value}`).toBeLessThan(80 * 0.05);
  });

  it("reads exit velo and launch angle", () => {
    const r = analyze({ arrive: "tee", evMph: 80, launchDeg: 15, sprayDeg: 0 });
    expectEv(r, 80);
    expect(Math.abs(r.res.metrics.launchAngle!.value! - 15)).toBeLessThanOrEqual(3);
    expect(r.res.hitFrom).toBe("tee");
  });

  it("pins contact to the moment the ball leaves the tee", () => {
    const { res, clip } = analyze({ arrive: "tee", evMph: 80, launchDeg: 15, sprayDeg: 0 });
    expect(Math.abs(res.contactT! - clip.contactT)).toBeLessThan(6);
  });

  it("works for a lefty", () => {
    const r = analyze({ arrive: "tee", evMph: 72, launchDeg: 22, sprayDeg: 0, dir: -1 });
    expectEv(r, 72);
    expect(r.res.hitFrom).toBe("tee");
  });

  it("doesn't undercount a pulled ball (moving away from the camera)", () => {
    expectEv(analyze({ arrive: "tee", evMph: 88, launchDeg: 15, sprayDeg: 22 }), 88, 0.06);
  });

  it("doesn't undercount an opposite-field ball (toward the camera)", () => {
    expectEv(analyze({ arrive: "tee", evMph: 78, launchDeg: 12, sprayDeg: -18 }), 78, 0.06);
  });

  it("reads a close-up from 7.5 feet", () => {
    expectEv(analyze({ arrive: "tee", evMph: 85, launchDeg: 12, sprayDeg: 0, contact: { X: -1, Y: 0.5, Z: 7.5 } }), 85);
  });

  it("still knows it was a tee when the tee whips back and forth", () => {
    const r = analyze({ arrive: "tee", teeMove: "wobble", evMph: 80, launchDeg: 15, sprayDeg: 0, durationS: 0.85 });
    expectEv(r, 80);
    expect(r.res.hitFrom).toBe("tee");
  });

  it("still reads the ball when the tee gets knocked over", () => {
    expectEv(analyze({ arrive: "tee", teeMove: "falls", evMph: 80, launchDeg: 15, sprayDeg: 0 }), 80);
  });

  it("only counts the flight before the ball hits the net", () => {
    for (const netFt of [4, 6]) expectEv(analyze({ arrive: "tee", evMph: 85, launchDeg: 10, sprayDeg: 0, netFt }), 85);
  });

  it("gives no speed for a swing and miss", () => {
    const { ev, res } = analyze({ arrive: "tee", miss: true, evMph: 80, launchDeg: 15, sprayDeg: 0 });
    expect(ev.source).toBe("unavailable");
    expect(res.hitFrom).toBeNull();
  });

  it("shows no pitch speed or pitch drop, because there was no pitch", () => {
    const { res } = analyze({ arrive: "tee", evMph: 80, launchDeg: 15, sprayDeg: 0 });
    expect(res.metrics.pitchSpeed).toBeUndefined();
    expect(res.metrics.descentAngle).toBeUndefined();
  });

  it("works bat speed out from a ball standing still, not from a pretend pitch", () => {
    const { res, ev } = analyze({ arrive: "tee", evMph: 80, launchDeg: 15, sprayDeg: 0 });
    const bat = res.metrics.batSpeed!;
    const still = batSpeedFromCollision(ev.value!, 0, 0, collisionEfficiency("USA").eA, 0).mph;
    expect(bat.value!).toBeCloseTo(still, 0);
    expect(bat.reason).toMatch(/tee/i);
    expect(bat.reason).not.toMatch(/pitch speed/i);
  });

  it("says the speed came off a tee and what it was measured with", () => {
    const { ev } = analyze({ arrive: "tee", evMph: 80, launchDeg: 15, sprayDeg: 0 });
    expect(ev.reason).toMatch(/off a tee/i);
    expect(ev.reason).toMatch(/ball's (own )?size/i);
  });
});

describe("a side toss", () => {
  it("reads a toss from beside the camera (the ball gets smaller on its way in)", () => {
    const r = analyze({ arrive: "toss", evMph: 80, launchDeg: 15, sprayDeg: 0 });
    expectEv(r, 80);
    expect(r.res.hitFrom).toBe("toss");
  });

  it("reads a toss coming across the picture", () => {
    const r = analyze({ arrive: "toss", tossMph: { in: 8, down: 2, away: 0 }, evMph: 74, launchDeg: 20, sprayDeg: 0 });
    expectEv(r, 74);
    expect(r.res.hitFrom).toBe("toss");
  });

  it("reads a toss that's still going up when it's hit", () => {
    const r = analyze({ arrive: "toss", tossMph: { in: 5, down: -2, away: 4 }, evMph: 80, launchDeg: 15, sprayDeg: 0 });
    expectEv(r, 80);
    expect(r.res.hitFrom).toBe("toss");
  });

  it("gives no speed for a swing and miss", () => {
    expect(analyze({ arrive: "toss", miss: true, evMph: 80, launchDeg: 15, sprayDeg: 0 }).ev.source).toBe("unavailable");
  });
});

describe("a ball coming in at an angle to the camera", () => {
  it("isn't thrown off by the ball getting nearer or farther as it falls", () => {
    // The camera isn't square to the ball's path: it drifts away from, or toward, the lens on its way down.
    for (const tossMph of [
      { in: 6, down: 5.5, away: 3 },
      { in: 20, down: 14, away: 5 },
      { in: 20, down: 14, away: -5 },
    ]) expectEv(analyze({ arrive: "toss", tossMph, evMph: 95, launchDeg: 18, sprayDeg: 0 }), 95, 0.035);
  });
});

describe("a pitched ball still reads as pitched", () => {
  it("is labeled a pitch, with its speed", () => {
    const { res } = analyze({ evMph: 80, launchDeg: 15, sprayDeg: 0 });
    expect(res.hitFrom).toBe("pitch");
    expect(res.metrics.pitchSpeed!.value).toBeGreaterThan(20);
  });

  it("gives no speed when the pitch goes by untouched", () => {
    expect(analyze({ miss: true, evMph: 80, launchDeg: 15, sprayDeg: 0 }).ev.source).toBe("unavailable");
  });
});

describe("when nothing in the clip can check the slo-mo setting", () => {
  it("trusts a frame rate that comes from the file", () => {
    const { ev } = analyze({ arrive: "tee", evMph: 80, launchDeg: 15, sprayDeg: 0 }, { clockKnown: true });
    expect(ev.reason).not.toMatch(/slo-mo setting/i);
  });

  it("says so, and trusts the number less, when the player picked it by hand", () => {
    const known = analyze({ arrive: "tee", evMph: 80, launchDeg: 15, sprayDeg: 0 }, { clockKnown: true }).ev;
    const { ev } = analyze({ arrive: "tee", evMph: 80, launchDeg: 15, sprayDeg: 0 }, { clockKnown: false });
    expect(ev.value).toBe(known.value);
    expect(ev.confidence).toBeLessThan(known.confidence);
    expect(ev.confidence).toBeLessThanOrEqual(0.4);
    expect(ev.reason).toMatch(/slo-mo setting/i);
  });

  it("doesn't worry about it when a pitch was there to check against", () => {
    const { ev } = analyze({ evMph: 80, launchDeg: 15, sprayDeg: 0 }, { clockKnown: false });
    expect(ev.reason).not.toMatch(/slo-mo setting/i);
  });
});

describe("when there's no speed, it says what to do about it", () => {
  it("asks for open space in front of the ball, with no talk of a pitch that wasn't there", () => {
    const { ev } = analyze({ arrive: "tee", miss: true, evMph: 80, launchDeg: 15, sprayDeg: 0 });
    expect(ev.reason).toMatch(/4 to 6 feet/);
    expect(ev.reason).toMatch(/in front of the (plate|ball)/);
    expect(ev.reason).not.toMatch(/240/);
  });

  it("says to use 240 fps when a hard-hit ball got away between frames", () => {
    const { ev } = analyze({ arrive: "tee", fps: 120, evMph: 92, launchDeg: 18, sprayDeg: 0, contact: { X: 0.2, Y: 0.6, Z: 7.5 } });
    expect(ev.source).toBe("unavailable");
    expect(ev.reason).toMatch(/240 fps/);
  });
});

describe("which way is out, from the hitter's feet", () => {
  const mirror = (fs: PoseFrame[]) => fs.map((f) => ({ ...f, lm: f.lm && f.lm.map((p) => ({ ...p, x: 1 - p.x })) }));

  it("is where the front foot is, whichever side the camera stands on", () => {
    const s = synthSwing();
    expect(outwardDir(s.frames, "R", s.launchT + 150, GEOM)).toBe(1);
    expect(outwardDir(mirror(s.frames), "R", s.launchT + 150, GEOM)).toBe(-1);
    expect(outwardDir(s.frames, "L", s.launchT + 150, GEOM)).toBe(-1);
  });

  it("doesn't guess when the feet are hidden", () => {
    const s = synthSwing({ hideFeet: true });
    expect(outwardDir(s.frames, "R", s.launchT + 150, GEOM)).toBeNull();
  });

  it("doesn't guess for real hitters filmed from the front, where out is toward the camera", () => {
    for (const name of ["a", "b", "c"] as const) {
      const c = feetClip(name);
      expect(outwardDir(c.frames, "R", c.contactT, c.geom), name).toBeNull();
    }
  });
});

describe("things that look like a hit but aren't", () => {
  const HINT = 1000;
  const D = 20; // ball width, pixels
  const FT = D / (SOFTBALL_12.diamIn / 12);
  const cam = assumedCamera(720, 405);
  const track = (n: number, at: (s: number) => { x: number; y: number }, t0 = HINT + 4): Track => ({
    obs: Array.from({ length: n }, (_, i) => ({ t: t0 + (i * 1000) / 240, ...at((i * 1) / 240), d: D, area: 314 })),
  });

  it("a barrel swinging through isn't a ball", () => {
    // Barrel end 4 ft from the body's turning axis at 35 rad/s (95 mph), seen from the side: straight across, slowing.
    const barrel = track(10, (s) => ({ x: 360 + 4 * FT * Math.sin(35 * s), y: 200 }));
    expect(findHit([barrel], HINT, 1, cam).batted).toBeNull();
    // The same barrel seen from above its plane: a tight curve.
    const loop = track(10, (s) => ({ x: 360 + 2.6 * FT * Math.sin(40 * s), y: 200 + 2.6 * FT * (1 - Math.cos(40 * s)) }));
    expect(findHit([loop], HINT, 1, cam).batted).toBeNull();
  });

  it("a ball heading toward the catcher isn't a hit", () => {
    const back = track(12, (s) => ({ x: 360 - 40 * FT * s, y: 200 + 25 * FT * s }));
    expect(findHit([back], HINT, 1, cam).batted).toBeNull();
  });

  it("a ball already in the air well before the swing isn't this hit", () => {
    const other = track(12, (s) => ({ x: 360 + 110 * FT * s, y: 200 - 20 * FT * s }), HINT - 300);
    expect(findHit([other], HINT, 1, cam).batted).toBeNull();
  });

  it("without knowing which way is out, a lone streak isn't enough", () => {
    const streak = track(8, (s) => ({ x: 360 + 110 * FT * s, y: 200 - 20 * FT * s }));
    expect(findHit([streak], HINT, null, cam).batted).toBeNull();
    expect(findHit([streak], HINT, 1, cam).batted).not.toBeNull();
  });
});

/** Color at half resolution, as in 4:2:0 video: brightness kept per pixel, color averaged over 2×2 blocks. */
function halfResColor(img: Uint8ClampedArray, w: number, h: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(img.length);
  for (let by = 0; by < h; by += 2)
    for (let bx = 0; bx < w; bx += 2) {
      let cb = 0;
      let cr = 0;
      let k = 0;
      for (let y = by; y < Math.min(h, by + 2); y++)
        for (let x = bx; x < Math.min(w, bx + 2); x++) {
          const i = (y * w + x) * 4;
          cb += -0.1687 * img[i] - 0.3313 * img[i + 1] + 0.5 * img[i + 2];
          cr += 0.5 * img[i] - 0.4187 * img[i + 1] - 0.0813 * img[i + 2];
          k++;
        }
      cb /= k;
      cr /= k;
      for (let y = by; y < Math.min(h, by + 2); y++)
        for (let x = bx; x < Math.min(w, bx + 2); x++) {
          const i = (y * w + x) * 4;
          const Y = 0.299 * img[i] + 0.587 * img[i + 1] + 0.114 * img[i + 2];
          out[i] = Y + 1.402 * cr;
          out[i + 1] = Y - 0.344136 * cb - 0.714136 * cr;
          out[i + 2] = Y + 1.772 * cb;
          out[i + 3] = 255;
        }
    }
  return out;
}
