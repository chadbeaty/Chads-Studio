// Seeded randomness. Every roll is derived from (seed, key), not from a running sequence, so a roll gives the
// same answer however many other rolls happened first. That keeps replays exact and server checks simple.

/** 32-bit FNV-1a hash of a string. */
export function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** A number in [0, 1) that depends only on the seed and the key. */
export function roll(seed: number, key: string): number {
  let t = (hash(`${seed}:${key}`) + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Picks one item with a seeded roll. */
export function pick<T>(seed: number, key: string, items: readonly T[]): T {
  return items[Math.floor(roll(seed, key) * items.length)];
}

/** A fresh seed for a normal (non-daily) run. */
export function newSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}

/** The shared seed for a calendar day (UTC), e.g. "2026-12-16". */
export function daySeed(day: string): number {
  return hash(`off-the-record:${day}`) % 2 ** 31;
}
