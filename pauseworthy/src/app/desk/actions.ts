"use server";

import { refresh } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { TooMany, ahead, fieldErrors, prospectSchema, readLead, removeLead, saveProspect, updateLead } from "@/lib/leads";
import { allow, visitor } from "@/lib/limit";
import { cleanReport, missing, share, unshare } from "@/lib/report";
import { COOKIE, DAYS, newSession, passwordOk, sessionOk } from "@/lib/session";
import { getStore } from "@/lib/store";

async function mustBeIn() {
  if (!sessionOk((await cookies()).get(COOKIE)?.value)) redirect("/desk");
}

export async function signIn(_: string, form: FormData): Promise<string> {
  if (!allow(`desk:${visitor(await headers())}`, 8, 15 * 60_000)) return "Too many tries. Wait 15 minutes, then try again.";
  await new Promise((ok) => setTimeout(ok, 400));
  if (!passwordOk(String(form.get("password") ?? "").trim())) return "That's not the password.";
  (await cookies()).set(COOKIE, newSession(), { httpOnly: true, secure: process.env.NODE_ENV === "production" && !process.env.LEADS_DIR, sameSite: "strict", path: "/desk", maxAge: DAYS * 86_400 });
  redirect("/desk");
}

export async function signOut() {
  (await cookies()).set(COOKIE, "", { path: "/desk", maxAge: 0 });
  redirect("/desk");
}

export async function save(form: FormData) {
  await mustBeIn();
  await updateLead(getStore(), String(form.get("id")), { status: String(form.get("status") ?? ""), notes: String(form.get("notes") ?? "") });
  refresh();
}

export async function remove(form: FormData) {
  await mustBeIn();
  await removeLead(getStore(), String(form.get("id")));
  redirect("/desk");
}

export type Answer = { errors: Record<string, string>; values: Record<string, string>; saved?: boolean };

/** Adds a company we found, or changes the facts about one that's already there. */
export async function saveCompany(_: Answer, form: FormData): Promise<Answer> {
  await mustBeIn();
  const values = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;
  const parsed = prospectSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  if (values.id) {
    await updateLead(getStore(), values.id, parsed.data);
    refresh();
    return { errors: {}, values, saved: true };
  }
  let id: string;
  try {
    id = (await saveProspect(getStore(), parsed.data)).id;
  } catch (e) {
    return { errors: { company: e instanceof TooMany ? "That's the most we can add in one day." : "That didn't save. Try again in a minute." }, values };
  }
  redirect(`/desk/${id}`);
}

/** Saves the report. If it's already shared, the page behind the private link changes too. */
export async function saveReport(id: string, draft: string): Promise<{ missing: string[]; live: boolean }> {
  await mustBeIn();
  const store = getStore();
  const before = await readLead(store, id);
  if (!before) throw new Error("No such company");
  // The video is handled by its own upload, so the draft can't change it.
  const report = { ...cleanReport(JSON.parse(draft)), video: before.report.video };
  const lead = (await updateLead(store, id, { report, status: ahead(before.status, "Researching") }))!;
  const left = missing(report);
  const live = Boolean(lead.token) && left.length === 0;
  if (live) await share(store, lead);
  refresh();
  return { missing: left, live };
}

export async function startSharing(id: string) {
  await mustBeIn();
  const store = getStore();
  const lead = await readLead(store, id);
  if (!lead || missing(lead.report).length) return;
  const token = await share(store, lead);
  await updateLead(store, id, { token, status: ahead(lead.status, "Report ready") });
  refresh();
}

export async function stopSharing(id: string) {
  await mustBeIn();
  const store = getStore();
  const lead = await readLead(store, id);
  if (!lead?.token) return;
  await unshare(store, lead.token);
  await updateLead(store, id, { token: "" });
  refresh();
}
