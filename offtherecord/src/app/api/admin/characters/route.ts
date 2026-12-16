import { z } from "zod";
import { CHARACTERS } from "@/content/characters";
import { audit, caller, isAdmin } from "@/lib/server/auth";
import { library } from "@/lib/server/content";
import { db } from "@/lib/server/db";
import { body, fail, json, offline } from "@/lib/server/http";
import { moderate } from "@/lib/moderation";

const trait = z.number().int().min(0).max(100);
const CharacterSchema = z.object({
  name: z.string().min(2).max(40),
  short: z.string().min(2).max(16),
  title: z.string().min(2).max(40),
  bio: z.string().min(10).max(400),
  voice: z.string().max(300),
  traits: z.object({ influence: trait, negotiation: trait, risk: trait, perception: trait, leverage: trait, strategy: trait, chaos: trait }).strict(),
  strengths: z.array(z.string().max(60)).max(5),
  weaknesses: z.array(z.string().max(60)).max(5),
  ability: z.object({ kind: z.enum(["amplify", "foresight", "deniable", "wildcard", "spin", "shield", "hedge", "summit", "surge", "gamble"]), name: z.string().max(40), text: z.string().max(200) }),
  rivals: z.array(z.string().max(40)).max(10),
  allies: z.array(z.string().max(40)).max(10),
  look: z.object({ hair: z.string(), outfit: z.string(), tone: z.string().regex(/^#[0-9a-fA-F]{6}$/) }).passthrough(),
  real: z.boolean(),
});

export async function GET(req: Request) {
  const client = db();
  if (!client) return offline();
  if (!isAdmin(await caller(req))) return fail("Admins only.", 403);
  const lib = await library(true);
  return json({ characters: Object.values(lib.characters), builtIn: CHARACTERS.map((c) => c.id) });
}

/** Edit a character's bio, numbers or ability. Trait keys must match the built-in set so the engine keeps working. */
export async function POST(req: Request) {
  const client = db();
  if (!client) return offline();
  const who = await caller(req);
  if (!isAdmin(who)) return fail("Admins only.", 403);
  const raw = await body<{ id?: string; data?: unknown; revert?: boolean }>(req, 20_000);
  const id = raw?.id ?? "";
  if (!/^[a-z0-9-]{2,40}$/.test(id)) return fail("Bad id.");
  if (raw?.revert) await client.from("characters").delete().eq("id", id);
  else {
    const parsed = CharacterSchema.safeParse(raw?.data);
    if (!parsed.success) return json({ error: "That character isn't valid.", problems: parsed.error.issues.slice(0, 6).map((i) => `${i.path.join(".")}: ${i.message}`) }, 422);
    const base = CHARACTERS.find((c) => c.id === id);
    const words = moderate([parsed.data.bio, parsed.data.voice, ...parsed.data.strengths, ...parsed.data.weaknesses].join("\n"));
    if (words.length) return json({ error: "Content rules", problems: words }, 422);
    await client.from("characters").upsert({ id, data: { ...base, ...parsed.data, id }, status: "published", updated_by: who.id, updated_at: new Date().toISOString() });
  }
  await audit(who.id, raw?.revert ? "character.revert" : "character.save", "character", id);
  await library(true);
  return json({ ok: true });
}
