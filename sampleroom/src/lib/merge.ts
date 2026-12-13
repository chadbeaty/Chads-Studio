import { normalize } from "./store";
import { emptyWorkspace, type Workspace } from "./types";

/*
  Adding a file (a research pack or someone's export) to the workspace without replacing it.
  - Anything whose id is already here is skipped, so adding the same file twice changes nothing.
  - Settings stay as they are.
  - If the example workspace is loaded, it is cleared first: real products shouldn't sit next to made-up ones.
*/

type ListKey = "baselines" | "niches" | "brands" | "suppliers" | "quotes" | "concepts" | "orders" | "sessions";
const LISTS: ListKey[] = ["baselines", "niches", "brands", "suppliers", "quotes", "concepts", "orders", "sessions"];

export type MergeResult = { next: Workspace; added: Record<ListKey, number>; clearedExample: boolean };

export function mergeWorkspace(current: Workspace, raw: unknown): MergeResult {
  const incoming = normalize(raw);
  const clearedExample = current.sample;
  const base: Workspace = clearedExample ? { ...emptyWorkspace(), settings: current.settings } : current;
  const next: Workspace = { ...base, sample: false };
  const added = {} as Record<ListKey, number>;
  for (const key of LISTS) {
    const have = new Set((base[key] as { id: string }[]).map((x) => x.id));
    const fresh = (incoming[key] as { id: string }[]).filter((x) => x && typeof x.id === "string" && !have.has(x.id));
    (next[key] as unknown[]) = [...(base[key] as unknown[]), ...fresh];
    added[key] = fresh.length;
  }
  return { next, added, clearedExample };
}

/** Packs live in /public/packs on the same site; nothing else may be fetched. */
export function packPath(param: string | null): string | null {
  if (!param) return null;
  return /^\/packs\/[a-z0-9-]+\.json$/.test(param) ? param : null;
}

export function describeAdded(added: Record<ListKey, number>): string {
  const parts: string[] = [];
  if (added.baselines) parts.push(`${added.baselines} product${added.baselines === 1 ? "" : "s"}`);
  if (added.niches) parts.push(`${added.niches} niche version${added.niches === 1 ? "" : "s"}`);
  if (added.suppliers) parts.push(`${added.suppliers} supplier${added.suppliers === 1 ? "" : "s"}`);
  if (added.quotes) parts.push(`${added.quotes} quote${added.quotes === 1 ? "" : "s"}`);
  if (added.brands) parts.push(`${added.brands} brand${added.brands === 1 ? "" : "s"}`);
  const rest = added.concepts + added.orders + added.sessions;
  if (rest) parts.push(`${rest} other record${rest === 1 ? "" : "s"}`);
  return parts.length ? parts.join(", ") : "nothing new (it's all here already)";
}
