import { caller } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { fail, json, offline } from "@/lib/server/http";

/** Results-screen comparison: players who finished this scenario (or today's crisis), same-ending share, verdicts. */
export async function GET(req: Request) {
  const client = db();
  if (!client) return offline();
  const q = new URL(req.url).searchParams;
  const scenario = q.get("scenario") ?? "";
  const run = q.get("run") ?? "";
  const day = q.get("day");
  const anon = q.get("anon") ?? "";
  if (!/^[a-z0-9-]{3,64}$/.test(scenario) || !/^[0-9a-f-]{36}$/.test(run) || (day && !/^\d{4}-\d{2}-\d{2}$/.test(day))) return fail("Bad request.");
  const who = await caller(req);
  const { data, error } = await client.rpc("community_run", { p_scenario: scenario, p_run: run, p_day: day, p_voter: who?.id ?? anon });
  if (error) return fail("Couldn't load community numbers.", 500);
  return json(data);
}
