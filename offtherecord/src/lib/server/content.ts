import "server-only";
import { CHARACTER_MAP } from "@/content/characters";
import { SCENARIOS } from "@/content/scenarios";
import type { Character, Scenario } from "@/engine/types";
import { validateScenario } from "@/engine/validate";
import { dailyFor, type Daily } from "../daily";
import { db } from "./db";

export interface ServerLibrary {
  scenarios: Scenario[];
  characters: Record<string, Character>;
  hidden: string[];
  /** Published database scenarios and characters, for the client. */
  extra: { scenarios: Scenario[]; characters: Character[] };
  overrides: Record<string, { scenario: string; character: string | null; headline: string | null }>;
  daily: (day: string) => Daily;
}

let cache: { at: number; lib: ServerLibrary } | null = null;

/** Built-in content merged with what the admin has published. Cached for a minute per server instance. */
export async function library(fresh = false): Promise<ServerLibrary> {
  if (!fresh && cache && Date.now() - cache.at < 60_000) return cache.lib;
  const client = db();
  const characters: Record<string, Character> = { ...CHARACTER_MAP };
  const extraChars: Character[] = [];
  const extraScen: Scenario[] = [];
  const hidden: string[] = [];
  const overrides: ServerLibrary["overrides"] = {};
  const byId = new Map(SCENARIOS.map((s) => [s.id, s as Scenario]));

  if (client) {
    const [c, s, d] = await Promise.all([
      client.from("characters").select("id, data").eq("status", "published"),
      client.from("scenarios").select("id, data, status").in("status", ["published", "hidden"]),
      client.from("daily_crises").select("day, scenario, character, headline").gte("day", new Date(Date.now() - 3 * 86_400_000).toISOString().slice(0, 10)),
    ]);
    for (const row of c.data ?? []) {
      const ch = { ...(row.data as Character), id: row.id };
      characters[row.id] = ch;
      extraChars.push(ch);
    }
    for (const row of s.data ?? []) {
      if (row.status === "hidden") {
        hidden.push(row.id);
        byId.delete(row.id);
        continue;
      }
      const sc = { ...(row.data as Scenario), id: row.id };
      if (validateScenario(sc, characters).length === 0) {
        byId.set(row.id, sc);
        extraScen.push(sc);
      }
    }
    for (const row of d.data ?? []) overrides[row.day] = { scenario: row.scenario, character: row.character, headline: row.headline };
  }

  const lib: ServerLibrary = {
    scenarios: [...byId.values()],
    characters,
    hidden,
    extra: { scenarios: extraScen, characters: extraChars },
    overrides,
    daily: (day) => dailyFor(day, overrides[day] ?? null),
  };
  cache = { at: Date.now(), lib };
  return lib;
}

export const utcToday = () => new Date().toISOString().slice(0, 10);
