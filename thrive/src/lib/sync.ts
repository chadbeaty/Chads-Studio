"use client";

import { supabase } from "./supabase/client";
import { getState, mergeRemote, onLocalChange, setState } from "./store";
import { ChildSchema, ActivityEventSchema, PrefsSchema, type ActivityEvent, type Child, type Prefs } from "./model";

/*
  Cloud sync for signed-in families (optional). The device stays the source of truth for speed; every local change
  is pushed to the family's rows, and the family's rows are pulled on start and whenever the app comes back to the
  foreground, so a co-parent's activity shows up. Conflicts: last write wins per row (children, prefs) and events are
  append-only with soft deletes. Only these tables are touched; Row Level Security keeps each family private.
*/

let familyId: string | null = null;
let started = false;
let unsub: (() => void) | null = null;
const queue: { kind: "child" | "event" | "prefs"; payload: unknown }[] = [];
let flushing = false;

type ChildRow = { id: string; family_id: string; name: string; dob: string; pencil: string; interests: string[]; created_at: string; updated_at: string; deleted: boolean };
type EventRow = { id: string; family_id: string; child_id: string; activity_id: string; type: string; date: string; at: string; feedback: ActivityEvent["feedback"] | null; deleted: boolean };
type PrefsRow = { family_id: string; minutes: number; missing: string[]; updated_at: string };

const toChildRow = (c: Child, fid: string): ChildRow => ({ id: c.id, family_id: fid, name: c.name, dob: c.dob, pencil: c.pencil, interests: c.interests, created_at: c.createdAt, updated_at: c.updatedAt, deleted: c.deleted });
const fromChildRow = (r: ChildRow): Child => ChildSchema.parse({ id: r.id, name: r.name, dob: r.dob, pencil: r.pencil, interests: r.interests ?? [], createdAt: r.created_at, updatedAt: r.updated_at, deleted: r.deleted });
const toEventRow = (e: ActivityEvent, fid: string): EventRow => ({ id: e.id, family_id: fid, child_id: e.childId, activity_id: e.activityId, type: e.type, date: e.date, at: e.at, feedback: e.feedback ?? null, deleted: e.deleted });
const fromEventRow = (r: EventRow): ActivityEvent => ActivityEventSchema.parse({ id: r.id, childId: r.child_id, activityId: r.activity_id, type: r.type, date: r.date, at: r.at, feedback: r.feedback ?? undefined, deleted: r.deleted });

export function currentFamilyId(): string | null {
  return familyId;
}

/** Find (or create) the signed-in parent's family. */
async function ensureFamily(): Promise<string | null> {
  const sb = supabase();
  if (!sb) return null;
  const { data: session } = await sb.auth.getSession();
  if (!session.session) return null;
  const { data, error } = await sb.rpc("my_family");
  if (error) return null;
  if (data) return data as string;
  const { data: created, error: e2 } = await sb.rpc("create_family", { family_name: "Our family" });
  return e2 ? null : (created as string);
}

async function pull() {
  const sb = supabase();
  if (!sb || !familyId) return;
  const [kids, events, prefs] = await Promise.all([
    sb.from("children").select("*").eq("family_id", familyId),
    sb.from("activity_events").select("*").eq("family_id", familyId).order("at", { ascending: true }).limit(4000),
    sb.from("family_prefs").select("*").eq("family_id", familyId).maybeSingle(),
  ]);
  const p = prefs.data as PrefsRow | null;
  mergeRemote({
    children: ((kids.data ?? []) as ChildRow[]).map(fromChildRow),
    events: ((events.data ?? []) as EventRow[]).map(fromEventRow),
    prefs: p ? PrefsSchema.parse({ minutes: p.minutes, missing: p.missing, updatedAt: p.updated_at }) : undefined,
  });
}

async function pushAll() {
  const s = getState();
  for (const c of s.children) queue.push({ kind: "child", payload: c });
  for (const e of s.events) queue.push({ kind: "event", payload: e });
  if (s.prefs.updatedAt) queue.push({ kind: "prefs", payload: s.prefs });
  await flush();
}

async function flush() {
  const sb = supabase();
  if (!sb || !familyId || flushing) return;
  flushing = true;
  try {
    while (queue.length) {
      const batch = queue.splice(0, 200);
      const kids = batch.filter((b) => b.kind === "child").map((b) => toChildRow(b.payload as Child, familyId!));
      const evs = batch.filter((b) => b.kind === "event").map((b) => toEventRow(b.payload as ActivityEvent, familyId!));
      const pr = batch.filter((b) => b.kind === "prefs").map((b) => b.payload as Prefs).at(-1);
      if (kids.length) await sb.from("children").upsert(kids);
      if (evs.length) await sb.from("activity_events").upsert(evs);
      if (pr) await sb.from("family_prefs").upsert({ family_id: familyId, minutes: pr.minutes, missing: pr.missing, updated_at: pr.updatedAt || new Date().toISOString() });
    }
    setState((st) => ({ ...st, lastSyncAt: new Date().toISOString() }));
  } catch {
    // Offline: changes stay on the device and are pushed in full on the next start.
  } finally {
    flushing = false;
  }
}

/** Start syncing if cloud is configured and someone is signed in. Safe to call more than once. */
export async function startSync(): Promise<boolean> {
  const sb = supabase();
  if (!sb) return false;
  familyId = await ensureFamily();
  if (!familyId) return false;
  if (!started) {
    started = true;
    unsub = onLocalChange((kind, payload) => {
      queue.push({ kind, payload });
      void flush();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") void pull();
    });
  }
  await pushAll();
  await pull();
  return true;
}

export function stopSync() {
  unsub?.();
  unsub = null;
  started = false;
  familyId = null;
}
