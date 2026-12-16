import { caller } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { fail, json, offline } from "@/lib/server/http";

/** Prediction points: right guesses about what most players picked in finished Daily Crises. */
export async function GET(req: Request) {
  const client = db();
  if (!client) return offline();
  const anon = new URL(req.url).searchParams.get("anon") ?? "";
  if (anon.length < 8 || anon.length > 64) return fail("Bad device id.");
  const who = await caller(req);
  const { data, error } = await client.rpc("prediction_points", { p_user: who?.id ?? null, p_anon: anon });
  if (error) return fail("Couldn't count predictions.", 500);
  return json({ points: data ?? 0 });
}
