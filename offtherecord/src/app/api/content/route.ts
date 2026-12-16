import { library, utcToday } from "@/lib/server/content";
import { db } from "@/lib/server/db";
import { json, offline } from "@/lib/server/http";

/** Published content for the game: admin overrides, new scenarios, hidden built-ins and today's daily override. */
export async function GET() {
  if (!db()) return offline();
  const lib = await library();
  const day = utcToday();
  return json(
    { scenarios: lib.extra.scenarios, characters: lib.extra.characters, hidden: lib.hidden, daily: lib.overrides[day] ?? null },
    200,
    { "cache-control": "public, s-maxage=60, stale-while-revalidate=300" },
  );
}
