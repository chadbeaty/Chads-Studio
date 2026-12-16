import { z } from "zod";
import { SCENARIOS } from "@/content/scenarios";
import type { Scenario } from "@/engine/types";
import { validateScenario } from "@/engine/validate";
import { audit, caller, isAdmin } from "@/lib/server/auth";
import { library } from "@/lib/server/content";
import { db } from "@/lib/server/db";
import { body, fail, json, offline } from "@/lib/server/http";

/** Every scenario: built-ins (with any override) and database ones, with status. Admins only. */
export async function GET(req: Request) {
  const client = db();
  if (!client) return offline();
  if (!isAdmin(await caller(req))) return fail("Admins only.", 403);
  const { data: rows } = await client.from("scenarios").select("id, data, status, source, updated_at");
  const byId = new Map((rows ?? []).map((r) => [r.id, r]));
  const list = [
    ...SCENARIOS.map((s) => {
      const r = byId.get(s.id);
      return { id: s.id, title: (r?.data as Scenario | undefined)?.title ?? s.title, mode: s.mode, builtIn: true, status: r?.status ?? "published", overridden: Boolean(r && r.status !== "hidden"), data: (r?.data as Scenario | undefined) ?? s };
    }),
    ...(rows ?? []).filter((r) => !SCENARIOS.some((s) => s.id === r.id)).map((r) => ({ id: r.id, title: (r.data as Scenario).title, mode: (r.data as Scenario).mode, builtIn: false, status: r.status, overridden: false, source: r.source, data: r.data as Scenario })),
  ];
  return json({ scenarios: list });
}

const Body = z.union([
  z.object({ action: z.literal("save"), id: z.string().regex(/^[a-z0-9-]{3,64}$/), data: z.record(z.string(), z.unknown()), status: z.enum(["draft", "published"]) }),
  z.object({ action: z.enum(["hide", "publish", "revert"]), id: z.string().regex(/^[a-z0-9-]{3,64}$/) }),
]);

/** Save (validated by the same rules as the built-ins), publish, hide, or revert a built-in to the shipped version. */
export async function POST(req: Request) {
  const client = db();
  if (!client) return offline();
  const who = await caller(req);
  if (!isAdmin(who)) return fail("Admins only.", 403);
  const parsed = Body.safeParse(await body(req, 400_000));
  if (!parsed.success) return fail("Bad request.");
  const p = parsed.data;
  const now = new Date().toISOString();
  if (p.action === "save") {
    const lib = await library(true);
    const sc = { ...(p.data as unknown as Scenario), id: p.id };
    const problems = validateScenario(sc, lib.characters);
    if (problems.length) return json({ error: "The scenario doesn't pass validation.", problems }, 422);
    const { error } = await client.from("scenarios").upsert({ id: p.id, data: sc, status: p.status, source: "admin", updated_by: who.id, updated_at: now });
    if (error) return fail("Couldn't save.", 500);
  } else if (p.action === "revert") {
    await client.from("scenarios").delete().eq("id", p.id);
  } else {
    const builtIn = SCENARIOS.find((s) => s.id === p.id);
    const { data: row } = await client.from("scenarios").select("id, data").eq("id", p.id).maybeSingle();
    if (!row && !builtIn) return fail("Not found.", 404);
    if (row) await client.from("scenarios").update({ status: p.action === "hide" ? "hidden" : "published", updated_by: who.id, updated_at: now }).eq("id", p.id);
    else if (p.action === "hide") await client.from("scenarios").insert({ id: p.id, data: builtIn, status: "hidden", source: "admin", updated_by: who.id, updated_at: now });
  }
  await audit(who.id, `scenario.${p.action}`, "scenario", p.id);
  await library(true);
  return json({ ok: true });
}
