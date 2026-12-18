// Belt-phone test (hidden lab, /lab/belt): a second phone worn snug on the hips measures how far the pelvis really
// turns, with its gyroscope, so the camera prototype (src/engine/turn.ts) can be checked against it. Plain functions
// over motion samples so they can be tested without a phone.
//
// The phone can sit in any orientation. Only rotation around the vertical (gravity) axis counts as hip turn, so each
// rotation-rate sample is projected onto the direction of gravity measured while standing still.

export type MotionSample = {
  /** Wall-clock time, ms (Date.now() scale). */
  t: number;
  /** Rotation rate around the phone's x, y and z axes, deg/s. */
  wx: number;
  wy: number;
  wz: number;
  /** Acceleration including gravity along the same axes (m/s², sign varies by browser: only the axis matters). */
  ax: number;
  ay: number;
  az: number;
};

export type BeltSwing = {
  /** Wall-clock time of the fastest hip turn, ms. */
  peakT: number;
  /** deg/s. */
  peakRate: number;
  /** Most closed before the peak, relative to the stance (negative = coiled back). */
  coil: number;
  /** Most open after the stance. */
  maxOpen: number;
  /** maxOpen − coil. */
  total: number;
  /** Turn angle (deg, + = open) around the peak: dt is ms from the peak. */
  series: { dt: number; a: number }[];
};

export type BeltFile = {
  kind: "gapper-belt-test";
  version: 1;
  startedAt: number;
  endedAt: number;
  /** Motion samples per second the phone delivered. */
  sampleHz: number;
  swings: BeltSwing[];
};

/** A swing starts counting when the hips turn faster than this. Walking and fidgeting stay well under it. */
export const SWING_RATE = 300;
const PRE_MS = 1500;
const POST_MS = 1000;
const STANCE_MS = 300;

type V3 = [number, number, number];
const norm = (v: V3) => Math.hypot(v[0], v[1], v[2]);

/** Gravity direction and gyro bias, from the samples where the phone was still. */
function stillReference(samples: MotionSample[]): { g: V3; bias: V3 } | null {
  const mags = samples.map((s) => Math.hypot(s.ax, s.ay, s.az)).sort((a, b) => a - b);
  const gMag = mags[mags.length >> 1];
  if (!gMag) return null;
  const still = samples.filter(
    (s) => Math.abs(Math.hypot(s.ax, s.ay, s.az) - gMag) < 0.12 * gMag && Math.hypot(s.wx, s.wy, s.wz) < 40,
  );
  if (still.length < 5) return null;
  const g: V3 = [0, 0, 0];
  const bias: V3 = [0, 0, 0];
  for (const s of still) {
    g[0] += s.ax;
    g[1] += s.ay;
    g[2] += s.az;
    bias[0] += s.wx;
    bias[1] += s.wy;
    bias[2] += s.wz;
  }
  const n = norm(g);
  return { g: [g[0] / n, g[1] / n, g[2] / n], bias: [bias[0] / still.length, bias[1] / still.length, bias[2] / still.length] };
}

/** Rotation rate around the vertical axis, deg/s, one per sample (sign depends on how the phone is worn). */
export function verticalRates(samples: MotionSample[]): number[] | null {
  const ref = stillReference(samples);
  if (!ref) return null;
  const { g, bias } = ref;
  return samples.map((s) => (s.wx - bias[0]) * g[0] + (s.wy - bias[1]) * g[1] + (s.wz - bias[2]) * g[2]);
}

/**
 * Swings in a buffer of samples: each fast hip turn with at least PRE_MS before it and POST_MS after it.
 * `after` skips swings already reported (their peak time or earlier).
 */
export function findSwings(samples: MotionSample[], after = -Infinity): BeltSwing[] {
  if (samples.length < 20) return [];
  const rates = verticalRates(samples);
  if (!rates) return [];
  const t0 = samples[0].t;
  const tEnd = samples[samples.length - 1].t;
  const out: BeltSwing[] = [];
  let i = 0;
  while (i < samples.length) {
    if (Math.abs(rates[i]) < SWING_RATE) {
      i++;
      continue;
    }
    // The peak of this burst: keep going while it stays fast.
    let iPeak = i;
    let j = i;
    while (j < samples.length && Math.abs(rates[j]) >= SWING_RATE * 0.5) {
      if (Math.abs(rates[j]) > Math.abs(rates[iPeak])) iPeak = j;
      j++;
    }
    const peakT = samples[iPeak].t;
    i = j + 1;
    if (peakT <= after || peakT - PRE_MS < t0 || peakT + POST_MS > tEnd) continue;
    if (out.length && peakT - out[out.length - 1].peakT < 1500) continue;
    const sign = rates[iPeak] < 0 ? -1 : 1;

    // Integrate the turn across the window (trapezoids), then zero it on the stance at the start.
    const idx: number[] = [];
    for (let k = 0; k < samples.length; k++) if (samples[k].t >= peakT - PRE_MS && samples[k].t <= peakT + POST_MS) idx.push(k);
    const ang: number[] = [0];
    for (let k = 1; k < idx.length; k++) {
      const a = samples[idx[k - 1]];
      const b = samples[idx[k]];
      const dt = (b.t - a.t) / 1000;
      ang.push(ang[k - 1] + (sign * (rates[idx[k - 1]] + rates[idx[k]]) * dt) / 2);
    }
    const stance = idx.map((k, n) => (samples[k].t <= peakT - PRE_MS + STANCE_MS ? ang[n] : NaN)).filter(Number.isFinite);
    const base = stance.length ? stance.reduce((x, y) => x + y, 0) / stance.length : 0;
    const a = ang.map((x) => x - base);
    let coil = 0;
    let maxOpen = 0;
    idx.forEach((k, n) => {
      if (samples[k].t <= peakT) coil = Math.min(coil, a[n]);
      maxOpen = Math.max(maxOpen, a[n]);
    });
    // Keep the curve light: about one point every 10 ms.
    const series: { dt: number; a: number }[] = [];
    let lastDt = -Infinity;
    idx.forEach((k, n) => {
      const dt = samples[k].t - peakT;
      if (dt - lastDt >= 10) {
        series.push({ dt: Math.round(dt), a: Math.round(a[n] * 10) / 10 });
        lastDt = dt;
      }
    });
    out.push({
      peakT,
      peakRate: Math.round(Math.abs(rates[iPeak])),
      coil: Math.round(coil),
      maxOpen: Math.round(maxOpen),
      total: Math.round(maxOpen - coil),
      series,
    });
  }
  return out;
}

export function isBeltFile(x: unknown): x is BeltFile {
  const f = x as BeltFile;
  return !!f && f.kind === "gapper-belt-test" && f.version === 1 && Array.isArray(f.swings);
}

// ---------- Matching belt swings to camera swings ----------

export type CamSwing = { id: string; peakT: number };
export type Pair = { camId: string; belt: number; gapMs: number };

/**
 * Pairs camera swings with belt swings by clock time. The two phones' clocks can be off by a few seconds, so first
 * find the shift that lines up the most swings, then pair within ±1.5 s of it.
 */
export function matchSwings(cam: CamSwing[], belt: { peakT: number }[], manualShiftMs?: number): { shiftMs: number; pairs: Pair[] } {
  const TOL = 1500;
  const pairUp = (shift: number) => {
    const used = new Set<number>();
    const pairs: Pair[] = [];
    for (const c of [...cam].sort((a, b) => a.peakT - b.peakT)) {
      let best = -1;
      for (let k = 0; k < belt.length; k++) {
        if (used.has(k)) continue;
        const gap = Math.abs(c.peakT - (belt[k].peakT + shift));
        if (gap <= TOL && (best < 0 || gap < Math.abs(c.peakT - (belt[best].peakT + shift)))) best = k;
      }
      if (best >= 0) {
        used.add(best);
        pairs.push({ camId: c.id, belt: best, gapMs: Math.round(c.peakT - (belt[best].peakT + shift)) });
      }
    }
    return pairs;
  };
  if (manualShiftMs !== undefined) return { shiftMs: manualShiftMs, pairs: pairUp(manualShiftMs) };
  const candidates = new Set<number>([0]);
  for (const c of cam) for (const b of belt) {
    const d = c.peakT - b.peakT;
    if (Math.abs(d) <= 60_000) candidates.add(Math.round(d / 100) * 100);
  }
  let bestShift = 0;
  let bestPairs = pairUp(0);
  const cost = (ps: Pair[]) => ps.reduce((s, p) => s + Math.abs(p.gapMs), 0);
  for (const shift of candidates) {
    const ps = pairUp(shift);
    if (ps.length > bestPairs.length || (ps.length === bestPairs.length && cost(ps) < cost(bestPairs))) {
      bestShift = shift;
      bestPairs = ps;
    }
  }
  return { shiftMs: bestShift, pairs: bestPairs };
}

/** Mean absolute error, mean bias (camera − belt) and correlation for paired numbers. */
export function agreement(cam: number[], belt: number[]) {
  const n = Math.min(cam.length, belt.length);
  if (!n) return { n: 0, mae: NaN, bias: NaN, r: NaN };
  let mae = 0;
  let bias = 0;
  for (let i = 0; i < n; i++) {
    mae += Math.abs(cam[i] - belt[i]);
    bias += cam[i] - belt[i];
  }
  const mc = cam.slice(0, n).reduce((a, b) => a + b, 0) / n;
  const mb = belt.slice(0, n).reduce((a, b) => a + b, 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (cam[i] - mc) * (belt[i] - mb);
    sxx += (cam[i] - mc) ** 2;
    syy += (belt[i] - mb) ** 2;
  }
  return { n, mae: mae / n, bias: bias / n, r: sxx && syy ? sxy / Math.sqrt(sxx * syy) : NaN };
}
