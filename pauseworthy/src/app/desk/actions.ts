"use server";

import { refresh } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { removeLead, updateLead } from "@/lib/leads";
import { allow, visitor } from "@/lib/limit";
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
  refresh();
}
