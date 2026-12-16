import { z } from "zod";
import { EVENTS } from "@/lib/events";
import { db } from "@/lib/server/db";
import { allowed, body, ip, json } from "@/lib/server/http";

const Body = z.object({
  name: z.enum(EVENTS),
  anon: z.string().min(8).max(64),
  props: z.record(z.string().max(24), z.union([z.string().max(64), z.number(), z.boolean()])).refine((o) => Object.keys(o).length <= 8),
});

/** Anonymous journey events. Silently accepts and drops anything when the database isn't connected. */
export async function POST(req: Request) {
  const client = db();
  if (!client) return json({ ok: true });
  const parsed = Body.safeParse(await body(req, 2_000));
  if (!parsed.success) return json({ ok: false }, 400);
  if (!(await allowed(`ev:${ip(req)}`, 300, 3600))) return json({ ok: false }, 429);
  await client.from("events").insert({ name: parsed.data.name, anon: parsed.data.anon, props: parsed.data.props });
  return json({ ok: true });
}
