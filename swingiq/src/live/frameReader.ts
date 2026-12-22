"use client";

/**
 * Reads a video file's own frames, one after another, straight from the file (WebCodecs, unpacked by Mediabunny).
 *
 * Playing a video and catching frames as they go by drops whatever the phone can't keep up with, so the same file could
 * give different numbers twice. Here nothing is playing: each frame is decoded, measured, then the next one is asked
 * for. Every frame is seen, with its exact time from the file, and the same file gives the same numbers every time.
 *
 * Returns null when this browser can't decode the file this way; the caller plays the video instead. Nothing is
 * uploaded: the file is read on the device.
 */
export type FrameReader = {
  /** Upright picture size, pixels. */
  width: number;
  height: number;
  durationS: number;
  /** Frames per second, from the frame times in the file. */
  fps: number;
  /** Calls back with every frame from `from` to `to` (seconds), in order. Waits for the callback before the next one. */
  read(from: number, to: number, onFrame: (mediaS: number, picture: HTMLCanvasElement) => void | Promise<void>, signal?: AbortSignal): Promise<void>;
  close(): void;
};

/** Bigger pictures don't help the trackers and cost memory (4K clips). */
const MAX_SIDE = 1920;
/** Let the screen update at least this often, ms. */
const BREATHE_MS = 60;

export async function openFrames(file: Blob, canvas?: HTMLCanvasElement | null): Promise<FrameReader | null> {
  if (typeof VideoDecoder === "undefined") return null;
  let close = () => {};
  try {
    const { ALL_FORMATS, BlobSource, Input, VideoSampleSink } = await import("mediabunny");
    const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
    close = () => input.dispose();
    const track = await input.getPrimaryVideoTrack();
    if (!track || !(await track.canDecode())) {
      close();
      return null;
    }
    const [width, height, durationS, stats] = await Promise.all([track.getDisplayWidth(), track.getDisplayHeight(), track.computeDuration(), track.computePacketStats(240)]);
    const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
    const picture = canvas ?? document.createElement("canvas");
    picture.width = Math.round(width * scale);
    picture.height = Math.round(height * scale);
    const ctx = picture.getContext("2d", { alpha: false });
    const sink = new VideoSampleSink(track);
    // canDecode() is a promise, not proof: decode one real frame before relying on it.
    const first = await sink.getSample(await track.getFirstTimestamp());
    if (!ctx || !first) {
      first?.close();
      close();
      return null;
    }
    first.draw(ctx, 0, 0, picture.width, picture.height);
    first.close();

    return {
      width,
      height,
      durationS,
      fps: stats.averagePacketRate,
      close,
      async read(from, to, onFrame, signal) {
        let breath = performance.now();
        for await (const sample of sink.samples(from, to)) {
          try {
            if (signal?.aborted) throw new DOMException("Cancelled", "AbortError");
            sample.draw(ctx, 0, 0, picture.width, picture.height);
            await onFrame(sample.timestamp, picture);
          } finally {
            sample.close();
          }
          if (performance.now() - breath > BREATHE_MS) {
            await new Promise((r) => setTimeout(r));
            breath = performance.now();
          }
        }
      },
    };
  } catch {
    close();
    return null;
  }
}
