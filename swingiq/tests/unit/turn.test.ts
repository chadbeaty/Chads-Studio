import { describe, expect, it } from "vitest";
import { L } from "../../src/engine/geometry";
import { estimateTurn } from "../../src/engine/turn";
import type { CameraView, Handedness, Landmark, PoseFrame, WorldLandmark } from "../../src/engine/types";

// A synthetic hitter seen by a level camera (straight-on projection). The hips and shoulders turn by a known amount, so
// both estimators can be checked against the truth.
const G = { width: 720, height: 1280 };
const PX_PER_M = 300;

/** Pelvis turn (deg, + = open) over time: stance, coil back 20°, open through contact to 140°. */
function pelvisAt(t: number) {
  if (t < 1000) return 0;
  if (t < 1300) return (-20 * (t - 1000)) / 300;
  if (t < 1500) return -20 + (120 * (t - 1300)) / 200;
  if (t < 1800) return 100 + (40 * (t - 1500)) / 300;
  return 140;
}

// Camera-relative yaw of the hip line at the stance, for each view (0 = across the picture).
const BASE: Record<CameraView, number> = { side: 0, behind: 90, front: -90 };

function frames(view: CameraView, hand: Handedness, opts: { depthScale?: number } = {}): PoseFrame[] {
  const out: PoseFrame[] = [];
  const dir = hand === "R" ? 1 : -1;
  const lead = hand === "R" ? "left" : "right";
  const rear = hand === "R" ? "right" : "left";
  for (let t = 0; t <= 2200; t += 1000 / 60) {
    const hipA = ((BASE[view] + dir * pelvisAt(t)) * Math.PI) / 180;
    // Shoulders lag the hips by up to 25° while the hips open: separation.
    const shA = ((BASE[view] + dir * (pelvisAt(t) - (t > 1300 && t < 1600 ? 25 : 0))) * Math.PI) / 180;
    const world: WorldLandmark[] = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, v: 1 }));
    const put = (i: number, a: number, half: number, y: number, sgn: number) => {
      world[i] = { x: sgn * half * Math.cos(a), y, z: sgn * half * Math.sin(a), v: 1 };
    };
    put(L[`${lead}Hip`], hipA, 0.15, 0, 1);
    put(L[`${rear}Hip`], hipA, 0.15, 0, -1);
    put(L[`${lead}Shoulder`], shA, 0.19, -0.5, 1);
    put(L[`${rear}Shoulder`], shA, 0.19, -0.5, -1);
    const lm: Landmark[] = world.map((p) => ({ x: 0.5 + (p.x * PX_PER_M) / G.width, y: 0.55 + (p.y * PX_PER_M) / G.height, z: p.z, v: 1 }));
    // The model's depth guess is often squashed: scale it to see which estimator survives.
    const ds = opts.depthScale ?? 1;
    out.push({ t, lm, world: world.map((p) => ({ ...p, z: p.z * ds })) });
  }
  return out;
}

const phases = { launch: 1300, contact: 1500, footPlant: 1300 };

describe("hip and shoulder turn prototype", () => {
  for (const view of ["side", "behind", "front"] as CameraView[]) {
    for (const hand of ["R", "L"] as Handedness[]) {
      it(`recovers the turn from a clean ${view} view, ${hand === "R" ? "right" : "left"}-handed`, () => {
        const est = estimateTurn(frames(view, hand), { geom: G, hand, view, phases });
        expect(est.ok).toBe(true);
        if (!est.ok) return;
        for (const m of ["depth", "shape", "blend"] as const) {
          const p = est.pelvis.summary[m];
          expect(Math.abs(p.coil - -20), `${m} coil`).toBeLessThanOrEqual(4);
          expect(Math.abs(p.maxOpen - 140), `${m} max open`).toBeLessThanOrEqual(4);
          expect(Math.abs(p.atContact - 100), `${m} at contact`).toBeLessThanOrEqual(5);
          expect(Math.abs(p.total - 160), `${m} total`).toBeLessThanOrEqual(5);
        }
        expect(Math.abs(est.separation - 25)).toBeLessThanOrEqual(5);
      });
    }
  }

  it("the on-screen shape holds up when the model's depth guess is squashed", () => {
    const est = estimateTurn(frames("side", "R", { depthScale: 0.5 }), { geom: G, hand: "R", view: "side", phases });
    expect(est.ok).toBe(true);
    if (!est.ok) return;
    const depthErr = Math.abs(est.pelvis.summary.depth.total - 160);
    const shapeErr = Math.abs(est.pelvis.summary.shape.total - 160);
    expect(shapeErr).toBeLessThanOrEqual(8);
    expect(depthErr).toBeGreaterThan(shapeErr);
    expect(est.pelvis.disagreement).toBeGreaterThan(3);
  });

  it("says so when the swing has no 3D points", () => {
    const fr = frames("side", "R").map((f) => ({ ...f, world: null }));
    const est = estimateTurn(fr, { geom: G, hand: "R", view: "side", phases });
    expect(est.ok).toBe(false);
  });
});

describe("hip turn prototype on real tracked swings", () => {
  // Real MediaPipe output from the stock clips. There's no truth here (that's what the belt test is for); this only
  // checks the numbers stay physically sensible: a coil back, then a big opening.
  for (const name of ["pose-fullbody-front-30fps.json", "pose-fullbody-handheld-30fps.json"]) {
    it(`gives sensible numbers on ${name}`, async () => {
      const { readFileSync } = await import("node:fs");
      const { detectSwings } = await import("../../src/engine/detector");
      const { analyzeSwing } = await import("../../src/engine/analyzer");
      const fx = JSON.parse(readFileSync(`tests/fixtures/${name}`, "utf8"));
      const g = { width: fx.width, height: fx.height };
      const [w] = detectSwings(fx.frames, g).swings;
      const fr = (fx.frames as PoseFrame[]).filter((f) => f.t >= w.clipStart && f.t <= w.clipEnd);
      const a = analyzeSwing(fr, w, { geom: g, hand: "R", view: "front", heightIn: 70, cameraFps: 30, audioContactT: null, micOn: false });
      const est = estimateTurn(fr, { geom: g, hand: "R", view: "front", phases: a.phases });
      expect(est.ok).toBe(true);
      if (!est.ok) return;
      for (const m of ["depth", "shape"] as const) {
        const p = est.pelvis.summary[m];
        expect(p.coil).toBeLessThanOrEqual(0);
        expect(p.coil).toBeGreaterThan(-45);
        expect(p.total).toBeGreaterThan(60);
        expect(p.total).toBeLessThan(200);
      }
    });
  }
});
