"use client";
// The device save. Everything a guest does lives here; signed-in players also sync runs to the server.
import { useSyncExternalStore } from "react";
import type { CaseState } from "@/engine/case";
import type { SimState } from "@/engine/sim";
import type { RunRecord } from "./types";

export interface InProgress {
  scenario: string;
  daily?: string;
  sim?: SimState;
  case?: CaseState;
  at: string;
}

export interface Save {
  v: 1;
  anonId: string;
  runs: RunRecord[];
  current: InProgress | null;
  intro: boolean; // has seen the 10-second intro
  verdicts: Record<string, string>; // runId -> verdict given
  predictions: number; // prediction points
  handle?: string;
}

const KEY = "otr:v1";
const blank = (): Save => ({ v: 1, anonId: crypto.randomUUID(), runs: [], current: null, intro: false, verdicts: {}, predictions: 0 });

let cache: Save | null = null;
const listeners = new Set<() => void>();

function read(): Save {
  if (cache) return cache;
  if (typeof window === "undefined") return (cache = blank());
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? { ...blank(), ...JSON.parse(raw) } : blank();
  } catch {
    cache = blank();
  }
  return cache!;
}

export function save(update: (s: Save) => Save | void) {
  const cur = structuredClone(read());
  const next = update(cur) ?? cur;
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: keep playing in memory */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

const SERVER: Save = { v: 1, anonId: "", runs: [], current: null, intro: true, verdicts: {}, predictions: 0 };

/** The save, live. Returns an empty save during server rendering. */
export function useSave(): Save {
  return useSyncExternalStore(subscribe, read, () => SERVER);
}

export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function resetSave() {
  save(() => blank());
}

/** The current save, outside React. */
export const getSave = (): Save => read();
