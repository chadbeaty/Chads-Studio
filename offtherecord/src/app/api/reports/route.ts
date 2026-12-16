import { z } from "zod";
import { caller } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { allowed, body, fail, ip, json, offline, tooMany } from "@/lib/server/http";
import { moderate } from "@/lib/moderation";

const Body = z.object({
  targetType: z.enum(["scenario", "run", "profile"]),
  targetId: z.string().min(1).max(80),
  reason: z.string().trim().min(3).max(500),
  anon: z.string().min(8).max(64).optional(),
});

/** Anyone can report a player scenario, a game or a name. Moderators see it in the newsroom. */
export async function POST(req: Request) {
  const client = db();
  if (!client) return offline();
  const parsed = Body.safeParse(await body(req, 2_000));
  if (!parsed.success) return fail("Tell us what's wrong in a few words.");
  if (!(await allowed(`report:${ip(req)}`, 20, 86400))) return tooMany();
  const who = await caller(req);
  const reporter = who?.id ?? parsed.data.anon;
  if (!reporter) return fail("Missing reporter.");
  const reason = moderate(parsed.data.reason).includes("Links aren't allowed in scenarios.") ? parsed.data.reason.replace(/https?:\/\/\S+/g, "[link]") : parsed.data.reason;
  const { error } = await client.from("reports").insert({ reporter, target_type: parsed.data.targetType, target_id: parsed.data.targetId, reason });
  if (error && error.code !== "23505") return fail("Couldn't send the report.", 500);
  return json({ ok: true });
}
