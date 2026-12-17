"use client";
// Game sounds, synthesised with Web Audio: no audio files, no licences, a few hundred bytes. Every sound starts
// from a tap, so mobile browsers allow it. The player can mute; the choice is kept on the device.

type Sound = "tap" | "commit" | "good" | "bad" | "alarm" | "tick" | "roll" | "win" | "lose" | "whoosh" | "stamp";

let ctx: AudioContext | null = null;
const KEY = "ws-muted";

export function muted(): boolean {
  if (typeof window === "undefined") return true;
  return localStorage.getItem(KEY) === "1";
}

export function setMuted(m: boolean) {
  localStorage.setItem(KEY, m ? "1" : "0");
}

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const A = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!A) return null;
    ctx = new A();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(a: AudioContext, freq: number, start: number, dur: number, type: OscillatorType, gain: number, slide?: number) {
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, a.currentTime + start);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + start + dur);
  g.gain.setValueAtTime(0.0001, a.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, a.currentTime + start + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + start + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + start);
  o.stop(a.currentTime + start + dur + 0.02);
}

function noise(a: AudioContext, start: number, dur: number, gain: number, lowpass: number) {
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = lowpass;
  const g = a.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination);
  src.start(a.currentTime + start);
}

export function sfx(s: Sound) {
  if (muted()) return;
  const a = ac();
  if (!a) return;
  switch (s) {
    case "tap":
      tone(a, 880, 0, 0.05, "square", 0.04);
      break;
    case "commit":
      tone(a, 110, 0, 0.22, "sine", 0.35, 55);
      noise(a, 0, 0.12, 0.25, 900);
      break;
    case "stamp":
      noise(a, 0, 0.09, 0.4, 1600);
      tone(a, 160, 0, 0.12, "triangle", 0.2, 80);
      break;
    case "good":
      tone(a, 660, 0, 0.12, "triangle", 0.12);
      tone(a, 990, 0.08, 0.16, "triangle", 0.1);
      break;
    case "bad":
      tone(a, 220, 0, 0.2, "sawtooth", 0.06, 150);
      break;
    case "alarm":
      tone(a, 740, 0, 0.13, "square", 0.05);
      tone(a, 554, 0.15, 0.13, "square", 0.05);
      tone(a, 740, 0.3, 0.13, "square", 0.05);
      break;
    case "tick":
      tone(a, 1500, 0, 0.025, "square", 0.03);
      break;
    case "roll":
      for (let i = 0; i < 9; i++) tone(a, 900 + i * 40, i * 0.07, 0.03, "square", 0.03);
      break;
    case "win":
      [523, 659, 784, 1046].forEach((f, i) => tone(a, f, i * 0.09, 0.22, "triangle", 0.12));
      break;
    case "lose":
      [392, 330, 262].forEach((f, i) => tone(a, f, i * 0.14, 0.3, "sawtooth", 0.05));
      break;
    case "whoosh":
      noise(a, 0, 0.35, 0.18, 2400);
      break;
  }
}

/** A short buzz on phones that support it, for big moments. */
export function buzz(ms = 30) {
  if (muted()) return;
  if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(ms);
}
