import { z } from "zod";
import { SCENARIOS } from "@/content/scenarios";
import { audit, caller, isAdmin } from "@/lib/server/auth";
import { library } from "@/lib/server/content";
import { db } from "@/lib/server/db";
import { body, fail, json, offline } from "@/lib/server/http";

const Body = z.union([
  z.object({ day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), scenario: z.string().min(3).max(64), character: z.string().max(40).nullable().optional(), headline: z.string().max(120).nullable().optional() }),
  z.object({ day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), clear: z.literal(true) }),
]);

/** Pick a day's crisis by hand, or clear it back to the automatic rotation. */
export async function POST(req: Request) {
  const client = db();
  if (!client) return offline();
  const who = await caller(req);
  if (!isAdmin(who)) return fail("Admins only.", 403);
  const parsed = Body.safeParse(await body(req, 2_000));
  if (!parsed.success) return fail("Bad request.");
  const p = parsed.data;
  if ("clear" in p) await client.from("daily_crises").delete().eq("day", p.day);
  else {
    // The daily rotation draws from the built-in library, so everyone's game is identical.
    const s = SCENARIOS.find((x) => x.id === p.scenario);
    if (!s) return fail("Pick one of the built-in scenarios.");
    if (p.character && (s.mode === "conspiracy" || !s.cast.includes(p.character))) return fail("That character isn't in this scenario's cast.");
    const { data: played } = await client.from("runs").select("id").eq("day", p.day).limit(1);
    if (played?.length) return fail("People have already played that day. Changing it would break the comparison.", 409);
    await client.from("daily_crises").upsert({ day: p.day, scenario: p.scenario, character: p.character ?? null, headline: p.headline ?? null, updated_by: who.id, updated_at: new Date().toISOString() });
  }
  await audit(who.id, "daily.set", "daily", p.day);
  await library(true);
  return json({ ok: true });
}

export async function GET(req: Request) {
  const client = db();
  if (!client) return offline();
  if (!isAdmin(await caller(req))) return fail("Admins only.", 403);
  const lib = await library(true);
  const today = new Date();
  const days = Array.from({ length: 14 }, (_, i) => new Date(today.getTime() + i * 86_400_000).toISOString().slice(0, 10));
  return json({ days: days.map((d) => ({ ...lib.daily(d), override: Boolean(lib.overrides[d]) })) });
}
