import "server-only";
import { db } from "./db";

export interface Caller {
  id: string;
  handle: string | null;
  role: "player" | "moderator" | "admin";
  suspended: boolean;
}

/** Who is calling, from the Bearer token the app sends. Null for guests or a bad token. */
export async function caller(req: Request): Promise<Caller | null> {
  const client = db();
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!client || !token || token.length > 4000) return null;
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) return null;
  const { data: p } = await client.from("profiles").select("handle, role, suspended").eq("id", data.user.id).maybeSingle();
  return { id: data.user.id, handle: p?.handle ?? null, role: (p?.role as Caller["role"]) ?? "player", suspended: Boolean(p?.suspended) };
}

export const isStaff = (c: Caller | null): c is Caller => Boolean(c && !c.suspended && (c.role === "admin" || c.role === "moderator"));
export const isAdmin = (c: Caller | null): c is Caller => Boolean(c && !c.suspended && c.role === "admin");

/** Writes the moderation audit trail. */
export async function audit(actor: string, action: string, targetType: string, targetId: string, note?: string) {
  await db()?.from("moderation_actions").insert({ actor, action, target_type: targetType, target_id: targetId, note: note?.slice(0, 500) ?? null });
}
