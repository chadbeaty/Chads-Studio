// Exit velocity, launch angle, pitch speed and bat speed from a slow-motion clip's motion frames.
// Every number carries a ± band and a confidence; anything the clip can't support comes back unavailable with a reason.
import {
  FT_S_TO_MPH,
  ballSizeScale,
  batSpeedFromCollision,
  cleanTrack,
  collisionEfficiency,
  combineScales,
  exitVelocity,
  fitPitch,
  gravityScale,
  median,
  pitchMetrics,
  polyFit,
  timeBaseCorrection,
  type Ball,
  type Camera,
  type Scale,
  type TrackPoint,
} from "./ballflight";
import { buildTracks, findHit, longestSmoothTrack, type BallObs, type MotionFrame } from "./motion";
import type { BatSpeedResult } from "./batspeed";
import type { HitFrom, MetricKey, MetricValue } from "./types";

export type SpeedContext = {
  /** Body scale at the batter (pixels per inch, motion-frame pixels), if body tracking found one. */
  bodyPxPerIn: number | null;
  ball: Ball;
  cam: Camera;
  /** Bat certification text, for the bat's collision efficiency. */
  certification?: string;
  /** Contact time from body tracking (real ms). */
  hintT: number | null;
  /** Real frames per second of the recording. */
  fps: number;
  frameHeight: number;
  /** Which way is out toward the pitcher in the picture (+1 right, -1 left), from the hitter's feet. */
  outDir?: 1 | -1 | null;
  /** False when `fps` rests on a slow-motion setting picked by hand instead of the file's or camera's own clock. */
  clockKnown?: boolean;
};

export type SpeedResult = {
  metrics: Partial<Record<MetricKey, MetricValue>>;
  /** If the pitch's fall says the slow-motion setting was wrong: the factor to multiply it by. */
  timeBase: number | null;
  /** Contact found from the ball itself (real ms). */
  contactT: number | null;
  /** How the ball got to the bat, when the clip shows it. */
  hitFrom: HitFrom | null;
  debug: {
    tracks: number;
    pitchN: number;
    battedN: number;
    scale?: { pxPerFt: number; rel: number; source: string; parts: string[] };
    ev?: { depthUsed: boolean; sprayDeg: number };
  };
};

const SPEED_MIN_FPS = 100;

function toPoints(obs: BallObs[]): TrackPoint[] {
  return obs.map((o) => ({ t: o.t / 1000, x: o.x, y: o.y, d: o.d }));
}

function unavailable(key: MetricKey, reason: string): MetricValue {
  return { key, source: "unavailable", value: null, confidence: 0, reason };
}

function confFrom(pm: number, value: number, cap: number): number {
  const rel = value > 0 ? pm / value : 1;
  return Math.max(0.15, Math.min(cap, 1 - rel * 4));
}

/** Expected ball width range in pixels: the ball is over the plate, a bit closer to the camera than the batter. */
export function ballSizeRange(ctx: Pick<SpeedContext, "bodyPxPerIn" | "ball" | "frameHeight">): { dMin: number; dMax: number } {
  if (ctx.bodyPxPerIn && ctx.bodyPxPerIn > 0) {
    const d = ctx.bodyPxPerIn * ctx.ball.diamIn;
    return { dMin: Math.max(3, d * 0.6), dMax: d * 2.4 };
  }
  return { dMin: 4, dMax: ctx.frameHeight / 6 };
}

export function analyzeSpeeds(frames: MotionFrame[], ctx: SpeedContext): SpeedResult {
  const m: SpeedResult["metrics"] = {};
  const debug: SpeedResult["debug"] = { tracks: 0, pitchN: 0, battedN: 0 };
  const { dMin, dMax } = ballSizeRange(ctx);
  const vMaxPx = 200 * (dMax / (ctx.ball.diamIn / 12)); // 136 mph at the closest plausible depth
  const tracks = buildTracks(frames, dMin, dMax, vMaxPx);
  debug.tracks = tracks.length;
  const hit = findHit(tracks, ctx.hintT, ctx.outDir ?? null, ctx.cam);
  debug.pitchN = hit.pitch?.length ?? 0;
  debug.battedN = hit.batted?.length ?? 0;

  const inPts = hit.pitch ? toPoints(hit.pitch) : null;
  // A ball coming toward or going away from the camera on its way in changes size, and that bends its fall across the
  // picture. Undone first, as if it had stayed as far away as it is at contact.
  const level = inPts ? atContactDepth(inPts, ctx.cam) : null;
  const pitch = level ? fitPitch(level.pts) : null;
  const bScale = pitch ? ballSizeScale(pitch.ds, ctx.ball) : null;

  // Was the slow-motion setting right? Only the pitch can tell.
  let timeBase: number | null = null;
  if (pitch && bScale) {
    const tb = timeBaseCorrection(pitch, bScale);
    if (tb !== null && tb !== 1) timeBase = tb;
  }
  const result = (): SpeedResult => ({ metrics: m, timeBase, contactT: hit.contact?.t ?? null, hitFrom: hit.batted ? hit.from : null, debug });

  if (ctx.fps < SPEED_MIN_FPS) {
    const why = "Film in slo-mo to measure this: at normal speed the ball crosses the picture in a frame or two.";
    m.exitVelocity = unavailable("exitVelocity", why);
    m.launchAngle = unavailable("launchAngle", why);
    m.batSpeed = unavailable("batSpeed", why);
    return result();
  }
  if (timeBase !== null) {
    const why = "The slow-motion setting didn't match the video, so speeds were held back.";
    m.exitVelocity = unavailable("exitVelocity", why);
    m.launchAngle = unavailable("launchAngle", why);
    m.batSpeed = unavailable("batSpeed", why);
    return result();
  }

  // Scale over the plate: gravity on the pitch + the ball's size.
  let scale: (Scale & { agree?: boolean; parts?: Scale[] }) | null = null;
  let dRef = 0;
  let batted = hit.batted ?? [];
  if (pitch) {
    const g = gravityScale(pitch, ctx.ball);
    // Not being sure how fast it was changing distance makes the fall a shakier ruler.
    if (g) g.rel = Math.hypot(g.rel, (2 * Math.abs(pitch.vy) * level!.rateErr) / pitch.ay);
    scale = combineScales([g, bScale]);
    dRef = pitch.dMed;
  } else if (hit.batted) {
    // No flight in to go by: the ball's own size right off the bat is the ruler. Off a tee it's checked against the
    // size of the spot where the ball sat: if the two don't match, the ± gets wider.
    // Here the ball's width is the only ruler, so it's taken from brightness where it can be: phone video keeps color at
    // half resolution, and a small ball's color bleeds about a pixel past its edge. (With a pitch, gravity is the
    // main ruler and the widths stay as they were.)
    batted = byBrightness(hit.batted);
    const first = batted.slice(0, 5).map((o) => o.d);
    dRef = median(first);
    scale = ballSizeScale(first, ctx.ball);
    if (scale && hit.restD !== null) scale = { ...scale, rel: Math.hypot(scale.rel, Math.min(0.05, Math.abs(hit.restD / dRef - 1) / 2)) };
  }
  if (scale) debug.scale = { pxPerFt: scale.pxPerFt, rel: scale.rel, source: scale.source, parts: (scale.parts ?? [scale]).map((p) => `${p.source} ${p.pxPerFt.toFixed(1)}±${(p.rel * 100).toFixed(1)}%`) };
  const twoRulers = (scale?.parts?.length ?? 1) >= 2 && scale?.agree !== false;
  // A pitch or toss falling at the right rate proves the clock. Off a tee nothing does, so a slow-motion setting
  // picked by hand has to be taken on trust.
  const clockTrusted = ctx.clockKnown !== false || (pitch !== null && pitch.n >= 10);
  const cap = !clockTrusted ? 0.4 : twoRulers ? 0.85 : hit.batted && hit.from === null ? 0.5 : 0.6;

  let pitchMph: number | null = null;
  if (pitch && scale && hit.from !== "toss") {
    const pr = pitchMetrics(pitch, scale);
    if (pr.mph > 5 && pr.mph < 60) {
      pitchMph = pr.mph;
      m.pitchSpeed = {
        key: "pitchSpeed",
        source: "cv_estimated",
        value: round1(pr.mph),
        confidence: confFrom(pr.pm, pr.mph, cap),
        plusMinus: round1(Math.max(0.5, pr.pm)),
        reason: "Tracked from the pitch's last frames before the plate.",
      };
      m.descentAngle = {
        key: "descentAngle",
        source: "cv_estimated",
        value: Math.round(pr.descentDeg),
        confidence: Math.min(cap, pitch.n >= 12 ? 0.8 : 0.6),
        plusMinus: 2,
        reason: "How steeply the pitch was dropping as it reached you.",
      };
    }
  }

  if (!hit.batted) {
    const why =
      (hit.pitch
        ? "Found the pitch but not the ball off the bat. Leave 4 to 6 feet of open space in front of the plate in the shot."
        : "Couldn't follow a ball off the bat. Use bright light, keep the phone still, and leave 4 to 6 feet of open space in front of the plate in the shot.") +
      (ctx.fps < 200 ? " Film at 240 fps too: at 120, a hard-hit ball is gone in a few frames." : "");
    m.exitVelocity = unavailable("exitVelocity", why);
    m.launchAngle = unavailable("launchAngle", why);
    m.batSpeed = unavailable("batSpeed", why);
    return result();
  }
  if (!scale) {
    const why = "Couldn't size the ball well enough to turn pixels into feet.";
    m.exitVelocity = unavailable("exitVelocity", why);
    m.launchAngle = unavailable("launchAngle", why);
    m.batSpeed = unavailable("batSpeed", why);
    return result();
  }
  const ev = exitVelocity(toPoints(batted), scale, dRef, ctx.cam, hit.contact ? hit.contact.t / 1000 : undefined, ctx.ball);
  if (!ev || ev.mph < 10 || ev.mph > 140) {
    const why = "The ball off the bat wasn't tracked cleanly enough.";
    m.exitVelocity = unavailable("exitVelocity", why);
    m.launchAngle = unavailable("launchAngle", why);
    m.batSpeed = unavailable("batSpeed", why);
    return result();
  }
  debug.ev = { depthUsed: ev.depthUsed, sprayDeg: Math.round(ev.sprayDeg) };
  if (ev.n < 5 || ev.pm > 0.15 * ev.mph) {
    const why = `The ball off the bat was only clear in ${ev.n} frames, too few for a trustworthy speed. Brighter light and a steadier phone help.`;
    m.exitVelocity = unavailable("exitVelocity", why);
    m.launchAngle = unavailable("launchAngle", why);
    m.batSpeed = unavailable("batSpeed", why);
    return result();
  }
  const evCap = Math.min(cap, ev.n >= 5 ? 0.9 : 0.7);
  m.exitVelocity = {
    key: "exitVelocity",
    source: "cv_estimated",
    value: round1(ev.mph),
    confidence: confFrom(ev.pm, ev.mph, evCap),
    plusMinus: round1(Math.max(1, ev.pm)),
    method: "ball tracking",
    reason: [
      `Ball speed right off the bat${hit.from === "tee" ? ", off a tee" : hit.from === "toss" ? ", off a side toss" : ""}, from ball tracking over ${ev.n} frames.`,
      `Scale from ${scaleText(scale.source, hit.from)}.`,
      clockTrusted ? "" : CLOCK_NOTE,
    ].filter(Boolean).join(" "),
  };
  m.launchAngle = {
    key: "launchAngle",
    source: "cv_estimated",
    value: Math.round(ev.launchDeg),
    confidence: Math.min(evCap, ev.launchPm < 3 ? 0.85 : 0.6),
    plusMinus: Math.round(Math.max(1, ev.launchPm)),
    method: "ball tracking",
    reason: "Angle of the ball off the bat, from the same frames.",
  };
  const e = collisionEfficiency(ctx.certification);
  // How fast the ball met the bat, and how sure of that we are.
  const [inMph, inPm] = hit.from === "tee" ? [0, 0] : hit.from === "toss" ? [5, 5] : pitchMph !== null ? [pitchMph, 1] : hit.from === "pitch" ? [25, 5] : [12, 12];
  const bat = batSpeedFromCollision(ev.mph, ev.pm, inMph, e.eA, e.pm);
  const batPm = Math.hypot(bat.pm, (e.eA / (1 + e.eA)) * inPm);
  m.batSpeed = {
    key: "batSpeed",
    source: "cv_estimated",
    value: round1(bat.mph),
    confidence: Math.min(0.6, confFrom(batPm, bat.mph, 0.6)),
    plusMinus: round1(Math.max(1.5, batPm)),
    method: "from exit velo",
    reason: `Worked out from exit velo${hit.from === "tee" ? " off a tee" : hit.from === "pitch" ? " and pitch speed" : ""}, assuming you hit it on the sweet spot. Reads low on a mishit.`,
  };
  return result();
}

/**
 * The batted ball with its widths taken from brightness alone, when most frames have one. A frame without one (the
 * ball over the bat, say) gets its full-mask width scaled by the typical ratio of the two. Else as it was.
 */
function byBrightness(obs: BallObs[]): BallObs[] {
  const both = obs.filter((o) => o.dl !== undefined && o.d > 0);
  if (both.length < Math.max(3, 0.7 * obs.length)) return obs;
  const k = median(both.map((o) => o.dl! / o.d));
  return obs.map((o) => ({ ...o, d: o.dl ?? o.d * k }));
}

/** What a player should know when the frame rate is their own pick and nothing in the clip can confirm it. */
export const CLOCK_NOTE = "There was no pitch to check the slo-mo setting against, so this is only right if that setting is.";

function scaleText(source: string, from: HitFrom | null): string {
  if (source === "gravity + ball size") return `the ${from === "toss" ? "toss" : "pitch"}'s fall and the ball's size`;
  if (source === "ball size") return "the ball's own size";
  return source;
}

/**
 * The ball's way in, redrawn as if it had stayed at the distance it was at contact. Distance comes from its size.
 * A ball that came straight across the picture (steady size) is left alone: correcting it would only add noise.
 * `rateErr` is how uncertain the change of distance is, as a share of the distance per second.
 */
function atContactDepth(pts: TrackPoint[], cam: Camera): { pts: TrackPoint[]; rateErr: number } {
  const kept = cleanTrack(pts, 2);
  const third = Math.max(2, Math.floor(kept.length / 3));
  const change = median(kept.slice(0, third).map((p) => p.d)) / median(kept.slice(-third).map((p) => p.d)) - 1;
  const same = { pts, rateErr: 0 };
  if (kept.length < 10 || Math.abs(change) < 0.05) return same;
  const tEnd = kept[kept.length - 1].t;
  // One over the width grows evenly with distance.
  const far = polyFit(kept.map((p) => p.t), kept.map((p) => 1 / p.d), 1, tEnd);
  if (!far || !(far.c0 > 0)) return same;
  return {
    pts: kept.map((p) => {
      const r = 1 + (far.c1 / far.c0) * (p.t - tEnd);
      return { t: p.t, x: cam.cx + (p.x - cam.cx) * r, y: cam.cy + (p.y - cam.cy) * r, d: p.d * r };
    }),
    rateErr: far.se1 / far.c0,
  };
}

/**
 * Checks the slow-motion setting against any clean ball flight in the clip (no swing needed). Returns the factor to
 * multiply the setting by, or null when it looks right or there's no clean flight to judge by.
 */
export function checkTimeBase(frames: MotionFrame[], ctx: Pick<SpeedContext, "bodyPxPerIn" | "ball" | "frameHeight">): number | null {
  const { dMin, dMax } = ballSizeRange(ctx);
  const tracks = buildTracks(frames, dMin, dMax, 200 * (dMax / (ctx.ball.diamIn / 12)) * 8);
  const best = longestSmoothTrack(tracks, 8);
  if (!best) return null;
  const p = fitPitch(toPoints(best));
  if (!p) return null;
  const b = ballSizeScale(p.ds, ctx.ball);
  if (!b) return null;
  const tb = timeBaseCorrection(p, b);
  return tb !== null && tb !== 1 ? tb : null;
}

/**
 * Puts the bat-speed engine's result (barrel tracking) into the metrics. Barrel tracking measures the bat itself, so it
 * replaces the exit-velo formula whenever it worked; the formula stays as a cross-check in the explanation. When
 * barrel tracking couldn't measure, the formula's number (if any) stays, and its explanation says why.
 */
export function mergeBatSpeed(metrics: Partial<Record<MetricKey, MetricValue>>, bat: BatSpeedResult | null, batLengthKnown: boolean): void {
  if (!bat) return;
  const derived = metrics.batSpeed && metrics.batSpeed.source !== "unavailable" && metrics.batSpeed.value !== null ? metrics.batSpeed : null;
  if (bat.ok) {
    const cross = derived ? ` Cross-check from exit velo: ${Math.round(derived.value!)} mph.` : "";
    const lenNote = batLengthKnown ? "" : " Assumed a 34-inch bat: add your bat on the Bats page for a sharper number.";
    metrics.batSpeed = {
      key: "batSpeed",
      source: "cv_estimated",
      value: round1(bat.peakMph),
      confidence: batLengthKnown ? bat.confidence : Math.min(0.5, bat.confidence),
      plusMinus: round1(Math.max(1.5, batLengthKnown ? bat.pm : Math.hypot(bat.pm, bat.peakMph * 0.03))),
      method: "barrel tracking",
      reason: `Peak speed of the sweet spot (6 inches from the end of the barrel), tracked from the bat itself over ${bat.n} frames.${cross}${lenNote}`,
    };
    if (bat.attackDeg !== null) {
      metrics.attackAngle = {
        key: "attackAngle",
        source: "cv_estimated",
        value: Math.round(bat.attackDeg),
        confidence: Math.min(0.6, bat.confidence),
        plusMinus: 5,
        method: "barrel tracking",
        reason: "Direction the barrel was traveling at contact, up or down, from barrel tracking and the phone's level.",
      };
    }
    return;
  }
  if (derived) {
    metrics.batSpeed = { ...derived, reason: `${derived.reason} Barrel tracking didn't work on this one: ${bat.reason}` };
  } else if (!metrics.batSpeed || metrics.batSpeed.source === "unavailable") {
    metrics.batSpeed = { key: "batSpeed", source: "unavailable", value: null, confidence: 0, reason: bat.reason };
  }
}

function round1(x: number) {
  return Math.round(x * 10) / 10;
}

export { FT_S_TO_MPH };
