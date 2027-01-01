import { PROMISE, SITE } from "@/content/site";
import type { Lead } from "./leads";

// Emails switch on by themselves once all three settings exist (Resend). Without them the site still works and every
// enquiry is still saved; nobody gets an email, and the pages don't claim otherwise.
const settings = () => {
  const { RESEND_API_KEY: key, EMAIL_FROM: from, OWNER_EMAIL: owner } = process.env;
  return key && from && owner ? { key, from, owner } : null;
};
export const emailOn = () => settings() !== null;

async function send(key: string, mail: Record<string, unknown>) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(mail),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Email was refused (${res.status})`);
}

export function ownerMail(lead: Lead) {
  const rows = [
    ["Name", lead.name], ["Email", lead.email], ["Company", lead.company], ["Website", lead.website], ["Sells", lead.sells], ["Competitors", lead.competitors],
    ["Wants", [...lead.goals, lead.goal].filter(Boolean).join("; ")], ["Ad spend", lead.spend], ["Liked ad", lead.like], ["Plan", lead.plan], ["Came from", lead.source],
  ].filter(([, v]) => v);
  return { subject: `New request: ${lead.company}`, text: `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nOpen it: ${SITE.url}/desk/${lead.id}` };
}

export function prospectMail(lead: Lead) {
  return {
    subject: "We got your request",
    text: `Hi ${lead.name.split(" ")[0]},\n\nThanks for telling us about ${lead.company}. A person reads every one of these.\n\nWe'll look at your site and who you're up against, then tell you within ${PROMISE.reply} if it's a fit. If it is, you'll have your analysis in ${PROMISE.analysis}.\n\nWant to add anything? Just reply to this email.\n\n${SITE.name}`,
  };
}

/** Tells the owner when someone who opened their private report wants to talk. */
export async function sendWantsToTalk(company: string, id: string) {
  const s = settings();
  if (!s) return;
  await send(s.key, { from: s.from, to: [s.owner], subject: `${company} wants to talk`, text: `${company} read their report and asked to talk.\n\nOpen it: ${SITE.url}/desk/${id}` }).catch((e: Error) => console.error("Email not sent:", e.message));
}

export async function sendEmails(lead: Lead) {
  const s = settings();
  if (!s || lead.maybeSpam) return;
  const results = await Promise.allSettled([
    send(s.key, { from: s.from, to: [s.owner], reply_to: lead.email, ...ownerMail(lead) }),
    send(s.key, { from: s.from, to: [lead.email], reply_to: s.owner, ...prospectMail(lead) }),
  ]);
  // The enquiry is already saved, so a failed email is logged, never shown as a failed form.
  for (const r of results) if (r.status === "rejected") console.error("Email not sent:", r.reason instanceof Error ? r.reason.message : r.reason);
}
