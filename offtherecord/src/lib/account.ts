"use client";
// Optional accounts. Guests play everything; an account keeps runs safe across phones and puts a name on
// the leaderboards. Off entirely until a Supabase project is connected.
import { useEffect, useState } from "react";
import { getSave, save } from "./store";
import { accessToken, cloudEnabled, supabase } from "./supabase/client";

export interface Me {
  id: string;
  email: string | null;
  handle: string | null;
  role: "player" | "moderator" | "admin";
}

let me: Me | null = null;
let loaded = false;
const subs = new Set<(m: Me | null) => void>();
const emit = () => subs.forEach((f) => f(me));

async function refresh() {
  const sb = supabase();
  if (!sb) return;
  const { data } = await sb.auth.getUser();
  if (!data.user) {
    me = null;
  } else {
    const { data: p } = await sb.from("profiles").select("handle, role").eq("id", data.user.id).maybeSingle();
    me = { id: data.user.id, email: data.user.email ?? null, handle: p?.handle ?? null, role: (p?.role as Me["role"]) ?? "player" };
  }
  loaded = true;
  emit();
}

let watching = false;
function watch() {
  if (watching) return;
  watching = true;
  const sb = supabase();
  if (!sb) return;
  sb.auth.onAuthStateChange(() => {
    void refresh();
  });
  void refresh();
}

/** The signed-in player, or null. `ready` is false until the first check finishes. */
export function useMe(): { me: Me | null; ready: boolean } {
  const [state, setState] = useState<{ me: Me | null; ready: boolean }>({ me, ready: !cloudEnabled || loaded });
  useEffect(() => {
    const f = (m: Me | null) => setState({ me: m, ready: true });
    subs.add(f);
    if (cloudEnabled) watch();
    return () => {
      subs.delete(f);
    };
  }, []);
  return state;
}

export async function signIn(email: string, password: string, mode: "in" | "up"): Promise<string | null> {
  const sb = supabase();
  if (!sb) return "Accounts aren't switched on yet.";
  const { error } = mode === "in" ? await sb.auth.signInWithPassword({ email, password }) : await sb.auth.signUp({ email, password });
  if (error) return error.message;
  await uploadRuns();
  return null;
}

export async function signOut() {
  await supabase()?.auth.signOut();
  me = null;
  emit();
}

/** Sends this phone's finished runs to the account. The server replays each one and only keeps what checks out. */
export async function uploadRuns() {
  const token = await accessToken();
  if (!token) return;
  const runs = getSave().runs.filter((r) => !r.verified);
  for (const run of runs.slice(-50)) {
    try {
      const r = await fetch("/api/runs", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify({ run, anon: getSave().anonId }) });
      if (r.ok && ((await r.json()) as { verified: boolean }).verified)
        save((s) => {
          const x = s.runs.find((y) => y.id === run.id);
          if (x) x.verified = true;
        });
    } catch {
      /* try again next time */
    }
  }
}

export async function setHandle(handle: string): Promise<string | null> {
  const token = await accessToken();
  if (!token) return "Sign in first.";
  const r = await fetch("/api/profile", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify({ handle }) });
  if (!r.ok) return ((await r.json().catch(() => ({}))) as { error?: string }).error ?? "Couldn't save that name.";
  await refresh();
  return null;
}

/** Calls one of our API routes as the signed-in player. */
export async function api<T>(path: string, init: RequestInit = {}): Promise<{ ok: true; data: T } | { ok: false; error: string; status: number }> {
  const token = await accessToken();
  try {
    const r = await fetch(path, { ...init, headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}), ...(init.headers ?? {}) } });
    const j = (await r.json().catch(() => ({}))) as T & { error?: string };
    if (!r.ok) return { ok: false, error: j.error ?? "Something went wrong", status: r.status };
    return { ok: true, data: j };
  } catch {
    return { ok: false, error: "No connection", status: 0 };
  }
}

/** Refreshes this player's prediction points from the server into the device save. */
export async function syncPredictions() {
  if (!cloudEnabled) return;
  const r = await api<{ points: number }>(`/api/predictions?anon=${getSave().anonId}`);
  if (r.ok)
    save((s) => {
      s.predictions = r.data.points;
    });
}
