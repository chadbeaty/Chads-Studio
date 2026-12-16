import { z } from "zod";
import { caller } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { allowed, body, fail, ip, json, offline, tooMany } from "@/lib/server/http";

const Body = z.object({ run: z.string().uuid(), verdict: z.enum(["genius", "lucky", "reckless", "villain"]), anon: z.string().min(8).max(64).optional() });

/** The People's Verdict: one vote per player (or device) per game; voting again changes it. */
export async function POST(req: Request) {
  const client = db();
  if (!client) return offline();
  const parsed = Body.safeParse(await body(req, 1_000));
  if (!parsed.success) return fail("Bad vote.");
  if (!(await allowed(`vote:${ip(req)}`, 120, 3600))) return tooMany();
  const who = await caller(req);
  if (who?.suspended) return fail("This account is suspended.", 403);
  const voter = who?.id ?? parsed.data.anon;
  if (!voter) return fail("Missing voter.");
  const { error } = await client.from("votes").upsert({ run_id: parsed.data.run, voter, verdict: parsed.data.verdict }, { onConflict: "run_id,voter" });
  if (error) return fail(error.code === "23503" ? "That game isn't on the record." : "Couldn't save the vote.", error.code === "23503" ? 404 : 500);
  return json({ ok: true });
}
