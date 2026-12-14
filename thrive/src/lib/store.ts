"use client";

import { useRef, useSyncExternalStore } from "react";
import { z } from "zod";
import { ACTIVITIES } from "@/content/activities";
import { localToday } from "./age";
import { suggest, swapFor } from "./engine";
import { entitlements } from "./plan";
import {
  ActivityEventSchema,
  ChildSchema,
  PENCILS,
  PlanSchema,
  PrefsSchema,
  newId,
  type ActivityEvent,
  type Child,
  type EventType,
  type Prefs,
} from "./model";

/*
  The device store. Thrive works fully with no account: the family lives here (localStorage). When cloud sync is
  switched on (src/lib/sync.ts), changes are mirrored to the family's private account and shared with a co-parent.
  One object, a subscribe list and useSyncExternalStore. No third-party state library.
*/

const KEY = "thrive:v1";
const MAX_EVENTS = 4000;

const MetricSchema = z.object({ name: z.string(), at: z.string(), props: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional() });
export type Metric = z.infer<typeof MetricSchema>;

const StateSchema = z.object({
  children: z.array(ChildSchema).default([]),
  events: z.array(ActivityEventSchema).default([]),
  prefs: PrefsSchema.default({ minutes: 15, missing: [], updatedAt: "" }),
  plans: z.array(PlanSchema).default([]),
  /** Activities swapped out today, per child, so a swap never brings one back the same day. */
  swappedOut: z.record(z.string(), z.array(z.string())).default({}),
  /** Beta measurement, on this device only unless the family turns on cloud sync. No child data. */
  metrics: z.array(MetricSchema).default([]),
  firstOpenAt: z.string().optional(),
  consentAt: z.string().optional(),
  survey: z.object({ wouldPay: z.enum(["yes", "maybe", "no"]).optional(), price: z.string().optional(), at: z.string().optional() }).default({}),
  lastSyncAt: z.string().optional(),
});
export type AppState = z.infer<typeof StateSchema>;

const EMPTY: AppState = StateSchema.parse({});
let state: AppState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();
type ChangeListener = (kind: "child" | "event" | "prefs", payload: unknown) => void;
const changeListeners = new Set<ChangeListener>();

function load(): AppState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? StateSchema.safeParse(JSON.parse(raw)) : null;
    return parsed?.success ? parsed.data : StateSchema.parse({});
  } catch {
    return StateSchema.parse({});
  }
}

function ensure() {
  if (!loaded && typeof window !== "undefined") {
    state = load();
    loaded = true;
  }
}

function persist() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked (private browsing): the app keeps working for this visit.
  }
}

export function getState(): AppState {
  ensure();
  return state;
}

export function setState(update: (s: AppState) => AppState) {
  ensure();
  state = update(state);
  persist();
  listeners.forEach((l) => l());
}

/** Sync hooks in here to mirror local changes upstream. */
export function onLocalChange(l: ChangeListener): () => void {
  changeListeners.add(l);
  return () => changeListeners.delete(l);
}
function emit(kind: "child" | "event" | "prefs", payload: unknown) {
  changeListeners.forEach((l) => l(kind, payload));
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      state = load();
      listeners.forEach((x) => x());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** Subscribes a component to the store. Undefined during server render and the first client render. */
export function useStore<T>(select: (s: AppState) => T): T | undefined {
  // Selectors like activeChildren build a new array each call; cache the result per state snapshot so React sees a
  // stable value until the store actually changes (otherwise it re-renders forever).
  const cache = useRef<{ s: AppState; select: (s: AppState) => T; v: T } | null>(null);
  return useSyncExternalStore(
    subscribe,
    () => {
      const s = getState();
      const c = cache.current;
      if (c && c.s === s && c.select === select) return c.v;
      const v = select(s);
      cache.current = { s, select, v: c && c.s === s && JSON.stringify(c.v) === JSON.stringify(v) ? c.v : v };
      return cache.current.v;
    },
    () => undefined,
  );
}

export const activeChildren = (s: AppState) => s.children.filter((c) => !c.deleted);

// ── Metrics (beta) ────────────────────────────────────────────────────────────────────────────────

export function track(name: string, props?: Metric["props"]) {
  setState((s) => ({ ...s, metrics: [...s.metrics, { name, at: new Date().toISOString(), props }].slice(-500) }));
}

export function markOpened() {
  ensure();
  if (!state.firstOpenAt) setState((s) => ({ ...s, firstOpenAt: new Date().toISOString() }));
  track("app_open");
}

// ── Children ──────────────────────────────────────────────────────────────────────────────────────

export function addChild(input: { name: string; dob: string; interests?: string[] }): Child {
  const now = new Date().toISOString();
  const used = new Set(activeChildren(getState()).map((c) => c.pencil));
  const pencil = PENCILS.find((p) => !used.has(p)) ?? PENCILS[getState().children.length % PENCILS.length];
  const child = ChildSchema.parse({ id: newId(), name: input.name.trim(), dob: input.dob, pencil, interests: input.interests ?? [], createdAt: now, updatedAt: now });
  setState((s) => ({ ...s, children: [...s.children, child] }));
  emit("child", child);
  track("child_added");
  return child;
}

export function updateChild(id: string, patch: Partial<Pick<Child, "name" | "dob" | "interests" | "pencil">>) {
  let updated: Child | undefined;
  setState((s) => ({
    ...s,
    children: s.children.map((c) => (c.id === id ? (updated = ChildSchema.parse({ ...c, ...patch, updatedAt: new Date().toISOString() })) : c)),
    // A changed birthday means different ideas today. Interests just shape future picks, so today's idea stays put.
    plans: patch.dob ? s.plans.filter((p) => !(p.childId === id && p.date === localToday())) : s.plans,
  }));
  if (updated) emit("child", updated);
}

export function removeChild(id: string) {
  let removed: Child | undefined;
  setState((s) => ({
    ...s,
    children: s.children.map((c) => (c.id === id ? (removed = { ...c, deleted: true, updatedAt: new Date().toISOString() }) : c)),
    events: s.events.filter((e) => e.childId !== id),
    plans: s.plans.filter((p) => p.childId !== id),
  }));
  if (removed) emit("child", removed);
}

// ── Preferences ───────────────────────────────────────────────────────────────────────────────────

export function setPrefs(patch: Partial<Omit<Prefs, "updatedAt">>) {
  const prefs = PrefsSchema.parse({ ...getState().prefs, ...patch, updatedAt: new Date().toISOString() });
  setState((s) => ({ ...s, prefs, plans: s.plans.filter((p) => p.date !== localToday()) }));
  emit("prefs", prefs);
}

// ── Plans and activity events ─────────────────────────────────────────────────────────────────────

function engineInput(child: Child, today: string) {
  const s = getState();
  const ent = entitlements(s);
  return {
    child: { id: child.id, dob: child.dob, interests: child.interests },
    today,
    events: s.events,
    prefs: s.prefs,
    library: ACTIVITIES,
    exclude: s.swappedOut[`${child.id}|${today}`] ?? [],
    max: ent.dailyActivities,
  };
}

/**
 * Today's choices for a child: the idea first, then backups. Made once per day and kept, so reopening the app
 * never reshuffles it. A plan saved by an older version with fewer choices is topped up, never reshuffled.
 */
export function ensurePlan(childId: string, today = localToday()): string[] {
  const s = getState();
  const existing = s.plans.find((p) => p.childId === childId && p.date === today);
  const child = s.children.find((c) => c.id === childId && !c.deleted);
  if (!child) return existing?.ids ?? [];
  const input = engineInput(child, today);
  if (existing && existing.ids.length >= (input.max ?? 1)) return existing.ids;
  const keep = existing?.ids ?? [];
  const more = suggest({ ...input, exclude: [...(input.exclude ?? []), ...keep], max: (input.max ?? 1) - keep.length }).map((p) => p.id);
  const ids = [...keep, ...more];
  if (existing && !more.length) return existing.ids;
  setState((st) => ({ ...st, plans: [...st.plans.filter((p) => p.date >= today && !(p.childId === childId && p.date === today)), { childId, date: today, ids }] }));
  return ids;
}

export function logEvent(childId: string, activityId: string, type: EventType, extra: Partial<Pick<ActivityEvent, "feedback">> = {}, date = localToday()): ActivityEvent {
  const e = ActivityEventSchema.parse({ id: newId(), childId, activityId, type, date, at: new Date().toISOString(), ...extra });
  setState((s) => ({ ...s, events: [...s.events, e].slice(-MAX_EVENTS) }));
  emit("event", e);
  const first = type === "done" && !getState().metrics.some((m) => m.name === "first_done");
  track(type === "done" ? "activity_done" : `activity_${type}`, { activity: activityId });
  if (first) {
    const opened = getState().firstOpenAt;
    track("first_done", { secondsFromFirstOpen: opened ? Math.round((Date.now() - Date.parse(opened)) / 1000) : -1 });
  }
  return e;
}

export function isDoneToday(s: AppState, childId: string, activityId: string, today = localToday()): boolean {
  return s.events.some((e) => !e.deleted && e.type === "done" && e.childId === childId && e.activityId === activityId && e.date === today);
}

export function markDone(childId: string, activityId: string) {
  if (isDoneToday(getState(), childId, activityId)) return;
  logEvent(childId, activityId, "done");
}

export function undoDone(childId: string, activityId: string, today = localToday()) {
  const removed: ActivityEvent[] = [];
  setState((s) => ({
    ...s,
    events: s.events.map((e) => {
      if (!e.deleted && e.type === "done" && e.childId === childId && e.activityId === activityId && e.date === today) {
        const d = { ...e, deleted: true };
        removed.push(d);
        return d;
      }
      return e;
    }),
  }));
  removed.forEach((e) => emit("event", e));
}

export function addFeedback(childId: string, activityId: string, feedback: NonNullable<ActivityEvent["feedback"]>, today = localToday()) {
  let changed: ActivityEvent | undefined;
  setState((s) => ({
    ...s,
    events: s.events.map((e) =>
      !e.deleted && e.type === "done" && e.childId === childId && e.activityId === activityId && e.date === today ? (changed = { ...e, feedback: { ...e.feedback, ...feedback } }) : e,
    ),
  }));
  if (changed) emit("event", changed);
  track("activity_feedback", { activity: activityId, practical: feedback.practical ?? "", enjoyed: feedback.enjoyed ?? "" });
}

/**
 * Replace one activity in today's plan. `why`: "swap" (just want something else), "unavailable" (can't do it:
 * missing materials or setting; hidden for 60 days) or "hidden" (not for our family; never again).
 */
export function replaceActivity(childId: string, activityId: string, why: "swap" | "unavailable" | "hidden", today = localToday()): string | undefined {
  logEvent(childId, activityId, why === "swap" ? "swapped" : why, {}, today);
  const key = `${childId}|${today}`;
  setState((s) => ({ ...s, swappedOut: { [key]: [...(s.swappedOut[key] ?? []), activityId] } }));
  const s = getState();
  const child = s.children.find((c) => c.id === childId);
  const plan = s.plans.find((p) => p.childId === childId && p.date === today);
  if (!child || !plan) return undefined;
  const next = swapFor(engineInput(child, today), plan.ids, activityId);
  setState((st) => ({
    ...st,
    plans: st.plans.map((p) =>
      p.childId === childId && p.date === today ? { ...p, ids: next ? p.ids.map((id) => (id === activityId ? next.id : id)) : p.ids.filter((id) => id !== activityId) } : p,
    ),
  }));
  return next?.id;
}

/** Un-hide everything ("not for us" list) for a child. */
export function resetHidden(childId: string) {
  setState((s) => ({ ...s, events: s.events.map((e) => (e.childId === childId && (e.type === "hidden" || e.type === "unavailable") ? { ...e, deleted: true } : e)) }));
}

// ── Consent, survey, export, erase ────────────────────────────────────────────────────────────────

export function giveConsent() {
  setState((s) => ({ ...s, consentAt: new Date().toISOString() }));
}

export function answerSurvey(wouldPay: "yes" | "maybe" | "no", price?: string) {
  setState((s) => ({ ...s, survey: { wouldPay, price, at: new Date().toISOString() } }));
  track("survey_answered", { wouldPay, price: price ?? "" });
}

export function exportData(): string {
  const s = getState();
  return JSON.stringify({ app: "thrive", version: 1, exportedAt: new Date().toISOString(), children: activeChildren(s), events: s.events.filter((e) => !e.deleted), prefs: s.prefs, beta: { firstOpenAt: s.firstOpenAt, survey: s.survey, metrics: s.metrics } }, null, 2);
}

export function eraseEverything() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {}
  state = StateSchema.parse({});
  listeners.forEach((l) => l());
}

/** Before joining a partner's family: drop this phone's own child profiles and history so the family's shared
 *  profiles replace them (otherwise the same child could appear twice). Settings, consent and metrics stay. */
export function clearChildrenForJoin() {
  setState((s) => ({ ...s, children: [], events: [], plans: [], swappedOut: {} }));
}

/** Merge rows from the cloud (last write wins by updatedAt / at). Used by sync. */
export function mergeRemote(remote: { children?: Child[]; events?: ActivityEvent[]; prefs?: Prefs }) {
  setState((s) => {
    const children = new Map(s.children.map((c) => [c.id, c]));
    for (const c of remote.children ?? []) {
      const mine = children.get(c.id);
      if (!mine || mine.updatedAt < c.updatedAt) children.set(c.id, c);
    }
    const events = new Map(s.events.map((e) => [e.id, e]));
    for (const e of remote.events ?? []) {
      const mine = events.get(e.id);
      if (!mine || (!mine.deleted && e.deleted) || JSON.stringify(mine.feedback) !== JSON.stringify(e.feedback)) events.set(e.id, { ...mine, ...e, deleted: Boolean(mine?.deleted || e.deleted) });
    }
    const prefs = remote.prefs && remote.prefs.updatedAt > s.prefs.updatedAt ? remote.prefs : s.prefs;
    return {
      ...s,
      children: [...children.values()],
      events: [...events.values()].sort((a, b) => a.at.localeCompare(b.at)).slice(-MAX_EVENTS),
      prefs,
      lastSyncAt: new Date().toISOString(),
    };
  });
}
