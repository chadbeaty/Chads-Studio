"use client";

import { useSyncExternalStore } from "react";
import { emptyWorkspace, DEFAULT_SETTINGS, type Workspace } from "./types";

/*
  The workspace lives in this browser (localStorage). No account, no server, no cost.
  Backup: Settings → Download backup / Load backup moves it between devices.
*/

const KEY = "sampleroom.workspace.v1";
let current: Workspace | null = null;
const listeners = new Set<() => void>();
const SERVER_SNAPSHOT = emptyWorkspace();

export function normalize(raw: unknown): Workspace {
  const base = emptyWorkspace();
  if (!raw || typeof raw !== "object") return base;
  const w = raw as Partial<Workspace>;
  if (w.version !== 1) throw new Error("This backup isn't a Sample Room workspace.");
  return {
    ...base,
    ...w,
    settings: { ...DEFAULT_SETTINGS, ...(w.settings ?? {}) },
    baselines: w.baselines ?? [],
    niches: w.niches ?? [],
    brands: w.brands ?? [],
    suppliers: w.suppliers ?? [],
    quotes: w.quotes ?? [],
    concepts: w.concepts ?? [],
    orders: w.orders ?? [],
    sessions: w.sessions ?? [],
    sample: Boolean(w.sample),
  };
}

function load(): Workspace {
  if (current) return current;
  try {
    const text = localStorage.getItem(KEY);
    current = text ? normalize(JSON.parse(text)) : emptyWorkspace();
  } catch {
    current = emptyWorkspace();
  }
  return current;
}

export function getWorkspace(): Workspace {
  return typeof window === "undefined" ? SERVER_SNAPSHOT : load();
}

export function setWorkspace(next: Workspace) {
  current = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage full or blocked: keep working in memory
  }
  listeners.forEach((l) => l());
}

export function update(fn: (w: Workspace) => Workspace) {
  setWorkspace(fn(getWorkspace()));
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      current = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useWorkspace(): Workspace {
  return useSyncExternalStore(subscribe, getWorkspace, () => SERVER_SNAPSHOT);
}

/** True once the browser copy has been read (avoids flashing "empty" on first paint). */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const todayIso = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export const nowIso = () => new Date().toISOString();
