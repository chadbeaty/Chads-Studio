"use client";
// The scenario library the game plays from: built-ins, overridden by published scenarios from the database
// when one is connected (so the admin can add and edit scenarios without code changes).
import { useEffect, useState } from "react";
import { CHARACTER_MAP } from "@/content/characters";
import { SCENARIOS } from "@/content/scenarios";
import type { Character, Scenario } from "@/engine/types";
import { validateScenario } from "@/engine/validate";
import { dailyFor, today, type Daily } from "./daily";
import { cloudEnabled } from "./supabase/client";

export interface Library {
  scenarios: Scenario[];
  characters: Record<string, Character>;
  daily: Daily;
  live: boolean; // content came from the server
}

let cached: Library | null = null;
const listeners = new Set<(l: Library) => void>();

function base(): Library {
  return { scenarios: SCENARIOS, characters: CHARACTER_MAP, daily: dailyFor(today()), live: false };
}

async function load() {
  try {
    const res = await fetch("/api/content", { cache: "no-store" });
    if (!res.ok) return;
    const j = (await res.json()) as { scenarios: Scenario[]; characters: Character[]; daily: { scenario: string; character?: string; headline?: string } | null; hidden: string[] };
    const characters = { ...CHARACTER_MAP, ...Object.fromEntries(j.characters.map((c) => [c.id, c])) };
    const byId = new Map(SCENARIOS.filter((s) => !j.hidden.includes(s.id)).map((s) => [s.id, s]));
    for (const s of j.scenarios) if (validateScenario(s, characters).length === 0) byId.set(s.id, s);
    const scenarios = [...byId.values()];
    const daily = dailyFor(today(), j.daily);
    cached = { scenarios, characters, daily, live: true };
    listeners.forEach((l) => l(cached!));
  } catch {
    /* offline: built-ins */
  }
}

let started = false;
export function useLibrary(): Library {
  const [lib, setLib] = useState<Library>(() => cached ?? base());
  useEffect(() => {
    listeners.add(setLib);
    if (cloudEnabled && !started) {
      started = true;
      void load();
    }
    return () => {
      listeners.delete(setLib);
    };
  }, []);
  return lib;
}
