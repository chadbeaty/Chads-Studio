import { randomBytes } from "node:crypto";
import { z } from "zod";
import type { Runner } from "./board";
import type { Lead } from "./leads";
import type { Store } from "./store";

// The competitor report. It's built by hand on the desk, and shared through a private link. Sharing writes a separate
// copy holding only what the company should see, so our notes about them can never leak through the public page.
const text = (max: number) => z.string().trim().max(max).catch("").default("");
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).catch("").default("");
const link = z.string().trim().max(600).catch("").default("").transform((s) => (/^https?:\/\/[^\s]+$/i.test(s) ? s : ""));

export const MAX_ADS = 10;
const reportSchema = z.object({
  /** The day someone last went through the ads by hand. */
  checked: day,
  intro: text(600),
  ads: z.array(z.object({ brand: text(80), line: text(140), idea: text(60), started: day, link })).max(MAX_ADS).catch([]).default([]),
  seen: z.array(text(300)).max(5).catch([]).default([]),
  gap: text(400),
  ideas: z.array(z.object({ opening: text(140), shot: text(400), ask: text(140), why: text(400) })).max(3).catch([]).default([]),
  videoNote: text(300),
  video: z.object({ parts: z.array(z.number().int().positive()).min(1).max(12), type: z.enum(["video/mp4", "video/webm"]) }).nullable().catch(null).default(null),
});
export type Report = z.infer<typeof reportSchema>;
export const emptyReport = (): Report => reportSchema.parse({});

/** Tidies what the desk sends. Empty rows are dropped. */
export function cleanReport(raw: unknown): Report {
  const r = reportSchema.parse(raw ?? {});
  return { ...r, ads: r.ads.filter((a) => a.brand || a.line || a.started), seen: r.seen.filter(Boolean), ideas: r.ideas.filter((i) => i.opening || i.shot || i.why) };
}

export const daysBetween = (from: string, to: string) => Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000));
export const asBoard = (r: Report): Runner[] =>
  r.ads
    .filter((a) => a.brand && a.started && r.checked)
    .map((a) => ({ brand: a.brand, line: a.line, idea: a.idea, days: daysBetween(a.started, r.checked), link: a.link || undefined }))
    .sort((a, b) => b.days - a.days);

/** What still has to be filled in before a report can be shared. Empty means it's ready. */
export function missing(r: Report): string[] {
  const out: string[] = [];
  if (!r.checked) out.push("The day you checked their ads");
  if (r.ads.length < 3) out.push("At least three competitor ads");
  if (r.ads.some((a) => !a.brand || !a.line || !a.idea || !a.started)) out.push("Every ad needs a brand, what it says, the idea behind it and a start date");
  if (r.checked && r.ads.some((a) => a.started > r.checked)) out.push("An ad starts after the day you checked. Fix one of the dates");
  if (r.seen.length < 1) out.push("At least one thing you noticed");
  if (!r.gap) out.push("The gap");
  if (r.ideas.length < 3 || r.ideas.some((i) => !i.opening || !i.why)) out.push("Three ideas, each with an opening line and a reason");
  return out;
}

export type Shared = { id: string; company: string; at: string; report: Report };
const TOKEN = /^[A-Za-z0-9_-]{22}$/;
export const newToken = () => randomBytes(16).toString("base64url");
export const sharedKey = (token: string) => `reports/${token}.json`;
const opensKey = (token: string) => `opens/${token}.json`;

const json = async <T>(store: Store, key: string) => {
  const found = await store.get(key);
  return found ? (JSON.parse(found.body.toString("utf8")) as T) : null;
};

export async function share(store: Store, lead: Lead, now = new Date()): Promise<string> {
  if (missing(lead.report).length) throw new Error("The report isn't finished");
  const token = lead.token || newToken();
  const copy: Shared = { id: lead.id, company: lead.company, at: now.toISOString(), report: lead.report };
  await store.put(sharedKey(token), JSON.stringify(copy, null, 2), "application/json");
  return token;
}
/** The old link stops working for good. Sharing again makes a new one. */
export const unshare = (store: Store, token: string) => store.remove([sharedKey(token), opensKey(token)]);

export const readShared = async (store: Store, token: string) => (TOKEN.test(token) ? json<Shared>(store, sharedKey(token)) : null);

export type Opens = { count: number; last: string };
export const readOpens = async (store: Store, token: string): Promise<Opens> => (TOKEN.test(token) && (await json<Opens>(store, opensKey(token)))) || { count: 0, last: "" };
export async function countOpen(store: Store, token: string, now = new Date()) {
  if (!(await readShared(store, token))) return false;
  const was = await readOpens(store, token);
  await store.put(opensKey(token), JSON.stringify({ count: was.count + 1, last: now.toISOString() }), "application/json");
  return true;
}
// Sample videos. The host takes about 4 MB at a time, so the desk sends a file in pieces and the site plays them back as one.
export const PART = 3_500_000;
export const MAX_PARTS = 12;
export const partKey = (id: string, n: number) => `files/${id}/sample-${String(n).padStart(2, "0")}`;
export function videoType(first: Buffer): "video/mp4" | "video/webm" | null {
  if (first.toString("latin1", 4, 8) === "ftyp" && !/^(heic|heix|mif1|msf1|hevc|avif)/.test(first.toString("latin1", 8, 12))) return "video/mp4";
  return first.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])) ? "video/webm" : null;
}

/** Plays the pieces as one file, and lets phones skip around in it (they refuse video that can't). */
export function serveVideo(store: Store, id: string, video: NonNullable<Report["video"]>, range: string | null): Response {
  const size = video.parts.reduce((a, b) => a + b, 0);
  const asked = range?.match(/^bytes=(\d*)-(\d*)$/);
  let from = 0;
  let to = size - 1;
  if (asked && (asked[1] || asked[2])) {
    if (asked[1]) {
      from = Number(asked[1]);
      if (asked[2]) to = Math.min(Number(asked[2]), to);
    } else from = Math.max(0, size - Number(asked[2]));
    if (from > to) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  const pieces: { n: number; a: number; b: number }[] = [];
  video.parts.reduce((start, length, n) => {
    const a = Math.max(from - start, 0);
    const b = Math.min(to - start + 1, length);
    if (a < b) pieces.push({ n, a, b });
    return start + length;
  }, 0);
  const body = new ReadableStream<Uint8Array>({
    async pull(c) {
      const next = pieces.shift();
      if (!next) return c.close();
      const part = await store.get(partKey(id, next.n));
      if (!part) return c.error(new Error("A piece of the video is missing"));
      c.enqueue(new Uint8Array(part.body.subarray(next.a, next.b)));
    },
  });
  return new Response(body, {
    status: asked ? 206 : 200,
    headers: {
      "Content-Type": video.type,
      "Content-Length": String(to - from + 1),
      "Accept-Ranges": "bytes",
      ...(asked && { "Content-Range": `bytes ${from}-${to}/${size}` }),
      "Cache-Control": "private, max-age=600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
