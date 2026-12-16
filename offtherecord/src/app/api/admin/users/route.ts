import { z } from "zod";
import { audit, caller, isAdmin, isStaff } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { body, fail, json, offline } from "@/lib/server/http";

/** Find a player by leaderboard name. */
export async function GET(req: Request) {
  const client = db();
  if (!client) return offline();
  if (!isStaff(await caller(req))) return fail("Staff only.", 403);
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 24);
  let query = client.from("profiles").select("id, handle, role, suspended, suspended_reason, created_at").order("created_at", { ascending: false }).limit(25);
  if (q) query = query.ilike("handle", `%${q.replace(/[%_]/g, "")}%`);
  const { data } = await query;
  return json({ users: data ?? [] });
}

const Body = z.object({
  id: z.string().uuid(),
  action: z.enum(["suspend", "unsuspend", "role"]),
  role: z.enum(["player", "moderator", "admin"]).optional(),
  note: z.string().max(500).optional(),
});

/** Moderators suspend players; only admins change roles. Nobody can act on themselves. */
export async function POST(req: Request) {
  const client = db();
  if (!client) return offline();
  const who = await caller(req);
  if (!isStaff(who)) return fail("Staff only.", 403);
  const parsed = Body.safeParse(await body(req, 2_000));
  if (!parsed.success) return fail("Bad request.");
  const { id, action, role, note } = parsed.data;
  if (id === who.id) return fail("You can't do that to your own account.");
  const { data: target } = await client.from("profiles").select("role").eq("id", id).maybeSingle();
  if (!target) return fail("Not found.", 404);
  if (target.role !== "player" && !isAdmin(who)) return fail("Only an admin can act on staff.", 403);
  if (action === "role") {
    if (!isAdmin(who) || !role) return fail("Only an admin can change roles.", 403);
    await client.from("profiles").update({ role }).eq("id", id);
  } else {
    await client.from("profiles").update({ suspended: action === "suspend", suspended_reason: action === "suspend" ? (note ?? null) : null }).eq("id", id);
  }
  await audit(who.id, action === "role" ? `user.role.${role}` : `user.${action}`, "profile", id, note);
  return json({ ok: true });
}
