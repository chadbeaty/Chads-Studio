import { z } from "zod";
import { checkDraft } from "@/lib/builder";
import { caller } from "@/lib/server/auth";
import { library } from "@/lib/server/content";
import { db } from "@/lib/server/db";
import { allowed, body, fail, json, offline } from "@/lib/server/http";

/** A player sends a scenario for review. The server re-runs every check; nothing is public until approved. */
export async function POST(req: Request) {
  const client = db();
  if (!client) return offline();
  const who = await caller(req);
  if (!who) return fail("Sign in to send a scenario.", 401);
  if (who.suspended) return fail("This account is suspended.", 403);
  if (!(await allowed(`submit:${who.id}`, 5, 86400))) return fail("That's five for today. Send more tomorrow.", 429);
  const parsed = z.object({ draft: z.unknown() }).safeParse(await body(req, 60_000));
  if (!parsed.success) return fail("Bad draft.");
  const { count } = await client.from("submissions").select("id", { count: "exact", head: true }).eq("author", who.id).eq("status", "pending");
  if ((count ?? 0) >= 3) return fail("You have three scenarios waiting for review already.", 429);
  const lib = await library();
  const check = checkDraft(parsed.data.draft, lib.characters, "u-pending");
  if (!check.ok || !check.scenario) return json({ error: "It doesn't pass the checks yet.", problems: check.problems }, 422);
  const { data, error } = await client
    .from("submissions")
    .insert({ author: who.id, title: check.scenario.title, draft: parsed.data.draft, scenario: check.scenario })
    .select("id")
    .single();
  if (error) return fail("Couldn't send it.", 500);
  return json({ id: data.id });
}

/** The player's own submissions and their review status. */
export async function GET(req: Request) {
  const client = db();
  if (!client) return offline();
  const who = await caller(req);
  if (!who) return fail("Sign in first.", 401);
  const { data } = await client.from("submissions").select("id, title, status, review_note, created_at, published_id").eq("author", who.id).order("created_at", { ascending: false }).limit(20);
  return json({ submissions: data ?? [] });
}
