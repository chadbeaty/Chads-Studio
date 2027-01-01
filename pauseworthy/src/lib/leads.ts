import { z } from "zod";
import { INDUSTRIES } from "@/content/industries";
import { ADS } from "@/content/work";
import { PLANS } from "@/content/pricing";
import type { Store } from "./store";

export const STATUSES = ["New", "Ideas sent", "Talking", "Client", "Not a fit"] as const;
export type Status = (typeof STATUSES)[number];
export const OTHER_INDUSTRY = "other";

const line = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`).transform((s) => s.replace(/\s+/g, " "));
const optional = (max: number) => line(max).optional().default("");

/** Accepts "mystore.com" as well as a full address. Empty is fine. */
const webAddress = z
  .string()
  .trim()
  .max(300, "That link is too long.")
  .optional()
  .default("")
  .transform((s, ctx) => {
    if (!s) return "";
    try {
      const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`);
      if ((url.protocol === "https:" || url.protocol === "http:") && /\.[a-z]{2,}$/i.test(url.hostname)) return url.href;
    } catch {}
    ctx.addIssue({ code: "custom", message: "That doesn't look like a web address. Try something like mystore.com." });
    return z.NEVER;
  });

export const leadSchema = z.object({
  name: line(100).pipe(z.string().min(1, "Tell us your name.")),
  email: z.string().trim().toLowerCase().max(200).pipe(z.email("Check the email address. We need it to send your ideas.")),
  company: line(120).pipe(z.string().min(1, "What's the business called?")),
  website: webAddress,
  sells: line(300).pipe(z.string().min(1, "One line is plenty. What do you sell?")),
  industry: z.enum([OTHER_INDUSTRY, ...INDUSTRIES.map((i) => i.slug)], "Pick the closest one."),
  goal: z.string().trim().max(1500, "Keep this under 1,500 characters.").optional().default(""),
  reference: webAddress,
  // Filled in by the page, never by the person.
  like: z.enum(ADS.map((a) => a.slug) as [string, ...string[]]).optional().catch(undefined),
  plan: z.enum(PLANS.map((p) => p.slug) as [string, ...string[]]).optional().catch(undefined),
  source: optional(300).catch(""),
  // Hidden from people. Form-filling bots fill it in.
  fax: optional(200).catch("x"),
});

export type LeadInput = z.infer<typeof leadSchema>;
export type Lead = Omit<LeadInput, "fax"> & {
  id: string;
  at: string;
  files: { key: string; name: string; type: string; size: number }[];
  status: Status;
  notes: string;
  /** True when the hidden field was filled in. Kept, but sorted last. */
  maybeSpam: boolean;
};

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0])] ??= issue.message;
  return out;
}

const KINDS: { type: string; ext: string; test: (b: Buffer) => boolean }[] = [
  { type: "image/jpeg", ext: "jpg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { type: "image/png", ext: "png", test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { type: "image/webp", ext: "webp", test: (b) => b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP" },
  { type: "image/heic", ext: "heic", test: (b) => b.toString("latin1", 4, 8) === "ftyp" && /^(heic|heix|mif1|msf1|hevc)$/.test(b.toString("latin1", 8, 12)) },
  { type: "application/pdf", ext: "pdf", test: (b) => b.toString("latin1", 0, 5) === "%PDF-" },
];

/** Goes by what's in the file, never by its name. */
export const sniff = (b: Buffer) => KINDS.find((k) => k.test(b)) ?? null;

export const MAX_FILES = 3;
export const MAX_TOTAL = 4 * 1024 * 1024;
export const DAILY_CAP = 150;

export class TooMany extends Error {}

export async function saveLead(store: Store, input: LeadInput, files: { name: string; body: Buffer }[], now = new Date()): Promise<Lead> {
  const { fax, ...rest } = input;
  const stamp = now.toISOString().slice(0, 19).replace(/:/g, "");
  const today = await store.list(`leads/${stamp.slice(0, 10)}`);
  if (today.length >= DAILY_CAP) throw new TooMany();
  const id = `${stamp}-${crypto.randomUUID().slice(0, 8)}`;
  const saved: Lead["files"] = [];
  for (const [i, f] of files.entries()) {
    const kind = sniff(f.body);
    if (!kind) continue;
    const key = `files/${id}/${i + 1}.${kind.ext}`;
    await store.put(key, f.body, kind.type);
    saved.push({ key, name: f.name.replace(/[^\w .()-]+/g, "_").slice(-80), type: kind.type, size: f.body.length });
  }
  const lead: Lead = { ...rest, id, at: now.toISOString(), files: saved, status: "New", notes: "", maybeSpam: fax !== "" };
  await store.put(`leads/${id}.json`, JSON.stringify(lead, null, 2), "application/json");
  return lead;
}

const ID = /^\d{4}-\d{2}-\d{2}T\d{6}-[0-9a-f]{8}$/;
export const leadKey = (id: string) => {
  if (!ID.test(id)) throw new Error("Bad id");
  return `leads/${id}.json`;
};

export async function readLead(store: Store, id: string): Promise<Lead | null> {
  const found = await store.get(leadKey(id));
  return found ? (JSON.parse(found.body.toString("utf8")) as Lead) : null;
}

export async function readLeads(store: Store, limit = 200): Promise<{ leads: Lead[]; total: number }> {
  const keys = await store.list("leads/");
  const leads: Lead[] = [];
  for (let i = 0; i < Math.min(keys.length, limit); i += 20) {
    const batch = await Promise.all(keys.slice(i, Math.min(i + 20, limit)).map((k) => store.get(k)));
    for (const b of batch) if (b) leads.push(JSON.parse(b.body.toString("utf8")) as Lead);
  }
  return { leads: leads.sort((a, b) => Number(a.maybeSpam) - Number(b.maybeSpam) || b.at.localeCompare(a.at)), total: keys.length };
}

export async function updateLead(store: Store, id: string, change: { status?: string; notes?: string }) {
  const lead = await readLead(store, id);
  if (!lead) return null;
  if (change.status && (STATUSES as readonly string[]).includes(change.status)) lead.status = change.status as Status;
  if (change.notes !== undefined) lead.notes = change.notes.slice(0, 4000);
  await store.put(leadKey(id), JSON.stringify(lead, null, 2), "application/json");
  return lead;
}

export async function removeLead(store: Store, id: string) {
  const lead = await readLead(store, id);
  if (lead) await store.remove([...lead.files.map((f) => f.key), leadKey(id)]);
}

/** Spreadsheet-safe: a cell that starts like a formula gets a leading apostrophe. */
export function toCsv(leads: Lead[]) {
  const cell = (v: unknown) => {
    const s = String(v ?? "");
    return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
  };
  const cols: [string, (l: Lead) => unknown][] = [
    ["Date", (l) => l.at], ["Status", (l) => l.status], ["Name", (l) => l.name], ["Email", (l) => l.email], ["Company", (l) => l.company],
    ["Website", (l) => l.website], ["Sells", (l) => l.sells], ["Industry", (l) => l.industry], ["Wants", (l) => l.goal], ["Reference", (l) => l.reference],
    ["Liked ad", (l) => l.like], ["Plan", (l) => l.plan], ["Came from", (l) => l.source], ["Files", (l) => l.files.length], ["Notes", (l) => l.notes],
  ];
  return "\ufeff" + [cols.map(([h]) => cell(h)).join(","), ...leads.map((l) => cols.map(([, f]) => cell(f(l))).join(","))].join("\r\n");
}
