import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { PoseFrame } from "@/engine/types";

/** Real swings with the front heel's landing and contact read by eye from the video (see each file's "about"). */
export type FeetClip = { name: string; geom: { width: number; height: number }; heelDownT: number; contactT: number; frames: PoseFrame[] };

const PAD_MS = 2000;

export function feetClip(name: "a" | "b" | "c"): FeetClip {
  const j = JSON.parse(readFileSync(join(__dirname, "..", "fixtures", `feet-${name}-100fps.json`), "utf8")) as {
    width: number;
    height: number;
    fps: number;
    heelDown: number;
    contact: number;
    frames: number[][];
  };
  const step = 1000 / j.fps;
  const real: PoseFrame[] = j.frames.map((v, i) => ({
    t: PAD_MS + i * step,
    lm: Array.from({ length: 33 }, (_, k) => ({ x: v[k * 2], y: v[k * 2 + 1], z: 0, v: v[66 + k] })),
  }));
  // The clips start just before the swing, so hold the first frame for a moment, as a hitter standing in would.
  const pad: PoseFrame[] = Array.from({ length: PAD_MS / step }, (_, i) => ({ t: i * step, lm: real[0].lm }));
  return {
    name,
    geom: { width: j.width, height: j.height },
    heelDownT: PAD_MS + j.heelDown * step,
    contactT: PAD_MS + j.contact * step,
    frames: [...pad, ...real],
  };
}

/** Every nth frame from an offset, then a repeatable random share dropped: what a slower or busier phone would see. */
export function thin(frames: PoseFrame[], every: number, offset = 0, drop = 0, seed = 1): PoseFrame[] {
  let s = seed;
  const rnd = () => ((s = (s * 48271) % 2147483647) / 2147483647);
  return frames.filter((_, i) => i % every === offset % every).filter(() => rnd() >= drop);
}
