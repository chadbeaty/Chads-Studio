// PROTOTYPE, hidden: hip and shoulder turn in degrees from one camera. Not shown to players and not part of the
// analysis or the score. The app still says hip turn is "Not measured" until docs/HIP-TURN-PROTOTYPE.md's belt
// test shows this is close enough. Used only by the lab pages (/lab/hips).
//
// Two estimators of the same angle, so the belt test can tell which (if either) works:
// - "depth": yaw of the hip (or shoulder) line straight from the model's 3D world points: atan2(dz, dx). The model's
//   depth guess is the weak part.
// - "shape": how wide the hip line looks on screen against its full width (foreshortening): cos(angle) = seen / full.
//   The on-screen width is accurate; only the side the line turned toward comes from the depth guess.
// "blend" is their average. Every angle is relative to the stance (0°) and positive means opening toward the pitcher.

import { clamp, L, median, sides, smoothSeries, unwrap } from "./geometry";
import type { CameraView, FrameGeometry, Handedness, PoseFrame } from "./types";

export type TurnMethod = "depth" | "shape" | "blend";

export type TurnSummary = {
  /** Most closed before contact (negative = coiled back past the stance). */
  coil: number;
  /** At front-foot plant, when known. */
  atPlant: number | null;
  atContact: number;
  /** Most open anywhere in the clip. */
  maxOpen: number;
  /** maxOpen − coil: the whole turn, independent of where the stance was. */
  total: number;
  /** Fastest turning, deg/s. Very rough at 30 fps. */
  peakRate: number;
  /** When the fastest turning happened (ms, session clock). */
  peakT: number;
};

export type SegmentTurn = {
  series: Record<TurnMethod, number[]>;
  summary: Record<TurnMethod, TurnSummary>;
  /** Mean gap between the two estimators over the swing, degrees. Big = don't trust either. */
  disagreement: number;
};

export type TurnEstimate =
  | {
      ok: true;
      /** Frame times (ms, session clock), one per series value. */
      t: number[];
      pelvis: SegmentTurn;
      shoulders: SegmentTurn;
      /**
       * Hips more open than shoulders, largest between the stance and contact (blend). Camera-style: from shoulder
       * points, which run about twice the lab's trunk-to-pelvis number (docs/research_notes, metric definitions).
       */
      separation: number;
      /** Share of frames that had the model's 3D points. */
      depthCoverage: number;
      fps: number;
    }
  | { ok: false; reason: string };

export type TurnContext = {
  geom: FrameGeometry;
  hand: Handedness;
  view: CameraView;
  /** From the swing analysis, when known. */
  phases?: { launch: number; contact: number; footPlant: number | null; finish?: number };
};

const DEG = 180 / Math.PI;

type Seg = { lead: number; rear: number };

function segmentYaw(frames: PoseFrame[], seg: Seg, g: FrameGeometry) {
  const depth: number[] = [];
  const seenW: number[] = [];
  const zSign: number[] = [];
  const width3d: number[] = [];
  const pxPerM: number[] = [];
  for (const f of frames) {
    const lm = f.lm!;
    const w = f.world;
    const a = lm[seg.lead];
    const b = lm[seg.rear];
    seenW.push((a.x - b.x) * g.width);
    if (w && w.length > Math.max(seg.lead, seg.rear, L.rightHip)) {
      const dx = w[seg.lead].x - w[seg.rear].x;
      const dy = w[seg.lead].y - w[seg.rear].y;
      const dz = w[seg.lead].z - w[seg.rear].z;
      depth.push(Math.atan2(dz, dx) * DEG);
      zSign.push(Math.sign(dz));
      width3d.push(Math.hypot(dx, dy, dz));
      // Torso length on screen vs. in the model's meters: turns the model's full width into pixels.
      const sm = { x: (w[L.leftShoulder].x + w[L.rightShoulder].x) / 2, y: (w[L.leftShoulder].y + w[L.rightShoulder].y) / 2, z: (w[L.leftShoulder].z + w[L.rightShoulder].z) / 2 };
      const hm = { x: (w[L.leftHip].x + w[L.rightHip].x) / 2, y: (w[L.leftHip].y + w[L.rightHip].y) / 2, z: (w[L.leftHip].z + w[L.rightHip].z) / 2 };
      const tw = Math.hypot(sm.x - hm.x, sm.y - hm.y, sm.z - hm.z);
      const tp = Math.hypot(
        ((lm[L.leftShoulder].x + lm[L.rightShoulder].x - lm[L.leftHip].x - lm[L.rightHip].x) / 2) * g.width,
        ((lm[L.leftShoulder].y + lm[L.rightShoulder].y - lm[L.leftHip].y - lm[L.rightHip].y) / 2) * g.height,
      );
      if (tw > 0.05) pxPerM.push(tp / tw);
    } else {
      depth.push(NaN);
      zSign.push(0);
    }
  }
  // Full on-screen width: the model's 3D width in pixels, but never less than the widest the line was actually seen.
  const abs = seenW.map(Math.abs).sort((x, y) => x - y);
  const p95 = abs[Math.min(abs.length - 1, Math.floor(abs.length * 0.95))] ?? 0;
  // The torso leans toward or away from the camera, which shortens it on screen: take a high percentile, not the median.
  const ratio = [...pxPerM].sort((x, y) => x - y)[Math.floor(pxPerM.length * 0.9)] ?? NaN;
  const scaleW = Number.isFinite(ratio) ? median(width3d) * ratio : 0;
  const fullW = Math.max(p95, scaleW);

  // Shape: cos from the seen width; which side (sin's sign) from depth, carried through frames where depth is flat.
  const shape: number[] = [];
  let lastSign = 1;
  for (let i = 0; i < frames.length; i++) {
    const c = fullW > 0 ? clamp(seenW[i] / fullW, -1, 1) : NaN;
    if (zSign[i] !== 0) lastSign = zSign[i];
    shape.push(Math.atan2(lastSign * Math.sqrt(1 - c * c), c) * DEG);
  }
  return { depth, shape, fullW };
}

function fillGaps(xs: number[]): number[] {
  const out = [...xs];
  let last = NaN;
  for (let i = 0; i < out.length; i++) {
    if (Number.isFinite(out[i])) last = out[i];
    else out[i] = last;
  }
  // Leading gaps: back-fill from the first value.
  const first = out.find(Number.isFinite);
  return out.map((x) => (Number.isFinite(x) ? x : (first ?? NaN)));
}

function nearest(ts: number[], t: number): number {
  let best = 0;
  for (let i = 1; i < ts.length; i++) if (Math.abs(ts[i] - t) < Math.abs(ts[best] - t)) best = i;
  return best;
}

function summarize(ts: number[], th: number[], ph: { contact: number; footPlant: number | null }): TurnSummary {
  const iC = nearest(ts, ph.contact);
  let coil = 0;
  for (let i = 0; i <= iC; i++) coil = Math.min(coil, th[i]);
  const maxOpen = Math.max(...th);
  let peakRate = 0;
  let peakT = ts[0];
  for (let i = 1; i < ts.length; i++) {
    const dt = (ts[i] - ts[i - 1]) / 1000;
    if (dt <= 0) continue;
    const r = (th[i] - th[i - 1]) / dt;
    if (r > peakRate) {
      peakRate = r;
      peakT = (ts[i] + ts[i - 1]) / 2;
    }
  }
  return {
    coil: Math.round(coil),
    atPlant: ph.footPlant !== null ? Math.round(th[nearest(ts, ph.footPlant)]) : null,
    atContact: Math.round(th[iC]),
    maxOpen: Math.round(maxOpen),
    total: Math.round(maxOpen - coil),
    peakRate: Math.round(peakRate),
    peakT,
  };
}

/** Hip and shoulder turn for one swing from its stored pose frames. Prototype: see the note at the top. */
export function estimateTurn(frames: PoseFrame[], ctx: TurnContext): TurnEstimate {
  const s = sides(ctx.hand);
  const fr = frames.filter((f) => {
    const lm = f.lm;
    if (!lm) return false;
    return [s.leadHip, s.rearHip, s.leadShoulder, s.rearShoulder].every((i) => (lm[i]?.v ?? 0) >= 0.4);
  });
  if (fr.length < 8) return { ok: false, reason: "Not enough frames with the hips and shoulders in view." };
  const ts = fr.map((f) => f.t);
  const span = (ts[ts.length - 1] - ts[0]) / 1000;
  const fps = span > 0 ? (ts.length - 1) / span : 0;
  const depthCoverage = fr.filter((f) => f.world && f.world.length >= 25).length / fr.length;
  if (depthCoverage < 0.6) return { ok: false, reason: "This swing was saved without the model's 3D points." };

  // Stance and contact: from the analysis when given, else the first fifth of the clip and the fastest hip turn.
  const ph = ctx.phases;
  const radius = fps >= 90 ? 2 : 1;

  const build = (seg: Seg) => {
    const raw = segmentYaw(fr, seg, ctx.geom);
    const series = {
      depth: smoothSeries(unwrap(fillGaps(raw.depth)), radius),
      shape: smoothSeries(unwrap(fillGaps(raw.shape)), radius),
    };
    return series;
  };
  const hipRaw = build({ lead: s.leadHip, rear: s.rearHip });
  const shRaw = build({ lead: s.leadShoulder, rear: s.rearShoulder });

  const stanceEnd = ph ? ph.launch - 350 : ts[0] + (ts[ts.length - 1] - ts[0]) * 0.2;
  const stanceIdx = ts.map((t, i) => (t <= stanceEnd ? i : -1)).filter((i) => i >= 0);
  const stance = stanceIdx.length >= 2 ? stanceIdx : [0, 1];

  // Relative to the stance, then signed so that opening is positive: the hips' biggest move after launch is opening.
  // The series are unwrapped, so a plain difference is right even past ±180°.
  const rel = (xs: number[]) => {
    const base = median(stance.map((i) => xs[i]));
    return xs.map((x) => x - base);
  };
  const hipDepth = rel(hipRaw.depth);
  const hipShape = rel(hipRaw.shape);
  const launchI = ph ? nearest(ts, ph.launch) : stance[stance.length - 1];
  const after = hipDepth.map((x, i) => (i >= launchI ? x + hipShape[i] : 0));
  let iBig = launchI;
  for (let i = launchI; i < after.length; i++) if (Math.abs(after[i]) > Math.abs(after[iBig])) iBig = i;
  const sign = after[iBig] < 0 ? -1 : 1;

  const finish = (depth: number[], shape: number[]) => {
    const d = depth.map((x) => x * sign);
    const sh = shape.map((x) => x * sign);
    return { depth: d, shape: sh, blend: d.map((x, i) => (x + sh[i]) / 2) };
  };
  const pelvisSeries = finish(hipDepth, hipShape);
  const shSeries = finish(rel(shRaw.depth), rel(shRaw.shape));

  // Contact: from the analysis, else the hips' fastest turn (close to contact in a good swing).
  const contact = ph?.contact ?? summarize(ts, pelvisSeries.blend, { contact: ts[ts.length - 1], footPlant: null }).peakT;
  const phs = { contact, footPlant: ph?.footPlant ?? null };
  const seg = (series: Record<TurnMethod, number[]>): SegmentTurn => {
    const i0 = stance[stance.length - 1];
    let gap = 0;
    let n = 0;
    for (let i = i0; i < ts.length; i++) {
      gap += Math.abs(series.depth[i] - series.shape[i]);
      n++;
    }
    return {
      series,
      summary: {
        depth: summarize(ts, series.depth, phs),
        shape: summarize(ts, series.shape, phs),
        blend: summarize(ts, series.blend, phs),
      },
      disagreement: Math.round(n ? gap / n : 0),
    };
  };

  const iC = nearest(ts, contact);
  let separation = 0;
  for (let i = 0; i <= iC; i++) separation = Math.max(separation, pelvisSeries.blend[i] - shSeries.blend[i]);

  return {
    ok: true,
    t: ts,
    pelvis: seg(pelvisSeries),
    shoulders: seg(shSeries),
    separation: Math.round(separation),
    depthCoverage,
    fps,
  };
}
