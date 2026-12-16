import { z } from "zod";
import { caller } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { allowed, body, fail, json, offline, tooMany } from "@/lib/server/http";
import { cleanHandle } from "@/lib/moderation";

/** Sets the signed-in player's leaderboard name. */
export async function POST(req: Request) {
  const client = db();
  if (!client) return offline();
  const who = await caller(req);
  if (!who) return fail("Sign in first.", 401);
  if (who.suspended) return fail("This account is suspended.", 403);
  if (!(await allowed(`handle:${who.id}`, 10, 86400))) return tooMany();
  const parsed = z.object({ handle: z.string().max(60) }).safeParse(await body(req, 500));
  if (!parsed.success) return fail("Bad name.");
  const h = cleanHandle(parsed.data.handle);
  if (!h.ok) return fail(h.why);
  const { error } = await client.from("profiles").update({ handle: h.handle }).eq("id", who.id);
  if (error) return fail(error.code === "23505" ? "That name is taken." : "Couldn't save that name.", error.code === "23505" ? 409 : 500);
  return json({ handle: h.handle });
}
