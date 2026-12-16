import { db } from "@/lib/server/db";
import { fail, json, offline } from "@/lib/server/http";

export async function GET() {
  const client = db();
  if (!client) return offline();
  const { data, error } = await client.rpc("rankings");
  if (error) return fail("Couldn't load rankings.", 500);
  return json(data, 200, { "cache-control": "public, s-maxage=60" });
}
