import type { Niche, Order } from "./types";

/*
  Shopify order export (Orders → Export → CSV). One row per line item; the first row of an order carries the
  totals. We match each line item to a niche version by its `shopifyMatch` text (falls back to the niche name).
*/

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((x) => x.trim() !== ""));
}

export type ImportResult = { orders: Omit<Order, "id">[]; unmatched: string[]; skipped: number };

export function importShopifyOrders(text: string, niches: Niche[]): ImportResult {
  const rows = parseCsv(text);
  if (rows.length < 2) return { orders: [], unmatched: [], skipped: 0 };
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const col = (name: string) => head.indexOf(name);
  const iName = col("name");
  const iDate = col("created at");
  const iQty = col("lineitem quantity");
  const iItem = col("lineitem name");
  const iPrice = col("lineitem price");
  const iFin = col("financial status");
  const iRefund = col("refunded amount");
  if (iName < 0 || iItem < 0 || iQty < 0 || iPrice < 0) throw new Error("This doesn't look like a Shopify orders export (missing Name / Lineitem columns).");

  const matchers = niches
    .filter((n) => n.stage !== "killed")
    .map((n) => ({ id: n.id, needle: (n.shopifyMatch || n.name).trim().toLowerCase() }))
    .filter((m) => m.needle.length > 2)
    .sort((a, b) => b.needle.length - a.needle.length);

  const orders: Omit<Order, "id">[] = [];
  const unmatched = new Set<string>();
  let skipped = 0;
  const firstRowSeen = new Set<string>();

  for (const r of rows.slice(1)) {
    const ref = r[iName]?.trim();
    if (!ref) continue;
    const fin = (iFin >= 0 ? r[iFin] : "").trim().toLowerCase();
    if (fin === "voided" || fin === "pending") {
      skipped++;
      continue;
    }
    const item = (r[iItem] ?? "").trim();
    const m = matchers.find((x) => item.toLowerCase().includes(x.needle));
    if (!m) {
      if (item) unmatched.add(item);
      continue;
    }
    const units = Math.max(1, parseInt(r[iQty] ?? "1", 10) || 1);
    const price = parseFloat(r[iPrice] ?? "0") || 0;
    const refunded = !firstRowSeen.has(ref) && iRefund >= 0 ? parseFloat(r[iRefund] ?? "0") || 0 : 0;
    firstRowSeen.add(ref);
    const day = (r[iDate] ?? "").slice(0, 10) || new Date().toISOString().slice(0, 10);
    orders.push({ nicheId: m.id, day, units, revenue: Math.round(units * price * 100) / 100, refunded, source: "other", ref });
  }
  return { orders, unmatched: [...unmatched], skipped };
}
