// Tee mode: the ball sits still until the bat hits it, so we know where contact happens before the swing starts.
//
// The motion finder (motion.ts) learns the background, and a ball resting on a tee becomes part of that background.
// When the bat knocks it off, two things show up at once:
//  1. The empty tee. Where the ball was, the picture now shows what was behind it. That spot differs from the learned
//     background in a ball-shaped patch that doesn't move and lasts until the background catches up (a few hundred
//     ms). We call it the tee mark. It says exactly where contact happened, how big the ball looked standing still
//     (no motion blur: a cleaner ruler than any flying ball), and roughly when (the first frame it shows up).
//  2. The batted ball, a smooth track leaving from that spot. In slow motion, running its first frames back to the
//     tee mark gives contact time to about a millisecond.
// No pitch is needed for any of this, which is why tee work tracks more reliably than live pitching.
//
// Pure TypeScript (no browser APIs), so it is unit-tested directly.

import { median } from "./ballflight";
import { L, frameHasBody, hands, px } from "./geometry";
import { cleanObs, summarize, type BallObs, type MotionFrame, type Track, type TrackSummary } from "./motion";
import type { FrameGeometry, PoseFrame, SwingMode } from "./types";

export type { SwingMode };

export type TeeMark = {
  /** Where the ball sat, in motion-frame pixels. */
  x: number;
  y: number;
  /** The ball's width at rest, pixels (left to right, so the tee's cup hiding its bottom doesn't matter). */
  d: number;
  /** Real ms of the first frame the empty tee showed. */
  t: number;
  /** Frames the empty spot stayed visible. */
  n: number;
  /** Each frame's width reading, for the ball-size ruler. */
  ds: number[];
};

export type TeeSearch = {
  /** Real-ms window the ball must leave the tee in (from launch to a little after peak hand speed). */
  from: number;
  to: number;
  /** Contact has to happen within reach of the bat: hands at contact (pixels) and the bat's reach (pixels). */
  near?: { x: number; y: number; r: number } | null;
  /** The tee's height range in pixels (top, bottom): between the shoulders and the ankles. */
  yRange?: [number, number] | null;
};

export type TeeContact = {
  tee: TeeMark | null;
  /** The ball off the bat, when it was tracked (slow motion). */
  batted: BallObs[] | null;
  /** Contact time, real ms, or null. */
  contactT: number | null;
  /** ± on contactT, ms. */
  contactPm: number;
  /** "flight": the batted ball run back to the tee (slow motion, ~1 ms). "tee": the frame the tee showed empty. */
  contactFrom: "flight" | "tee" | null;
  /** Did the ball leave the tee? null = couldn't tell (no tee mark and no batted ball). */
  leftTee: boolean | null;
};

/**
 * Where to look for the ball leaving the tee, from body tracking: between launch and a little after peak hand speed,
 * within the bat's reach of the hands, and between the ankles and just above the shoulders.
 * `toMotion` turns image pixels into motion-frame pixels; `pxPerIn` is in motion-frame pixels.
 */
export function teeSearchFromPose(
  pose: PoseFrame[],
  win: { launch: number; peak: number },
  g: FrameGeometry,
  toMotion: number,
  pxPerIn: number | null,
  batLengthIn = 34,
): TeeSearch {
  const s: TeeSearch = { from: win.launch - 40, to: win.peak + 250 };
  const bodies = pose.filter((f) => frameHasBody(f));
  if (!bodies.length) return s;
  const atPeak = bodies.reduce((b, f) => (Math.abs(f.t - win.peak) < Math.abs(b.t - win.peak) ? f : b));
  const lm = atPeak.lm!;
  const h = hands(lm, g);
  if (pxPerIn && pxPerIn > 0) {
    // Grip to sweet spot is under a bat length; the hands also travel a little between peak speed and contact.
    s.near = { x: h.x * toMotion, y: h.y * toMotion, r: (batLengthIn + 14) * pxPerIn };
  }
  const sh = Math.min(px(lm[L.leftShoulder], g).y, px(lm[L.rightShoulder], g).y);
  const an = Math.max(px(lm[L.leftAnkle], g).y, px(lm[L.rightAnkle], g).y);
  if (an > sh) s.yRange = [(sh - 0.3 * (an - sh)) * toMotion, an * toMotion];
  return s;
}

/** Typical gap between frames, ms. */
export function frameGapMs(times: number[]): number {
  const gaps: number[] = [];
  for (let i = 1; i < times.length; i++) if (times[i] > times[i - 1]) gaps.push(times[i] - times[i - 1]);
  return gaps.length ? median(gaps) : 33;
}

/**
 * Empty-tee candidates: ball-sized round marks that appear inside the search window and then sit still, best first.
 * The ball's own flight never qualifies (it moves several widths a frame). With `frames`, a mark must also appear
 * where the picture had been quiet just before (a ball sitting still), which rules out the flicker at a moving body's
 * edges.
 */
export function findTeeMarks(tracks: Track[], s: TeeSearch, dtMs: number, frames?: MotionFrame[]): TeeMark[] {
  const out: { score: number; mark: TeeMark }[] = [];
  for (const tr of tracks) {
    const o = tr.obs;
    if (o.length < 3) continue;
    const t0 = o[0].t;
    if (t0 < s.from || t0 > s.to) continue;
    // It has to last: at least three frames and long enough to rule out a flicker.
    if (o[o.length - 1].t - t0 < Math.max(2 * dtMs, 25)) continue;
    const ds = o.map((p) => p.dh ?? p.d);
    const x = median(o.map((p) => p.x));
    const y = median(o.map((p) => p.y));
    const d = median(ds);
    // Stays put and keeps its size: a ball's empty spot doesn't move or grow. (The first sighting can be merged with
    // the leaving ball, so it doesn't count.)
    const rest = o.slice(1);
    const drift = rest.reduce((m, p) => Math.max(m, Math.hypot(p.x - x, p.y - y)), 0);
    if (drift > 0.3 * d + 1) continue;
    const dRest = median(ds.slice(1));
    const spread = median(ds.slice(1).map((v) => Math.abs(v - dRest)));
    if (spread > 0.12 * dRest + 0.5) continue;
    const dLast = ds[ds.length - 1];
    if (Math.abs(dLast - ds[1]) > 0.1 * dRest + 1) continue;
    if (s.yRange && (y < s.yRange[0] || y > s.yRange[1])) continue;
    if (s.near && Math.hypot(x - s.near.x, y - s.near.y) > s.near.r) continue;
    if (frames && !quietBefore(frames, x, y, t0)) continue;
    // Prefer the mark that lasts longest and shows up first.
    const score = o.length - (t0 - s.from) / Math.max(1, 4 * dtMs);
    out.push({ score, mark: { x, y, d, t: t0, n: o.length, ds: ds.slice(1) } });
  }
  return out.sort((a, b) => b.score - a.score).map((m) => m.mark);
}

/** Nothing was moving over this spot from 200 ms to 60 ms before the mark appeared (the bat only arrives at the end). A spot with no frames to check can't pass. */
function quietBefore(frames: MotionFrame[], x: number, y: number, t0: number): boolean {
  let seen = 0;
  let busy = 0;
  for (const f of frames) {
    if (f.t < t0 - 200 || f.t > t0 - 60) continue;
    seen++;
    if (f.blobs.some((b) => x >= b.minX && x <= b.maxX && y >= b.minY && y <= b.maxY)) busy++;
  }
  return seen >= 2 && busy <= 0.25 * seen;
}

/** The best empty-tee mark, or null. */
export function findTeeMark(tracks: Track[], s: TeeSearch, dtMs: number, frames?: MotionFrame[]): TeeMark | null {
  return findTeeMarks(tracks, s, dtMs, frames)[0] ?? null;
}

/** The ball off the tee: a smooth track that leaves from the tee mark (or, without one, from inside the window). */
export function findTeeBatted(tracks: Track[], tee: TeeMark | null, s: TeeSearch, dtMs: number): TrackSummary | null {
  let best: { score: number; sum: TrackSummary } | null = null;
  for (const tr of tracks) {
    const sum = summarize(cleanObs(tr));
    if (sum.n < 4 || sum.travel < 2.5 || sum.roughness > 0.35) continue;
    const first = sum.track.obs[0];
    let score = sum.n;
    if (tee) {
      if (first.t < tee.t - 4 * dtMs - 30 || first.t > tee.t + 3 * dtMs + 4) continue;
      if (Math.abs(sum.dAvg - tee.d) > 0.45 * tee.d) continue;
      // Running the track back must bring it through the tee.
      const miss = missDistance(sum, tee);
      if (miss > 2 * tee.d) continue;
      // It has to be heading away from the tee, not toward it.
      if ((first.x - tee.x) * sum.vx + (first.y - tee.y) * sum.vy < 0) continue;
      score -= miss / tee.d;
    } else {
      if (first.t < s.from || first.t > s.to) continue;
      if (s.near && Math.hypot(first.x - s.near.x, first.y - s.near.y) > s.near.r * 1.3) continue;
      if (s.yRange && (first.y < s.yRange[0] || first.y > s.yRange[1])) continue;
    }
    if (!best || score > best.score) best = { score, sum };
  }
  return best?.sum ?? null;
}

/** Closest approach of the batted ball's straight-line path (run backward) to the tee, pixels. */
function missDistance(sum: TrackSummary, tee: TeeMark): number {
  const f = sum.track.obs[0];
  const v = Math.hypot(sum.vx, sum.vy);
  if (v < 1e-6) return Math.hypot(f.x - tee.x, f.y - tee.y);
  const ux = sum.vx / v;
  const uy = sum.vy / v;
  return Math.abs((tee.x - f.x) * uy - (tee.y - f.y) * ux);
}

/**
 * When the ball left the tee: the batted ball's first frames run backward to the tee mark (slow motion), or else the
 * first frame the tee showed empty.
 */
export function teeContact(tracks: Track[], s: TeeSearch, dtMs: number, frames?: MotionFrame[]): TeeContact {
  // A mark with a ball flying away from it beats a mark on its own.
  const marks = findTeeMarks(tracks, s, dtMs, frames);
  let tee: TeeMark | null = marks[0] ?? null;
  let batted: TrackSummary | null = null;
  for (const m of marks.slice(0, 6)) {
    const b = findTeeBatted(tracks, m, s, dtMs);
    if (b) {
      tee = m;
      batted = b;
      break;
    }
  }
  if (!tee) batted = findTeeBatted(tracks, null, s, dtMs);
  if (batted && tee) {
    const obs = batted.track.obs.slice(0, Math.min(8, batted.n));
    const fit = lineFit(obs);
    if (fit) {
      // Time at which the straight-line path passes closest to the tee.
      const v2 = fit.vx * fit.vx + fit.vy * fit.vy;
      const tStar = fit.t0 + ((tee.x - fit.x0) * fit.vx + (tee.y - fit.y0) * fit.vy) / Math.max(1e-9, v2);
      const tc = Math.min(obs[0].t, Math.max(obs[0].t - 3 * dtMs - 10, tStar * 1000));
      return { tee, batted: batted.track.obs, contactT: tc, contactPm: Math.max(0.5, dtMs * 0.25), contactFrom: "flight", leftTee: true };
    }
  }
  if (tee) {
    // The empty tee first shows up zero to two frames after contact (the bat and the leaving ball can still cover it).
    return { tee, batted: null, contactT: tee.t - dtMs / 2, contactPm: Math.max(dtMs, 10), contactFrom: "tee", leftTee: true };
  }
  if (batted) {
    return { tee: null, batted: batted.track.obs, contactT: batted.t0 - dtMs / 2, contactPm: dtMs, contactFrom: "flight", leftTee: true };
  }
  return { tee: null, batted: null, contactT: null, contactPm: 0, contactFrom: null, leftTee: null };
}

/** Straight-line fit x(t), y(t); t in seconds from the first sighting. */
function lineFit(obs: BallObs[]): { t0: number; x0: number; y0: number; vx: number; vy: number } | null {
  if (obs.length < 2) return null;
  const t0 = obs[0].t / 1000;
  const ts = obs.map((o) => o.t / 1000 - t0);
  const n = ts.length;
  const mt = ts.reduce((a, b) => a + b, 0) / n;
  const mx = obs.reduce((a, o) => a + o.x, 0) / n;
  const my = obs.reduce((a, o) => a + o.y, 0) / n;
  let sxx = 0;
  let sx = 0;
  let sy = 0;
  for (let i = 0; i < n; i++) {
    const dt = ts[i] - mt;
    sxx += dt * dt;
    sx += dt * (obs[i].x - mx);
    sy += dt * (obs[i].y - my);
  }
  if (sxx <= 0) return null;
  const vx = sx / sxx;
  const vy = sy / sxx;
  return { t0, x0: mx - vx * mt, y0: my - vy * mt, vx, vy };
}
