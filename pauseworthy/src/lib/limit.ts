// A simple brake per visitor, kept in memory. It slows down hammering; the daily cap in leads.ts is the hard stop.
const hits = new Map<string, number[]>();

export function allow(key: string, max: number, windowMs: number, now = Date.now()) {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) return false;
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > windowMs) hits.delete(k);
  return true;
}

export const visitor = (h: Headers) => (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
