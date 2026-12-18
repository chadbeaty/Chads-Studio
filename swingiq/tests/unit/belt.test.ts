import { describe, expect, it } from "vitest";
import { agreement, findSwings, matchSwings, type MotionSample } from "../../src/lab/belt";

/** Same shape as the camera test: stance, coil back 20°, open to 140°. Times in ms from the swing start. */
function pelvisAt(t: number) {
  if (t < 1000) return 0;
  if (t < 1300) return (-20 * (t - 1000)) / 300;
  if (t < 1500) return -20 + (120 * (t - 1300)) / 200;
  if (t < 1800) return 100 + (40 * (t - 1500)) / 300;
  return 140;
}

/** A phone worn at an odd tilt: gravity and the turn axis point along a mix of its axes. */
function record(swingStarts: number[], opts: { hz?: number; biasDps?: number; flip?: boolean } = {}): MotionSample[] {
  const hz = opts.hz ?? 60;
  const up = [0.3, -0.8, 0.52];
  const n = Math.hypot(...up);
  const u = up.map((x) => x / n);
  const out: MotionSample[] = [];
  const t0 = 1_700_000_000_000;
  const end = Math.max(...swingStarts) + 4000;
  // Each swing adds its turn on top of the last (no instant jump back to the stance).
  const angle = (t: number) => swingStarts.reduce((a, s) => a + (t >= s ? pelvisAt(t - s) : 0), 0);
  for (let t = 0; t <= end; t += 1000 / hz) {
    const rate = ((angle(t + 1) - angle(t - 1)) / 2) * 1000 * (opts.flip ? -1 : 1);
    const b = opts.biasDps ?? 0;
    out.push({
      t: t0 + t,
      wx: rate * u[0] + b,
      wy: rate * u[1] - b,
      wz: rate * u[2] + b / 2,
      ax: 9.81 * u[0],
      ay: 9.81 * u[1],
      az: 9.81 * u[2],
    });
  }
  return out;
}

describe("belt-phone test", () => {
  it("finds each swing and measures the turn whatever way the phone is worn", () => {
    for (const flip of [false, true]) {
      const swings = findSwings(record([1000, 9000], { flip, biasDps: 2 }));
      expect(swings).toHaveLength(2);
      for (const s of swings) {
        expect(Math.abs(s.coil - -20)).toBeLessThanOrEqual(3);
        expect(Math.abs(s.maxOpen - 140)).toBeLessThanOrEqual(4);
        expect(Math.abs(s.total - 160)).toBeLessThanOrEqual(4);
        expect(s.peakRate).toBeGreaterThan(500);
        expect(s.series.length).toBeGreaterThan(100);
      }
    }
  });

  it("ignores slow movement and skips swings it already reported", () => {
    const samples = record([1000]).map((s) => ({ ...s, wx: s.wx * 0.3, wy: s.wy * 0.3, wz: s.wz * 0.3 }));
    expect(findSwings(samples)).toHaveLength(0);
    const two = record([1000, 9000]);
    const first = findSwings(two)[0];
    expect(findSwings(two, first.peakT)).toHaveLength(1);
  });

  it("pairs swings across two phones whose clocks are a few seconds apart", () => {
    const belt = [10_000, 25_000, 41_000, 60_000].map((peakT) => ({ peakT }));
    const cam = [
      { id: "a", peakT: 13_200 },
      { id: "b", peakT: 28_150 },
      { id: "c", peakT: 44_300 },
      { id: "x", peakT: 52_000 },
    ];
    const m = matchSwings(cam, belt);
    expect(m.shiftMs).toBeGreaterThan(3000);
    expect(m.shiftMs).toBeLessThan(3400);
    expect(m.pairs.map((p) => [p.camId, p.belt])).toEqual([["a", 0], ["b", 1], ["c", 2]]);
  });

  it("scores agreement", () => {
    const a = agreement([100, 120, 140], [110, 118, 150]);
    expect(a.n).toBe(3);
    expect(a.mae).toBeCloseTo((10 + 2 + 10) / 3);
    expect(a.bias).toBeCloseTo((-10 + 2 - 10) / 3);
    expect(a.r).toBeGreaterThan(0.9);
  });
});
