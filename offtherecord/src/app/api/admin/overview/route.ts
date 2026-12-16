import { caller, isStaff } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { fail, json, offline } from "@/lib/server/http";

/** Newsroom front page: journey analytics, queues and cost. Staff only. */
export async function GET(req: Request) {
  const client = db();
  if (!client) return offline();
  const who = await caller(req);
  if (!isStaff(who)) return fail("Staff only.", 403);
  const [a, subs, reps, recent] = await Promise.all([
    client.rpc("admin_analytics"),
    client.from("submissions").select("id", { count: "exact", head: true }).eq("status", "pending"),
    client.from("reports").select("id", { count: "exact", head: true }).eq("status", "open"),
    client.from("moderation_actions").select("action, target_type, target_id, note, created_at").order("created_at", { ascending: false }).limit(15),
  ]);
  return json({
    role: who.role,
    analytics: a.data ?? null,
    pendingSubmissions: subs.count ?? 0,
    openReports: reps.count ?? 0,
    recent: recent.data ?? [],
    // AI is off, and nothing in the game calls a paid API.
    ai: { enabled: false, monthToDateUsd: 0 },
  });
}
