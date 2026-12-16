import { db } from "@/lib/server/db";
import { fail, json, offline } from "@/lib/server/http";

export async function GET(req: Request) {
  const client = db();
  if (!client) return offline();
  const day = new URL(req.url).searchParams.get("day") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return fail("Bad day.");
  const { data, error } = await client.rpc("daily_board", { p_day: day });
  if (error) return fail("Couldn't load the board.", 500);
  return json(data, 200, { "cache-control": "public, s-maxage=30" });
}
