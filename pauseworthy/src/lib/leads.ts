import { z } from "zod";
import { GOALS, SPENDS } from "@/content/form";
import { INDUSTRIES } from "@/content/industries";
import { PLANS } from "@/content/pricing";
import { ADS } from "@/content/work";
import { emptyReport, type Report } from "./report";
import type { Store } from "./store";

// One record for every company, whether they wrote to us or we went looking for them.
export const STATUSES = ["New", "Researching", "Report ready", "Sent", "Talking", "Pilot", "Retainer", "Not a fit"] as const;
export type Status = (typeof STATUSES)[number];

const line = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`).transform((s) => s.replace(/\s+/g, " "));
const optional = (max: number) => line(max).optional().default("");

/** Accepts "mystore.com" as well as a full address. Returns "" when it isn't a web page. */
export function tidyLink(raw: string) {
  const s = raw.trim();
  if (!s) return "";
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`);
    if ((url.protocol === "https:" || url.protocol === "http:") && /\.[a-z]{2,}$/i.test(url.hostname)) return url.href;
  } catch {}
  return "";
}
const webAddress = (missing?: string) =>
  z
    .string()
    .trim()
    .max(300, "That link is too long.")
    .optional()
    .default("")
    .transform((s, ctx) => {
      const link = tidyLink(s);
      if (link || (!s && !missing)) return link;
      ctx.addIssue({ code: "custom", message: s ? "That doesn't look like a web address. Try something like mystore.com." : missing! });
      return z.NEVER;
    });

const slug = (list: { slug: string }[]) => z.enum(list.map((x) => x.slug) as [string, ...string[]]).optional().catch(undefined);

export const leadSchema = z.object({
  name: line(100).pipe(z.string().min(1, "Tell us your name.")),
  email: z.string().trim().toLowerCase().max(200).pipe(z.email("Check the email address. It's where we'll write back.")),
  company: line(120).pipe(z.string().min(1, "What's the company called?")),
  website: webAddress("We need the website to see what you sell."),
  sells: line(300).pipe(z.string().min(1, "One line is plenty. What should the ads sell?")),
  competitors: z.string().trim().max(600, "Keep this under 600 characters.").optional().default(""),
  goals: z.array(z.enum(GOALS)).max(GOALS.length).optional().default([]).catch([]),
  goal: z.string().trim().max(1500, "Keep this under 1,500 characters.").optional().default(""),
  spend: z.enum(SPENDS).optional().catch(undefined),
  // Filled in by the page, never by the person.
  industry: slug(INDUSTRIES),
  like: slug(ADS),
  plan: slug(PLANS),
  source: optional(300).catch(""),
  // Hidden from people. Form-filling bots fill it in.
  fax: optional(200).catch("x"),
});
export type LeadInput = z.infer<typeof leadSchema>;

/** A company we found ourselves. Only the company name is needed to start. */
export const prospectSchema = z.object({
  company: line(120).pipe(z.string().min(1, "What's the company called?")),
  website: webAddress(),
  name: optional(100),
  role: optional(100),
  email: z.string().trim().toLowerCase().max(200).optional().default("").pipe(z.union([z.literal(""), z.email("That email address doesn't look right.")])),
  sells: optional(300),
  facts: optional(300),
  competitors: z.string().trim().max(600, "Keep this under 600 characters.").optional().default(""),
  industry: slug(INDUSTRIES),
});
export type ProspectInput = z.infer<typeof prospectSchema>;

export type Lead = Omit<LeadInput, "fax"> & {
  id: string;
  at: string;
  /** form = they wrote to us. outbound = we found them. */
  origin: "form" | "outbound";
  role: string;
  /** Revenue, funding, who backs them. Anything that says they fit. */
  facts: string;
  status: Status;
  notes: string;
  /** True when the hidden field was filled in. Kept, but sorted last. */
  maybeSpam: boolean;
  report: Report;
  /** The private link's code, once a report has been shared. */
  token: string;
  /** When they tapped the button on their report. */
  wantsToTalk: string;
  /** Only on enquiries from before January 2027, when the form took files. */
  files: { key: string; name: string; type: string; size: number }[];
};

const OLD_STATUS: Record<string, Status> = { "Ideas sent": "Sent", Client: "Pilot" };
/** Fills in anything a record saved by an older version doesn't have. */
export function fresh(raw: Partial<Lead> & { id: string; at: string }): Lead {
  const status = (STATUSES as readonly string[]).includes(raw.status ?? "") ? raw.status! : (OLD_STATUS[raw.status ?? ""] ?? "New");
  const blank = { name: "", email: "", company: "", website: "", sells: "", competitors: "", goals: [], goal: "", spend: undefined, industry: undefined, like: undefined, plan: undefined, source: "", origin: "form" as const, role: "", facts: "", notes: "", maybeSpam: false, token: "", wantsToTalk: "", files: [] };
  return { ...blank, ...raw, status, report: { ...emptyReport(), ...raw.report } };
}

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0])] ??= issue.message;
  return out;
}

const FREE_MAIL = /@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|aol|icloud|me|mac|proton|protonmail|gmx)\./i;
export const personalEmail = (email: string) => FREE_MAIL.test(email);

export const DAILY_CAP = 150;
export class TooMany extends Error {}

const ID = /^\d{4}-\d{2}-\d{2}T\d{6}-[0-9a-f]{8}$/;
export const leadKey = (id: string) => {
  if (!ID.test(id)) throw new Error("Bad id");
  return `leads/${id}.json`;
};
export const writeLead = (store: Store, lead: Lead) => store.put(leadKey(lead.id), JSON.stringify(lead, null, 2), "application/json");

async function create(store: Store, lead: Omit<Partial<Lead>, "id" | "at">, now: Date) {
  const stamp = now.toISOString().slice(0, 19).replace(/:/g, "");
  if ((await store.list(`leads/${stamp.slice(0, 10)}`)).length >= DAILY_CAP) throw new TooMany();
  const made = fresh({ ...lead, id: `${stamp}-${crypto.randomUUID().slice(0, 8)}`, at: now.toISOString() });
  await writeLead(store, made);
  return made;
}
export const saveLead = (store: Store, { fax, ...rest }: LeadInput, now = new Date()) => create(store, { ...rest, origin: "form", maybeSpam: fax !== "" }, now);
export const saveProspect = (store: Store, input: ProspectInput, now = new Date()) => create(store, { ...input, origin: "outbound" }, now);

export async function readLead(store: Store, id: string): Promise<Lead | null> {
  if (!ID.test(id)) return null;
  const found = await store.get(leadKey(id));
  return found ? fresh(JSON.parse(found.body.toString("utf8"))) : null;
}

export async function readLeads(store: Store, limit = 200): Promise<{ leads: Lead[]; total: number }> {
  const keys = await store.list("leads/");
  const leads: Lead[] = [];
  for (let i = 0; i < Math.min(keys.length, limit); i += 20) {
    const batch = await Promise.all(keys.slice(i, Math.min(i + 20, limit)).map((k) => store.get(k)));
    for (const b of batch) if (b) leads.push(fresh(JSON.parse(b.body.toString("utf8"))));
  }
  return { leads: leads.sort((a, b) => Number(a.maybeSpam) - Number(b.maybeSpam) || b.at.localeCompare(a.at)), total: keys.length };
}

export async function updateLead(store: Store, id: string, change: { status?: string; notes?: string } & Partial<ProspectInput> & Partial<Pick<Lead, "report" | "token" | "wantsToTalk">>) {
  const lead = await readLead(store, id);
  if (!lead) return null;
  const { status, notes, ...facts } = change;
  Object.assign(lead, facts);
  if (status && (STATUSES as readonly string[]).includes(status)) lead.status = status as Status;
  if (notes !== undefined) lead.notes = notes.slice(0, 4000);
  await writeLead(store, lead);
  return lead;
}

export async function removeLead(store: Store, id: string) {
  const lead = await readLead(store, id);
  if (!lead) return;
  const shared = lead.token ? [`reports/${lead.token}.json`, `opens/${lead.token}.json`] : [];
  await store.remove([...lead.files.map((f) => f.key), ...(await store.list(`files/${id}/`)), ...shared, leadKey(id)]);
}

/** Moves a company along, never back. Dealing with "Not a fit" is up to a person. */
export const ahead = (now: Status, to: Status): Status => (now !== "Not a fit" && STATUSES.indexOf(now) < STATUSES.indexOf(to) ? to : now);

/** Spreadsheet-safe: a cell that starts like a formula gets a leading apostrophe. */
export function toCsv(leads: Lead[]) {
  const cell = (v: unknown) => {
    const s = String(v ?? "");
    return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
  };
  const cols: [string, (l: Lead) => unknown][] = [
    ["Date", (l) => l.at], ["Status", (l) => l.status], ["Found by", (l) => (l.origin === "form" ? "They wrote to us" : "We found them")], ["Company", (l) => l.company], ["Website", (l) => l.website],
    ["Name", (l) => l.name], ["Role", (l) => l.role], ["Email", (l) => l.email], ["Sells", (l) => l.sells], ["Revenue or funding", (l) => l.facts], ["Industry", (l) => l.industry],
    ["Competitors", (l) => l.competitors], ["Wants", (l) => [...l.goals, l.goal].filter(Boolean).join("; ")], ["Ad spend", (l) => l.spend], ["Liked ad", (l) => l.like], ["Plan", (l) => l.plan],
    ["Came from", (l) => l.source], ["Report shared", (l) => (l.token ? "Yes" : "")], ["Notes", (l) => l.notes],
  ];
  return "\ufeff" + [cols.map(([h]) => cell(h)).join(","), ...leads.map((l) => cols.map(([, f]) => cell(f(l))).join(","))].join("\r\n");
}
