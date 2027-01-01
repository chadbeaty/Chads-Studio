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
    ["Name", lead.name], ["Email", lead.email], ["Company", lead.company], ["Website", lead.website], ["Sells", lead.sells], ["Industry", lead.industry],
    ["Wants", lead.goal], ["Reference", lead.reference], ["Liked ad", lead.like], ["Plan", lead.plan], ["Came from", lead.source], ["Files", lead.files.length || ""],
  ].filter(([, v]) => v);
  return { subject: `New enquiry: ${lead.company}`, text: `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nOpen it: ${SITE.url}/desk` };
}

export function prospectMail(lead: Lead) {
  return {
    subject: "We got it. Your ad ideas are next.",
    text: `Hi ${lead.name.split(" ")[0]},\n\nThanks for telling us about ${lead.company}. A person reads every one of these.\n\nYou'll get ${PROMISE.freeConcepts} ad ideas from us within ${PROMISE.reply}. If you want to add anything, just reply to this email.\n\n${SITE.name}`,
  };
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
