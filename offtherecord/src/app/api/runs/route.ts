import { z } from "zod";
import { caller } from "@/lib/server/auth";
import { library, utcToday } from "@/lib/server/content";
import { db } from "@/lib/server/db";
import { allowed, body, fail, ip, json, offline, tooMany } from "@/lib/server/http";
import { RunSchema, verifyRun } from "@/lib/verify";

const Body = z.object({ run: RunSchema, anon: z.string().min(8).max(64) });

/** Records a finished game after replaying it on the server. Never trusts the score the phone sends. */
export async function POST(req: Request) {
  const client = db();
  if (!client) return offline();
  const parsed = Body.safeParse(await body(req, 30_000));
  if (!parsed.success) return fail("That game record isn't valid.");
  const { run, anon } = parsed.data;
  if (!(await allowed(`runs:${ip(req)}`, 60, 3600))) return tooMany();
  const who = await caller(req);
  if (who?.suspended) return fail("This account is suspended.", 403);

  const lib = await library();
  const v = verifyRun(run, lib.scenarios, lib.characters, lib.daily, utcToday());
  if (!v.ok) return json({ verified: false, reason: v.reason });

  const tags = [...v.tags];
  // Unpopular Opinion: a Daily Crisis pick that fewer than 10% of at least 20 earlier players made.
  if (run.day && run.picks?.length) {
    const { data: earlier } = await client.from("runs").select("picks").eq("day", run.day).limit(5000);
    if (earlier && earlier.length >= 20) {
      const rare = run.picks.some((p, i) => earlier.filter((r) => (r.picks as { choice: string }[] | null)?.[i]?.choice === p.choice).length / earlier.length < 0.1);
      if (rare) tags.push("unpopular");
    }
  }

  const { error } = await client.from("runs").upsert(
    {
      id: run.id,
      user_id: who?.id ?? null,
      anon,
      scenario: run.scenario,
      mode: run.mode,
      character: run.character ?? null,
      seed: run.seed,
      picks: run.picks ?? null,
      actions: run.actions ?? null,
      accusation: run.accusation ?? null,
      ending: v.ending,
      tone: v.tone,
      splash: v.splash,
      score: v.score,
      day: run.day ?? null,
      tags,
      predictions: run.day ? (run.predictions ?? null) : null,
    },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (error) {
    if (error.code === "23505") return json({ verified: false, reason: "You've already filed today's crisis." });
    return fail("Couldn't save that game.", 500);
  }
  return json({ verified: true, tags });
}
