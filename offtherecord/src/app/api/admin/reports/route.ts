import { z } from "zod";
import { audit, caller, isStaff } from "@/lib/server/auth";
import { library } from "@/lib/server/content";
import { db } from "@/lib/server/db";
import { body, fail, json, offline } from "@/lib/server/http";

export async function GET(req: Request) {
  const client = db();
  if (!client) return offline();
  if (!isStaff(await caller(req))) return fail("Staff only.", 403);
  const { data } = await client.from("reports").select("id, target_type, target_id, reason, status, created_at").eq("status", "open").order("created_at").limit(100);
  return json({ reports: data ?? [] });
}

const Body = z.object({ id: z.string().uuid(), action: z.enum(["dismiss", "remove"]), note: z.string().max(500).optional() });

/** Dismiss a report, or act on it: hide the scenario, delete the game, or clear the name. */
export async function POST(req: Request) {
  const client = db();
  if (!client) return offline();
  const who = await caller(req);
  if (!isStaff(who)) return fail("Staff only.", 403);
  const parsed = Body.safeParse(await body(req, 2_000));
  if (!parsed.success) return fail("Bad request.");
  const { data: rep } = await client.from("reports").select("*").eq("id", parsed.data.id).maybeSingle();
  if (!rep) return fail("Not found.", 404);
  if (parsed.data.action === "remove") {
    if (rep.target_type === "scenario") {
      await client.from("scenarios").update({ status: "hidden", updated_by: who.id, updated_at: new Date().toISOString() }).eq("id", rep.target_id).eq("source", "player");
      await client.from("submissions").update({ status: "removed" }).eq("published_id", rep.target_id);
      await library(true);
    } else if (rep.target_type === "run") await client.from("runs").delete().eq("id", rep.target_id);
    else if (rep.target_type === "profile") await client.from("profiles").update({ handle: null }).eq("id", rep.target_id);
  }
  await client.from("reports").update({ status: parsed.data.action === "remove" ? "resolved" : "dismissed", handled_by: who.id, handled_at: new Date().toISOString() }).eq("id", rep.id);
  await audit(who.id, `report.${parsed.data.action}`, rep.target_type, rep.target_id, parsed.data.note);
  return json({ ok: true });
}
