/** Everything is encrypted with a random key. That key is locked twice: once with the passphrase, once with the recovery key. */
const enc = new TextEncoder(), dec = new TextDecoder();
/** OWASP's 2023 figure for PBKDF2 with SHA-256. */
export const ITERATIONS = 600_000;

type Bytes = Uint8Array<ArrayBuffer>;
export interface Sealed { iv: Bytes; data: Bytes }
export interface Header { v: 1; iterations: number; salt: Bytes; byPass: Sealed; recoverySalt: Bytes; byRecovery: Sealed }

const random = (n: number): Bytes => crypto.getRandomValues(new Uint8Array(n));

async function keyFrom(secret: string, salt: Bytes, iterations: number) {
  const base = await crypto.subtle.importKey("raw", enc.encode(secret.normalize("NFKC")), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
/** The name is bound in, so one encrypted record can't be swapped for another. */
export async function seal(key: CryptoKey, name: string, data: Bytes): Promise<Sealed> {
  const iv = random(12);
  return { iv, data: new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: enc.encode(name) }, key, data)) };
}
export async function open(key: CryptoKey, name: string, s: Sealed): Promise<Bytes> {
  return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: s.iv, additionalData: enc.encode(name) }, key, s.data));
}
const usable = (raw: Bytes) => crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);

/** 125 bits, in letters that can't be mistaken for each other. */
export function newRecoveryKey(): string {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return [...random(25)].map((b, i) => (i && i % 5 === 0 ? "-" : "") + abc[b & 31]).join("");
}
const tidy = (r: string) => r.toUpperCase().replace(/[^A-Z0-9]/g, "");

export async function createHeader(pass: string, recovery: string, iterations = ITERATIONS): Promise<{ header: Header; key: CryptoKey }> {
  const raw = random(32), salt = random(16), recoverySalt = random(16);
  const [byPass, byRecovery] = await Promise.all([keyFrom(pass, salt, iterations).then((k) => seal(k, "key", raw)), keyFrom(tidy(recovery), recoverySalt, iterations).then((k) => seal(k, "key", raw))]);
  const key = await usable(raw);
  raw.fill(0);
  return { header: { v: 1, iterations, salt, byPass, recoverySalt, byRecovery }, key };
}
async function rawKey(h: Header, secret: string, how: "pass" | "recovery"): Promise<Bytes | null> {
  try {
    return how === "pass" ? await open(await keyFrom(secret, h.salt, h.iterations), "key", h.byPass) : await open(await keyFrom(tidy(secret), h.recoverySalt, h.iterations), "key", h.byRecovery);
  } catch { return null; }
}
export async function unlock(h: Header, secret: string, how: "pass" | "recovery" = "pass"): Promise<CryptoKey | null> {
  const raw = await rawKey(h, secret, how);
  if (!raw) return null;
  const key = await usable(raw);
  raw.fill(0);
  return key;
}
export async function changePass(h: Header, secret: string, how: "pass" | "recovery", next: string): Promise<Header | null> {
  const raw = await rawKey(h, secret, how);
  if (!raw) return null;
  const salt = random(16), byPass = await seal(await keyFrom(next, salt, h.iterations), "key", raw);
  raw.fill(0);
  return { ...h, salt, byPass };
}
export const toBytes = (s: string): Bytes => enc.encode(s);
export const toText = (b: Bytes) => dec.decode(b);

/** Twelve characters or more, and not one of the usual suspects. */
export function weak(p: string): string | null {
  if (p.length < 12) return "Use at least 12 characters. Four random words work well.";
  if (new Set(p).size < 6 || /^(.{1,4})\1+$/.test(p) || /password|12345|qwerty|abcdef/i.test(p)) return "That’s too easy to guess. Try four random words.";
  return null;
}

const b64 = (b: Bytes) => { let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
const un64 = (s: string): Bytes => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
/** Backups hold only encrypted data and the locked key. */
export const pack = (x: unknown): string => JSON.stringify(x, (_k, v) => (v instanceof Uint8Array ? { $b: b64(v as Bytes) } : v));
export const unpack = <T>(s: string): T => JSON.parse(s, (_k, v) => (v && typeof v === "object" && typeof v.$b === "string" ? un64(v.$b) : v)) as T;
