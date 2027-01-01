"use client";

import { useEffect, useRef, useState } from "react";

// The one video player on the site. With a video file it plays the video. Without one it steps through a still: opening,
// middle, ask, with the hard punch-in cut a phone edit would have.
export type Shot = { line: string; image: string };

const WIDTHS = [320, 480, 720];
const set = (image: string, ext: string) => WIDTHS.map((w) => `/work/${image}-${w}.${ext} ${w}w`).join(", ");

export function Still({ image, alt, sizes, eager, on = true }: { image: string; alt: string; sizes: string; eager?: boolean; on?: boolean }) {
  return (
    <picture data-on={on || undefined}>
      <source type="image/avif" srcSet={set(image, "avif")} sizes={sizes} />
      <img src={`/work/${image}-480.webp`} srcSet={set(image, "webp")} sizes={sizes} alt={alt} width={720} height={1280} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" />
    </picture>
  );
}

type Props = {
  title: string;
  alt: string;
  shots: Shot[];
  sizes: string;
  /** What kind of work this is. Always visible on the frame. */
  tag: string;
  aiActor?: boolean;
  video?: { src: string; captions?: string };
  eager?: boolean;
  /** Start by itself once it's on screen. Ignored for people who asked their device for less motion. */
  autoPlay?: boolean;
  /** Which shot to open on. */
  start?: number;
  /** Hand these in to run two players from one switch. */
  playing?: boolean;
  onToggle?: (next: boolean) => void;
};

export function Player({ title, alt, shots, sizes, tag, aiActor, video, eager, autoPlay, start = 0, playing: given, onToggle }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const clip = useRef<HTMLVideoElement>(null);
  const [own, setOwn] = useState(false);
  const [beat, setBeat] = useState(start);
  const [muted, setMuted] = useState(true);
  const touched = useRef(false);
  const playing = given ?? own;

  useEffect(() => {
    if (!autoPlay || given !== undefined || !box.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(([e]) => !touched.current && setOwn(e.isIntersecting), { threshold: 0.6 });
    seen.observe(box.current);
    return () => seen.disconnect();
  }, [autoPlay, given]);

  useEffect(() => {
    const v = clip.current;
    if (!v) return;
    // Some phones refuse to start a video by themselves (Low Power Mode). Then the button has to go back to Play.
    if (playing) v.play().catch((e: Error) => e.name !== "AbortError" && (onToggle ?? setOwn)(false));
    else v.pause();
  }, [playing, onToggle]);

  const toggle = () => {
    touched.current = true;
    if (onToggle) onToggle(!playing);
    else setOwn(!playing);
  };

  const images = [...new Set(shots.map((s) => s.image))];
  return (
    <div className="player" ref={box} data-playing={playing || undefined} data-beat={beat}>
      {video ? (
        <video ref={clip} src={video.src} poster={`/work/${shots[0].image}-720.webp`} muted={muted} loop playsInline preload="none" aria-label={alt}>
          {video.captions && <track kind="captions" src={video.captions} srcLang="en" label="English" default />}
        </video>
      ) : (
        <>
          {images.map((image) => (
            <Still key={image} image={image} alt={image === shots[beat].image ? alt : ""} sizes={sizes} eager={eager && image === shots[0].image} on={image === shots[beat].image} />
          ))}
          {shots.map((s, i) => (
            <p key={i} className="player-line" data-on={i === beat || undefined} aria-hidden={i !== beat}>
              <span>{s.line}</span>
            </p>
          ))}
          <div className="player-bar" aria-hidden="true">
            {shots.map((_, i) => (
              <i key={i} data-state={i < beat ? "done" : i === beat ? "now" : undefined}>
                <b onAnimationEnd={() => setBeat((beat + 1) % shots.length)} />
              </i>
            ))}
          </div>
        </>
      )}
      <span className="player-tag">{aiActor ? `${tag}. AI actor` : tag}</span>
      <button type="button" className="player-button" onClick={toggle} aria-label={`${playing ? "Pause" : "Play"} ${title}`}>
        <svg viewBox="0 0 22 16" aria-hidden="true">{playing ? <path d="M4 0h4.5v16H4zM13.5 0H18v16h-4.5z" /> : <path d="M5 0l13 8-13 8z" />}</svg>
      </button>
      {video && (
        <button type="button" className="player-sound" onClick={() => setMuted(!muted)}>
          {muted ? "Sound on" : "Sound off"}
        </button>
      )}
    </div>
  );
}
