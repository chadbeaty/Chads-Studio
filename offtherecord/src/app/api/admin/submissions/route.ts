import { z } from "zod";
import { checkDraft } from "@/lib/builder";
import { audit, caller, isStaff } from "@/lib/server/auth";
import { library } from "@/lib/server/content";
import { db } from "@/lib/server/db";
import { body, fail, json, offline } from "@/lib/server/http";

/** The review queue. */
export async function GET(req: Request) {
  const client = db();
  if (!client) return offline();
  if (!isStaff(await caller(req))) return fail("Staff only.", 403);
  const status = new URL(req.url).searchParams.get("status") ?? "pending";
  const { data } = await client
    .from("submissions")
    .select("id, author, title, scenario, status, review_note, created_at, published_id")
    .eq("status", ["pending", "approved", "rejected", "removed"].includes(status) ? status : "pending")
    .order("created_at", { ascending: true })
    .limit(50);
  return json({ submissions: data ?? [] });
}

const Body = z.object({ id: z.string().uuid(), action: z.enum(["approve", "reject", "remove"]), note: z.string().max(500).optional() });

/** Approve (publishes it), reject (with a note to the author) or remove a published one. */
export async function POST(req: Request) {
  const client = db();
  if (!client) return offline();
  const who = await caller(req);
  if (!isStaff(who)) return fail("Staff only.", 403);
  const parsed = Body.safeParse(await body(req, 2_000));
  if (!parsed.success) return fail("Bad request.");
  const { id, action, note } = parsed.data;
  const { data: sub } = await client.from("submissions").select("*").eq("id", id).maybeSingle();
  if (!sub) return fail("Not found.", 404);
  const now = new Date().toISOString();

  if (action === "approve") {
    const lib = await library(true);
    const publishedId = sub.published_id ?? `u-${id.slice(0, 8)}`;
    const check = checkDraft(sub.draft, lib.characters, publishedId); // re-check against today's rules
    if (!check.ok || !check.scenario) return json({ error: "It no longer passes the checks.", problems: check.problems }, 422);
    const up = await client.from("scenarios").upsert({ id: publishedId, data: check.scenario, status: "published", source: "player", author: sub.author, updated_by: who.id, updated_at: now });
    if (up.error) return fail("Couldn't publish.", 500);
    await client.from("submissions").update({ status: "approved", reviewed_by: who.id, reviewed_at: now, review_note: note ?? null, published_id: publishedId }).eq("id", id);
  } else {
    if (sub.published_id) await client.from("scenarios").update({ status: "hidden", updated_by: who.id, updated_at: now }).eq("id", sub.published_id);
    await client.from("submissions").update({ status: action === "reject" ? "rejected" : "removed", reviewed_by: who.id, reviewed_at: now, review_note: note ?? null }).eq("id", id);
  }
  await audit(who.id, `submission.${action}`, "submission", id, note);
  await library(true);
  return json({ ok: true });
}
