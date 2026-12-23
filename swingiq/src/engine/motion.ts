// Finds the ball in slow-motion frames. Pure TypeScript (no browser APIs): frames come in as RGBA pixel arrays.
//
// The camera sits still on a stand, so anything that differs from the recent background is moving. A softball is a
// small, round, fast mover; the batter is a big one. Each frame becomes a list of moving blobs; ball-sized round blobs
// are linked frame to frame into tracks; the pitch and the batted ball are the two tracks that meet at the bat.

import { cleanTrack, fitPitch, polyFit } from "./ballflight";
import type { HitFrom } from "./types";

export type Blob = {
  area: number;
  cx: number;
  cy: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  /** Widths along the blob's long and short axes from its moments, pixels (a disk of diameter D gives D for both). */
  major: number;
  minor: number;
  /** Pixel extent straight across the short axis: a motion-blurred ball's true diameter. */
  width: number;
  /** Mean and peak difference from the background, 0–255. */
  contrast: number;
  peak: number;
  /**
   * The width again from brightness alone, edge spill already taken off. Set when the blob is ball-sized and stands
   * out clearly in brightness. Video keeps color at half resolution (4:2:0), so a small ball's color bleeds about a
   * pixel past its edge, which the full mask picks up; its brightness doesn't.
   */
  lumaD?: number;
};

export type MotionFrame = {
  t: number;
  w: number;
  h: number;
  /** The difference that counted as "moving" in this frame. */
  thr: number;
  blobs: Blob[];
};

export type MotionOptions = {
  /** How quickly the background forgets, in real milliseconds. */
  tauMs?: number;
  /** How much history to keep, in real milliseconds. */
  keepMs?: number;
  /** Ignore specks smaller than this many pixels. */
  minArea?: number;
};

/** Per-frame motion finder with a running background. Feed frames in time order; times in real milliseconds. */
export class MotionTracker {
  readonly w: number;
  readonly h: number;
  private bgY: Float32Array;
  private bgB: Float32Array;
  /** Typical frame-to-frame wobble of each pixel's background (fine edges shimmer under compression). */
  private devY: Float32Array;
  private devB: Float32Array;
  private curY: Uint8Array;
  private curB: Uint8Array;
  private lastT = NaN;
  private n = 0;
  private buf: MotionFrame[] = [];
  private opts: Required<MotionOptions>;

  constructor(w: number, h: number, opts: MotionOptions = {}) {
    this.w = w;
    this.h = h;
    this.bgY = new Float32Array(w * h);
    this.bgB = new Float32Array(w * h);
    this.devY = new Float32Array(w * h).fill(2);
    this.devB = new Float32Array(w * h).fill(2);
    this.curY = new Uint8Array(w * h);
    this.curB = new Uint8Array(w * h);
    this.opts = { tauMs: opts.tauMs ?? 150, keepMs: opts.keepMs ?? 5000, minArea: opts.minArea ?? 5 };
  }

  /** Adds one frame (RGBA, w×h). Returns that frame's moving blobs, or null while the background is warming up. */
  push(t: number, rgba: ArrayLike<number>): MotionFrame | null {
    const { w, h } = this;
    const N = w * h;
    const Y = this.curY;
    const B = this.curB;
    for (let i = 0, j = 0; i < N; i++, j += 4) {
      Y[i] = (rgba[j] * 77 + rgba[j + 1] * 150 + rgba[j + 2] * 29) >> 8;
      B[i] = rgba[j + 2];
    }
    if (this.n === 0) {
      for (let i = 0; i < N; i++) {
        this.bgY[i] = Y[i];
        this.bgB[i] = B[i];
      }
      this.n = 1;
      this.lastT = t;
      return null;
    }
    const dt = Math.max(0.1, t - this.lastT);
    this.lastT = t;
    const alpha = Math.min(0.5, Math.max(0.005, 1 - Math.exp(-dt / this.opts.tauMs)));
    const warm = this.n >= 4;
    this.n++;

    // Noise floor from a sparse sample, so the threshold adapts to grain and compression.
    const hy = new Uint32Array(256);
    const hb = new Uint32Array(256);
    let samples = 0;
    for (let i = 0; i < N; i += 23) {
      hy[Math.min(255, Math.abs(Y[i] - this.bgY[i]) | 0)]++;
      hb[Math.min(255, Math.abs(B[i] - this.bgB[i]) | 0)]++;
      samples++;
    }
    const tY = Math.max(14, 3 * histMedian(hy, samples) + 8);
    const tB = Math.max(16, 3 * histMedian(hb, samples) + 10);

    // Moving pixels as horizontal runs (row, x0, x1 exclusive), merging 1-pixel gaps.
    const runs: number[] = [];
    const runSum: number[] = [];
    const runMax: number[] = [];
    for (let y = 0; y < h; y++) {
      let x0 = -1;
      let gap = 0;
      let sum = 0;
      let mx = 0;
      let lastFg = -1;
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const i = row + x;
        const dy = Math.abs(Y[i] - this.bgY[i]);
        const db = Math.abs(B[i] - this.bgB[i]);
        // A pixel that always shimmers (a fence wire, a light pole) needs a bigger change to count as moving.
        const fg = dy > Math.max(tY, 3.5 * this.devY[i] + 6) || db > Math.max(tB, 3.5 * this.devB[i] + 6);
        if (fg) {
          if (x0 < 0) x0 = x;
          gap = 0;
          lastFg = x;
          const dd = Math.max(dy, db);
          sum += dd;
          if (dd > mx) mx = dd;
          this.bgY[i] += alpha * 0.25 * (Y[i] - this.bgY[i]);
          this.bgB[i] += alpha * 0.25 * (B[i] - this.bgB[i]);
        } else {
          if (x0 >= 0 && ++gap > 1) {
            runs.push(y, x0, lastFg + 1);
            runSum.push(sum);
            runMax.push(mx);
            x0 = -1;
            sum = 0;
            mx = 0;
          }
          this.bgY[i] += alpha * (Y[i] - this.bgY[i]);
          this.bgB[i] += alpha * (B[i] - this.bgB[i]);
          this.devY[i] += alpha * (dy - this.devY[i]);
          this.devB[i] += alpha * (db - this.devB[i]);
        }
      }
      if (x0 >= 0) {
        runs.push(y, x0, lastFg + 1);
        runSum.push(sum);
        runMax.push(mx);
      }
    }
    if (!warm) return null;
    // A frame where much of the picture "moved" is a camera bump or exposure jump: skip it.
    const nRuns = runs.length / 3;
    let fgPx = 0;
    for (let r = 0; r < nRuns; r++) fgPx += runs[r * 3 + 2] - runs[r * 3 + 1];
    const blobs = fgPx > N * 0.35 ? [] : blobsFromRuns(runs, runSum, this.opts.minArea, runMax);
    for (const b of blobs) if (b.area <= LUMA_MAX_AREA) this.lumaWidth(b, tY);
    const frame: MotionFrame = { t, w, h, thr: Math.min(tY, tB), blobs };
    this.buf.push(frame);
    while (this.buf.length && t - this.buf[0].t > this.opts.keepMs) this.buf.shift();
    return frame;
  }

  /** Sets `b.lumaD`: the blob's width across its short axis from the brightness change alone (see `Blob.lumaD`). */
  private lumaWidth(b: Blob, tY: number) {
    const { w, h } = this;
    const x0 = Math.max(0, Math.floor(b.minX) - 1);
    const x1 = Math.min(w - 1, Math.ceil(b.maxX) + 1);
    const y0 = Math.max(0, Math.floor(b.minY) - 1);
    const y1 = Math.min(h - 1, Math.ceil(b.maxY) + 1);
    let a = 0;
    let sx = 0;
    let sy = 0;
    let sxx = 0;
    let syy = 0;
    let sxy = 0;
    let pk = 0;
    const lit = (i: number) => Math.abs(this.curY[i] - this.bgY[i]) > Math.max(tY, 3.5 * this.devY[i] + 6);
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const i = y * w + x;
        if (!lit(i)) continue;
        const px = x + 0.5;
        const py = y + 0.5;
        a++;
        sx += px;
        sy += py;
        sxx += px * px + 1 / 12;
        syy += py * py + 1 / 12;
        sxy += px * py;
        pk = Math.max(pk, Math.abs(this.curY[i] - this.bgY[i]));
      }
    // Only when brightness alone shows most of the ball, clearly: a ball against a sky of the same brightness is seen
    // by its color, and keeps the full mask's width.
    if (a < Math.max(5, 0.5 * b.area) || pk < 2 * tY) return;
    const cx = sx / a;
    const cy = sy / a;
    const vxx = sxx / a - cx * cx;
    const vyy = syy / a - cy * cy;
    const vxy = sxy / a - cx * cy;
    const tr = (vxx + vyy) / 2;
    const disc = Math.sqrt(Math.max(0, ((vxx - vyy) / 2) ** 2 + vxy * vxy));
    const lMin = tr - disc;
    let nx = vxy;
    let ny = lMin - vxx;
    if (Math.abs(nx) + Math.abs(ny) < 1e-9) {
      nx = vxx <= vyy ? 1 : 0;
      ny = vxx <= vyy ? 0 : 1;
    }
    const nn = Math.hypot(nx, ny);
    let lo = Infinity;
    let hi = -Infinity;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        if (!lit(y * w + x)) continue;
        const s2 = ((x + 0.5 - cx) * nx + (y + 0.5 - cy) * ny) / nn;
        lo = Math.min(lo, s2);
        hi = Math.max(hi, s2);
      }
    const minor = 4 * Math.sqrt(Math.max(0, lMin));
    b.lumaD = ballWidth({ ...b, width: hi - lo + 1, minor, peak: pk, lumaD: undefined }, tY);
  }

  frames(t0 = -Infinity, t1 = Infinity): MotionFrame[] {
    return this.buf.filter((f) => f.t >= t0 && f.t <= t1);
  }
}

/** Biggest blob worth sizing by brightness: a ball close to the camera on a large frame, motion blur included. */
const LUMA_MAX_AREA = 6000;

function histMedian(hist: Uint32Array, total: number): number {
  let acc = 0;
  for (let i = 0; i < 256; i++) {
    acc += hist[i];
    if (acc * 2 >= total) return i;
  }
  return 255;
}

/** Connected moving regions from runs (8-connected), with shape statistics. */
export function blobsFromRuns(runs: number[], runSum: number[], minArea: number, runMax?: number[]): Blob[] {
  const n = runs.length / 3;
  const parent = new Int32Array(n);
  for (let i = 0; i < n; i++) parent[i] = i;
  const find = (a: number): number => {
    while (parent[a] !== a) {
      parent[a] = parent[parent[a]];
      a = parent[a];
    }
    return a;
  };
  // Runs are in row order; compare each row with the one above.
  let prevStart = 0;
  let prevEnd = 0;
  let i = 0;
  while (i < n) {
    const y = runs[i * 3];
    let j = i;
    while (j < n && runs[j * 3] === y) j++;
    if (prevEnd > prevStart && runs[prevStart * 3] === y - 1) {
      let p = prevStart;
      for (let c = i; c < j; c++) {
        const cx0 = runs[c * 3 + 1];
        const cx1 = runs[c * 3 + 2];
        while (p < prevEnd && runs[p * 3 + 2] < cx0) p++;
        for (let q = p; q < prevEnd && runs[q * 3 + 1] <= cx1; q++) {
          const ra = find(c);
          const rb = find(q);
          if (ra !== rb) parent[ra] = rb;
        }
      }
    }
    prevStart = i;
    prevEnd = j;
    i = j;
  }
  type Acc = { a: number; sx: number; sy: number; sxx: number; syy: number; sxy: number; minX: number; maxX: number; minY: number; maxY: number; d: number; pk: number };
  const acc = new Map<number, Acc>();
  for (let r = 0; r < n; r++) {
    const root = find(r);
    const y = runs[r * 3] + 0.5;
    const x0 = runs[r * 3 + 1];
    const x1 = runs[r * 3 + 2];
    const len = x1 - x0;
    // Pixel centers are at x + 0.5.
    const sx = len * ((x0 + x1) / 2);
    // Σ(x + 0.5)² over the run, plus each pixel's own spread (1/12) so a sampled disk matches a real one.
    const sxx = sumSq(x1) - sumSq(x0) + sx - 0.25 * len + len / 12;
    let s = acc.get(root);
    if (!s) {
      s = { a: 0, sx: 0, sy: 0, sxx: 0, syy: 0, sxy: 0, minX: x0, maxX: x1, minY: y, maxY: y, d: 0, pk: 0 };
      acc.set(root, s);
    }
    s.a += len;
    s.sx += sx;
    s.sy += len * y;
    s.sxx += sxx;
    s.syy += len * y * y + len / 12;
    s.sxy += y * sx;
    s.minX = Math.min(s.minX, x0);
    s.maxX = Math.max(s.maxX, x1);
    s.minY = Math.min(s.minY, y);
    s.maxY = Math.max(s.maxY, y);
    s.d += runSum[r];
    if (runMax && runMax[r] > s.pk) s.pk = runMax[r];
  }
  const out = new Map<number, Blob & { nx: number; ny: number; lo: number; hi: number }>();
  for (const [root, s] of acc) {
    if (s.a < minArea) continue;
    const cx = s.sx / s.a;
    const cy = s.sy / s.a;
    const vxx = s.sxx / s.a - cx * cx;
    const vyy = s.syy / s.a - cy * cy;
    const vxy = s.sxy / s.a - cx * cy;
    const tr = (vxx + vyy) / 2;
    const disc = Math.sqrt(Math.max(0, ((vxx - vyy) / 2) ** 2 + vxy * vxy));
    // Short-axis direction: eigenvector of the smaller eigenvalue.
    const lMin = tr - disc;
    let nx = vxy;
    let ny = lMin - vxx;
    if (Math.abs(nx) + Math.abs(ny) < 1e-9) {
      nx = vxx <= vyy ? 1 : 0;
      ny = vxx <= vyy ? 0 : 1;
    }
    const nn = Math.hypot(nx, ny);
    out.set(root, {
      area: s.a,
      cx,
      cy,
      minX: s.minX,
      maxX: s.maxX,
      minY: s.minY - 0.5,
      maxY: s.maxY + 0.5,
      major: 4 * Math.sqrt(Math.max(0, tr + disc)),
      minor: 4 * Math.sqrt(Math.max(0, lMin)),
      width: 0,
      contrast: s.d / s.a,
      peak: s.pk || s.d / s.a,
      nx: nx / nn,
      ny: ny / nn,
      lo: Infinity,
      hi: -Infinity,
    });
  }
  // Extent across the short axis (runs are straight, so their ends bound it).
  for (let r = 0; r < n; r++) {
    const b = out.get(find(r));
    if (!b) continue;
    const y = runs[r * 3] + 0.5 - b.cy;
    const xa = runs[r * 3 + 1] + 0.5 - b.cx;
    const xb = runs[r * 3 + 2] - 0.5 - b.cx;
    const sa = xa * b.nx + y * b.ny;
    const sb = xb * b.nx + y * b.ny;
    b.lo = Math.min(b.lo, sa, sb);
    b.hi = Math.max(b.hi, sa, sb);
  }
  const res: Blob[] = [];
  for (const b of out.values()) {
    res.push({
      area: b.area,
      cx: b.cx,
      cy: b.cy,
      minX: b.minX,
      maxX: b.maxX,
      minY: b.minY,
      maxY: b.maxY,
      major: b.major,
      minor: b.minor,
      width: b.hi - b.lo + 1,
      contrast: b.contrast,
      peak: b.peak,
    });
  }
  return res;
}

/** Sum of (x + 0.5)² for x in [0, m): pixel-center second moment helper. */
function sumSq(m: number): number {
  // Σ_{x<m} x² = (m−1)m(2m−1)/6; the +x and +0.25 terms of (x+0.5)² are added by the caller.
  return ((m - 1) * m * (2 * m - 1)) / 6;
}

// ---------------------------------------------------------------- ball tracks

export type BallObs = {
  t: number;
  x: number;
  y: number;
  d: number;
  area: number;
  /** Width from brightness alone, when brightness showed the ball clearly (see `Blob.lumaD`). */
  dl?: number;
};
export type Track = { obs: BallObs[] };

/** Ball-sized, roughly round blobs (a fast ball smears into a short streak, so some stretch is allowed). */
export function ballCandidates(f: MotionFrame, dMin: number, dMax: number): BallObs[] {
  const out: BallObs[] = [];
  for (const b of f.blobs) {
    if (b.minor < dMin || b.minor > dMax) continue;
    if (b.major > b.minor * 5) continue;
    const fill = b.area / ((Math.PI / 4) * b.major * b.minor);
    if (fill < 0.6) continue;
    // Cut off by the edge of the picture: position and size would both be wrong.
    if (b.minX <= 1 || b.minY <= 1 || b.maxX >= f.w - 1 || b.maxY >= f.h - 1) continue;
    out.push({ t: f.t, x: b.cx, y: b.cy, d: ballWidth(b, f.thr), area: b.area, ...(b.lumaD !== undefined ? { dl: b.lumaD } : {}) });
  }
  return out;
}

/**
 * The ball's true diameter from its mask. A soft edge counts as "moving" wherever its share of the ball's contrast
 * beats the threshold, so a high-contrast ball's mask spills about half an edge-width past the real edge on each side
 * (and a faint ball's falls short). Corrected using the ball's peak contrast against the frame's threshold.
 */
export function ballWidth(b: Blob, thr: number, edgePx = 1.2): number {
  const w = Math.min(b.width, b.minor * 1.2);
  const spill = Math.max(-0.4, Math.min(0.45, 0.5 - thr / Math.max(1, b.peak))) * edgePx;
  return Math.max(1, w - 2 * spill);
}

/**
 * Links ball candidates frame to frame. `vMaxPx` is the fastest plausible ball, pixels per second (times are in
 * real milliseconds on the frames, seconds on the output's speed math).
 */
export function buildTracks(frames: MotionFrame[], dMin: number, dMax: number, vMaxPx: number): Track[] {
  const active: Track[] = [];
  const done: Track[] = [];
  let lastDt = 0;
  for (let k = 0; k < frames.length; k++) {
    const f = frames[k];
    if (k > 0) lastDt = f.t - frames[k - 1].t;
    const cands = ballCandidates(f, dMin, dMax);
    // Retire tracks that have gone quiet. An established track coasts longer: the ball can pass behind a pole or
    // blend into a fence wire for a few frames.
    for (let a = active.length - 1; a >= 0; a--) {
      const o = active[a].obs;
      const quiet = f.t - o[o.length - 1].t;
      if (quiet > (o.length >= 5 ? Math.max(10 * lastDt, 30) : Math.max(4 * lastDt, 12))) done.push(...active.splice(a, 1));
    }
    const pairs: { a: number; c: number; cost: number }[] = [];
    for (let a = 0; a < active.length; a++) {
      const o = active[a].obs;
      const last = o[o.length - 1];
      const dT = (f.t - last.t) / 1000;
      const dAvg = o.reduce((s, p) => s + p.d, 0) / o.length;
      let px = last.x;
      let py = last.y;
      let gate: number;
      if (o.length >= 2) {
        const prev = o[o.length - 2];
        const pdt = (last.t - prev.t) / 1000;
        const vx = (last.x - prev.x) / pdt;
        const vy = (last.y - prev.y) / pdt;
        px += vx * dT;
        py += vy * dT;
        gate = 1.2 * dAvg + 0.35 * Math.hypot(vx, vy) * dT;
      } else {
        gate = vMaxPx * dT + dAvg;
      }
      for (let c = 0; c < cands.length; c++) {
        const cd = cands[c];
        // Size can change (blur, depth) but not jump: tighter once the track has settled.
        if (Math.abs(cd.d - dAvg) > (o.length >= 5 ? 0.3 : 0.6) * dAvg + 2) continue;
        const dist = Math.hypot(cd.x - px, cd.y - py);
        if (dist <= gate) pairs.push({ a, c, cost: dist / gate + (o.length >= 2 ? 0 : 0.5) });
      }
    }
    pairs.sort((p, q) => p.cost - q.cost);
    const usedA = new Set<number>();
    const usedC = new Set<number>();
    for (const p of pairs) {
      if (usedA.has(p.a) || usedC.has(p.c)) continue;
      usedA.add(p.a);
      usedC.add(p.c);
      active[p.a].obs.push(cands[p.c]);
    }
    for (let c = 0; c < cands.length; c++) if (!usedC.has(c)) active.push({ obs: [cands[c]] });
  }
  return [...done, ...active].filter((t) => t.obs.length >= 3);
}

export type TrackSummary = {
  track: Track;
  n: number;
  t0: number;
  t1: number;
  /** Average velocity, px/s. */
  vx: number;
  vy: number;
  speed: number;
  /** Straight-line distance from first to last sighting, in ball widths. */
  travel: number;
  /** Quadratic-fit residual relative to ball width (smooth flight is small). */
  roughness: number;
  dAvg: number;
};

export function summarize(track: Track): TrackSummary {
  const o = track.obs;
  const t0 = o[0].t;
  const ts = o.map((p) => (p.t - t0) / 1000);
  const dAvg = o.reduce((s, p) => s + p.d, 0) / o.length;
  const lin = (vals: number[]) => {
    const n = vals.length;
    const mt = ts.reduce((s, v) => s + v, 0) / n;
    const mv = vals.reduce((s, v) => s + v, 0) / n;
    let num = 0;
    let den = 0;
    for (let i = 0; i < n; i++) {
      num += (ts[i] - mt) * (vals[i] - mv);
      den += (ts[i] - mt) ** 2;
    }
    return den > 0 ? num / den : 0;
  };
  const vx = lin(o.map((p) => p.x));
  const vy = lin(o.map((p) => p.y));
  let rough = 0;
  if (o.length >= 4) {
    rough = (quadResidual(ts, o.map((p) => p.x)) + quadResidual(ts, o.map((p) => p.y))) / Math.max(1, dAvg);
  }
  const travel = Math.hypot(o[o.length - 1].x - o[0].x, o[o.length - 1].y - o[0].y) / Math.max(1, dAvg);
  return { track, n: o.length, t0, t1: o[o.length - 1].t, vx, vy, speed: Math.hypot(vx, vy), travel, roughness: rough, dAvg };
}

function quadResidual(ts: number[], ys: number[]): number {
  // RMS residual of a quadratic fit, via normal equations.
  const n = ts.length;
  let s0 = 0, s1 = 0, s2 = 0, s3 = 0, s4 = 0, b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < n; i++) {
    const t = ts[i];
    const t2 = t * t;
    s0 += 1; s1 += t; s2 += t2; s3 += t2 * t; s4 += t2 * t2;
    b0 += ys[i]; b1 += t * ys[i]; b2 += t2 * ys[i];
  }
  const M = [[s0, s1, s2], [s1, s2, s3], [s2, s3, s4]];
  const det = (m: number[][]) =>
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const D = det(M);
  if (Math.abs(D) < 1e-18) return 0;
  const col = (k: number) => M.map((r, i) => r.map((v, j) => (j === k ? [b0, b1, b2][i] : v)));
  const c = [det(col(0)) / D, det(col(1)) / D, det(col(2)) / D];
  let ss = 0;
  for (let i = 0; i < n; i++) ss += (ys[i] - (c[0] + c[1] * ts[i] + c[2] * ts[i] * ts[i])) ** 2;
  return Math.sqrt(ss / n);
}

export type Hit = {
  /** The ball on its way in: a pitch or a toss. Nothing for a tee. */
  pitch: BallObs[] | null;
  batted: BallObs[] | null;
  /** Bat-ball contact, from where the two tracks meet, or where the ball sat on the tee. Time in real ms. */
  contact: { t: number; x: number; y: number } | null;
  /** null when the ball off the bat was seen but not where it came from. */
  from: HitFrom | null;
  /** Off a tee: the ball's width standing still, from the empty spot it left behind. No motion blur in it. */
  restD: number | null;
};

const NO_HIT: Hit = { pitch: null, batted: null, contact: null, from: null, restD: null };

/** The same track without sightings that don't fit it (ball merged with the bat for a frame, etc.). */
export function cleanObs(track: Track): Track {
  if (track.obs.length < 5) return track;
  const pts = track.obs.map((o) => ({ t: o.t / 1000, x: o.x, y: o.y, d: o.d, o }));
  const kept = cleanTrack(pts, track.obs.length >= 8 ? 2 : 1) as typeof pts;
  return { obs: kept.map((k) => k.o) };
}

/**
 * The track up to where something stops or turns the ball: a cage net, a screen, a bounce. Tees are mostly hit into a
 * net a few feet away, and counting the ball slowing down in it would read low.
 */
export function freeFlight(track: Track): Track {
  const o = track.obs;
  const steps: { v: number; ux: number; uy: number }[] = [];
  for (let i = 1; i < o.length; i++) {
    const dx = o[i].x - o[i - 1].x;
    const dy = o[i].y - o[i - 1].y;
    const len = Math.hypot(dx, dy);
    const cur = { v: len / Math.max(0.01, o[i].t - o[i - 1].t), ux: len ? dx / len : 0, uy: len ? dy / len : 0 };
    // Steps of a pixel or two are mostly rounding.
    if (steps.length >= 3 && len < 0.35 * o[i].d && steps[steps.length - 1].v * (o[i].t - o[i - 1].t) < 0.5 * o[i].d) {
      steps.push(cur);
      continue;
    }
    if (steps.length >= 3) {
      const recent = steps.slice(-4);
      const vs = recent.map((r) => r.v).sort((p, q) => p - q);
      const usual = (vs[(vs.length - 1) >> 1] + vs[vs.length >> 1]) / 2;
      const turn = recent.reduce((acc, r) => acc + r.ux * cur.ux + r.uy * cur.uy, 0) / recent.length;
      if (cur.v < 0.65 * usual || turn < 0.9) {
        // It takes a frame or two to show, and by then the ball is half in the net (bent path, smeared shape): those
        // go too, as long as enough of the flight is left.
        return { obs: o.slice(0, Math.min(i, Math.max(5, i - 2))) };
      }
    }
    steps.push(cur);
  }
  return track;
}

/** Where and when two tracks meet: the first carried forward along its arc, the second back in a line. */
function meet(p: TrackSummary, b: TrackSummary): { t: number; x: number; y: number; miss: number } {
  const pl = p.track.obs[p.n - 1];
  const bf = b.track.obs[0];
  const arc = fitPitch(p.track.obs.map((o) => ({ t: o.t / 1000, x: o.x, y: o.y, d: o.d })));
  const inAt = (t: number) => (arc ? arc.at(t / 1000) : { x: pl.x + (p.vx * (t - pl.t)) / 1000, y: pl.y + (p.vy * (t - pl.t)) / 1000 });
  let miss = Infinity;
  let at = pl.t;
  for (let t = pl.t; t <= bf.t; t += Math.max(0.25, (bf.t - pl.t) / 20)) {
    const { x: px, y: py } = inAt(t);
    const d = Math.hypot(px - (bf.x + (b.vx * (t - bf.t)) / 1000), py - (bf.y + (b.vy * (t - bf.t)) / 1000));
    if (d < miss) {
      miss = d;
      at = t;
    }
  }
  return { t: at, ...inAt(at), miss };
}

/**
 * Picks the ball coming in and the ball going out.
 *
 * Pitched: two smooth tracks, the second leaving faster in the opposite direction from where the first was heading,
 * meeting at one point. Off a tee nothing comes in; instead the ball leaves an empty spot where it sat, and the ball
 * off the bat traces straight back to it. A side toss is a slow ball ending where the hit begins.
 *
 * `hintT` (real ms) is when body tracking thinks contact was. `outDir` is which way is out toward the pitcher in the
 * picture (+1 right, -1 left), if the hitter's feet show it. `center` is the middle of the picture, pixels.
 */
export function findHit(tracks: Track[], hintT: number | null, outDir: 1 | -1 | null = null, center: { cx: number; cy: number } = { cx: 0, cy: 0 }): Hit {
  const sums = tracks.map((t) => summarize(cleanObs(t))).filter((s) => s.n < 4 || s.roughness < 0.35);
  const outs = tracks.map((t) => summarize(cleanObs(freeFlight(t)))).filter((s) => (s.n < 4 || s.roughness < 0.35) && s.travel >= 2.5);
  let best: { score: number; hit: Hit } | null = null;
  const pitches = sums.filter(isPitch);
  for (const p of pitches) {
    for (const b of outs) {
      if (Math.abs(b.track.obs[0].d - p.dAvg) > 0.45 * p.dAvg) continue;
      const gap = b.t0 - p.t1;
      if (gap < 0 || gap > 45) continue;
      if (p.vx * b.vx >= 0 && Math.abs(p.vx) > 0.2 * p.speed) continue;
      if (b.speed < p.speed) continue;
      const m = meet(p, b);
      const dScale = (p.dAvg + b.dAvg) / 2;
      if (m.miss > 2.5 * dScale) continue;
      const near = hintT === null ? 0 : Math.abs(m.t - hintT) / 60;
      const score = p.n + b.n - near - m.miss / dScale;
      if (!best || score > best.score) {
        best = { score, hit: { pitch: p.track.obs, batted: b.track.obs, contact: { t: m.t, x: m.x, y: m.y }, from: "pitch", restD: null } };
      }
    }
  }
  if (best) return best.hit;
  const launches = outs.filter((b) => isLaunch(b, hintT, outDir)).sort((a, b) => b.n * b.speed - a.n * a.speed);
  for (const find of [offTee, offToss]) {
    for (const b of launches) {
      const hit = find(b, sums);
      if (hit) return hit;
    }
  }
  // The ball off the bat alone (the tee fell over, or the toss came in behind someone). Only when body tracking says
  // this is when the swing met the ball and it left toward the field, and it flew the way a ball does.
  if (hintT !== null && outDir !== null) {
    const b = launches.find((l) => l.n >= 6 && Math.abs(l.t0 - hintT) <= 60 && l.speed > MIN_LONE_SPEED * l.dAvg && keepsItsSpeed(l, center));
    if (b) return { ...NO_HIT, batted: b.track.obs };
  }
  // A lone pitch: swing and miss, or the batted ball left the frame at once.
  const lone = pitches
    .filter((p) => hintT === null || Math.abs(p.t1 - hintT) < 200)
    .sort((a, b) => b.n - a.n)[0];
  return { ...NO_HIT, pitch: lone ? lone.track.obs : null };
}

/** Slowest ball off the bat worth believing with nothing else to back it up: about 26 mph, in ball widths a second. */
const MIN_LONE_SPEED = 120;

/** Could be a ball leaving the bat: smooth, really going somewhere, at about the right time and not toward the catcher. */
function isLaunch(b: TrackSummary, hintT: number | null, outDir: 1 | -1 | null): boolean {
  if (b.n < 5 || b.travel < 4 || b.roughness > 0.2) return false;
  if (hintT !== null && Math.abs(b.t0 - hintT) > 120) return false;
  return outDir === null || b.vx * outDir > 0 || Math.abs(b.vx) < 0.3 * b.speed;
}

/** Off a tee: a ball-sized spot that opens up when the ball goes, stays put, and sits right on the hit's path back. */
function offTee(b: TrackSummary, sums: TrackSummary[]): Hit | null {
  const bf = b.track.obs[0];
  let best: { off: number; t: number; s: TrackSummary } | null = null;
  for (const s of sums) {
    if (s === b || s.n < 6 || s.travel > 0.5 || s.speed > 5 * s.dAvg) continue;
    // It can't have been there before the hit. It can show up late: the bat passes over it and the tee whips around.
    if (s.t0 < b.t0 - 40 || s.t0 > b.t0 + 500) continue;
    if (Math.abs(s.dAvg - bf.d) > 0.35 * bf.d) continue;
    const { x, y } = middle(s);
    // When, going back along the hit's path, was the ball here?
    const back = ((x - bf.x) * b.vx + (y - bf.y) * b.vy) / (b.speed * b.speed);
    if (back > 0.002 || back < -0.06) continue;
    const off = Math.hypot(bf.x + b.vx * back - x, bf.y + b.vy * back - y) / bf.d;
    if (off < 0.9 && (!best || off < best.off)) best = { off, t: bf.t + back * 1000, s };
  }
  if (!best) return null;
  const { x, y, d } = middle(best.s);
  return { pitch: null, batted: b.track.obs, contact: { t: best.t, x, y }, from: "tee", restD: d };
}

/** A side toss: a slow ball that ends right where the hit starts, from whatever direction it came. */
function offToss(b: TrackSummary, sums: TrackSummary[]): Hit | null {
  let best: { miss: number; hit: Hit } | null = null;
  for (const a of sums) {
    if (a.n < 8 || a.travel < 1 || a.speed * 2 > b.speed) continue;
    const gap = b.t0 - a.t1;
    if (gap < 0 || gap > 45) continue;
    const dEnd = a.track.obs[a.n - 1].d;
    if (Math.abs(b.track.obs[0].d - dEnd) > 0.35 * dEnd) continue;
    const m = meet(a, b);
    const miss = m.miss / dEnd;
    if (miss > 1.5 || (best && miss >= best.miss)) continue;
    best = { miss, hit: { pitch: a.track.obs, batted: b.track.obs, contact: { t: m.t, x: m.x, y: m.y }, from: "toss", restD: null } };
  }
  return best?.hit ?? null;
}

function middle(s: TrackSummary): { x: number; y: number; d: number } {
  const mid = (xs: number[]) => xs.sort((a, b) => a - b)[xs.length >> 1];
  return { x: mid(s.track.obs.map((o) => o.x)), y: mid(s.track.obs.map((o) => o.y)), d: mid(s.track.obs.map((o) => o.d)) };
}

/**
 * A ball in flight barely slows down over a few hundredths of a second. The end of a barrel does: it swings around the
 * body, so across the picture it's always speeding up or slowing down hard. Uses the ball's changing size to undo
 * the slowing that's only from flying away from the camera.
 */
function keepsItsSpeed(b: TrackSummary, center: { cx: number; cy: number }): boolean {
  const o = b.track.obs;
  const t0 = o[0].t;
  const ts = o.map((p) => (p.t - t0) / 1000);
  const q = polyFit(ts, o.map((p) => 1 / p.d), 1);
  if (!q) return false;
  const far = ts.map((t) => q.c0 + q.c1 * t);
  const fx = polyFit(ts, o.map((p, i) => (p.x - center.cx) * far[i]), 2);
  const fy = polyFit(ts, o.map((p, i) => (p.y - center.cy) * far[i]), 2);
  // In ball widths per second squared. 2,500 is about 800 ft/s²: air drag on a 90 mph ball is under 100.
  return !!fx && !!fy && 2 * Math.hypot(fx.c2, fy.c2) < 2500;
}

/** A pitch actually travels (several ball widths) and is coming down. */
function isPitch(s: TrackSummary): boolean {
  return s.n >= 6 && s.travel >= 4 && s.vy > 0 && s.roughness < 0.35;
}

/** The best pitch-like track anywhere in these frames (for checking the slow-motion setting). */
export function longestSmoothTrack(tracks: Track[], minN = 8): BallObs[] | null {
  const s = tracks
    .map(summarize)
    .filter((t) => t.n >= minN && t.roughness < 0.3 && isPitch(t))
    .sort((a, b) => b.n - a.n)[0];
  return s ? s.track.obs : null;
}
