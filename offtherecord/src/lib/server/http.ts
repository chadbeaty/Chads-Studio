import "server-only";
import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { db } from "./db";

export const json = (data: unknown, status = 200, headers: Record<string, string> = {}) => NextResponse.json(data, { status, headers });
export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
export const offline = () => fail("Online features aren't switched on yet.", 503);

/** Reads a JSON body with a size cap. */
export async function body<T = unknown>(req: Request, max = 20_000): Promise<T | null> {
  const text = await req.text().catch(() => "");
  if (!text || text.length > max) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

/** The caller's network address, for rate limits only (never stored). */
export function ip(req: Request) {
  return (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

/** Fixed-window rate limit in the database. Fails open if the check itself errors, so a hiccup never blocks play. */
export async function allowed(key: string, limit: number, windowSeconds: number, client: SupabaseClient | null = db()) {
  if (!client) return true;
  const { data, error } = await client.rpc("rate_check", { p_key: key, p_limit: limit, p_window_seconds: windowSeconds });
  if (error) return true;
  return data === true;
}

export const tooMany = () => fail("Slow down a little and try again shortly.", 429);
