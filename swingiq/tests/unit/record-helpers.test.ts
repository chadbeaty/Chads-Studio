import { describe, expect, it } from "vitest";
import type { MetricValue } from "@/engine/types";
import { CLOCK_NOTE } from "@/engine/speeds";
import { framesLabel, hitFromLabel, lastBat, onTimeShare, slowMoUnchecked, speedSummary } from "@/lib/recordText";

const mv = (key: MetricValue["key"], value: number | null): MetricValue => ({ key, source: value === null ? "unavailable" : "cv_estimated", value, confidence: 0.6, plusMinus: 4 });

describe("speeds on the results card", () => {
  it("shows bat speed even when exit velo is missing", () => {
    expect(speedSummary({ batSpeed: mv("batSpeed", 71.4), exitVelocity: mv("exitVelocity", null) })).toBe("Bat 71 ± 4 mph");
  });
  it("shows both, and nothing when there's neither", () => {
    expect(speedSummary({ batSpeed: mv("batSpeed", 71.4), exitVelocity: mv("exitVelocity", 83.6) })).toBe("Exit velo 84 ± 4 mph · Bat 71 ± 4 mph");
    expect(speedSummary({ exitVelocity: mv("exitVelocity", null) })).toBeNull();
  });
});

describe("how the ball got to the bat", () => {
  it("names a tee or a toss, and stays quiet otherwise", () => {
    expect(hitFromLabel("tee")).toBe("Off a tee");
    expect(hitFromLabel("toss")).toBe("Side toss");
    expect(hitFromLabel("pitch")).toBeNull();
    expect(hitFromLabel(undefined)).toBeNull();
  });
});

describe("a slo-mo setting nothing could check", () => {
  it("flags exit velo that rests on a hand-picked slo-mo setting, and nothing else", () => {
    const ev = mv("exitVelocity", 71);
    expect(slowMoUnchecked({ ...ev, reason: `Ball speed right off the bat, off a tee, from ball tracking over 9 frames. ${CLOCK_NOTE}` })).toBe(true);
    expect(slowMoUnchecked({ ...ev, reason: "Ball speed right off the bat, from ball tracking over 9 frames." })).toBe(false);
    expect(slowMoUnchecked({ ...mv("exitVelocity", null), reason: CLOCK_NOTE })).toBe(false);
    expect(slowMoUnchecked(undefined)).toBe(false);
  });
});

describe("how much of the video was tracked", () => {
  it("only says every frame when it was", () => {
    expect(framesLabel(1)).toBe("Processed from video · every frame");
    expect(framesLabel(0.69)).toBe("Processed from video · 69% of frames");
    expect(framesLabel(0.985)).toBe("Processed from video · 98% of frames");
    expect(framesLabel(undefined)).toBe("Processed from video");
  });
});

describe("the bat in your hands", () => {
  const bats = [{ id: "a" }, { id: "b" }];
  it("starts on the bat used last", () => {
    expect(lastBat([{ startedAt: 1, batId: "a" }, { startedAt: 3, batId: "b" }, { startedAt: 2, batId: "a" }], bats)).toBe("b");
  });
  it("skips sessions with no bat and bats that were removed", () => {
    expect(lastBat([{ startedAt: 9, batId: null }, { startedAt: 5, batId: "gone" }, { startedAt: 1, batId: "a" }], bats)).toBe("a");
  });
  it("uses the only bat there is, and picks none when it can't know", () => {
    expect(lastBat([], [{ id: "a" }])).toBe("a");
    expect(lastBat([], bats)).toBe("");
  });
});

describe("front foot on time, across swings", () => {
  const s = (value: number, plusMinus?: number) => ({ value, plusMinus });
  it("needs at least three swings it could call", () => {
    expect(onTimeShare([s(200)])).toBeNull();
    expect(onTimeShare([s(200), s(210), s(90)])).toBe(67);
  });
  it("leaves out swings too close to call", () => {
    expect(onTimeShare([s(200, 20), s(210, 20), s(60, 20), s(130, 40)])).toBe(67);
  });
});
