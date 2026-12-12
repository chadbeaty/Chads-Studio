import type { Niche, Order, Quote, SessionEntry, Settings, Concept } from "./types";

/*
  Money maths. Pure functions, no storage. Every figure here is what YOU entered; nothing is looked up.
*/

export const round2 = (n: number) => Math.round(n * 100) / 100;

/** Unit cost at a given order quantity, using the best tier the quantity reaches. */
export function unitCostAt(q: Pick<Quote, "unitCost" | "tiers">, qty: number): number {
  let cost = q.unitCost;
  for (const t of [...q.tiers].sort((a, b) => a.qty - b.qty)) if (qty >= t.qty) cost = t.unitCost;
  return cost;
}

export type UnitEconomics = {
  price: number;
  productCost: number;
  shipping: number;
  paymentFees: number;
  refundReserve: number;
  setupPerUnit: number; // one-time fees spread over the first batch
  unitProfit: number;
  marginPct: number;
};

/** Profit on one unit sold at `price`, with the quote's costs. Set-up fee is spread over the MOQ batch. */
export function unitEconomics(price: number, q: Quote, s: Settings, qty = Math.max(q.moq, 1)): UnitEconomics {
  const productCost = unitCostAt(q, qty);
  const paymentFees = (price * s.paymentPct) / 100 + s.paymentFixed;
  const refundReserve = (price * s.refundReservePct) / 100;
  const setupPerUnit = q.setupFee / Math.max(qty, 1);
  const unitProfit = price - productCost - q.shipPerUnit - paymentFees - refundReserve - setupPerUnit;
  return {
    price,
    productCost: round2(productCost),
    shipping: round2(q.shipPerUnit),
    paymentFees: round2(paymentFees),
    refundReserve: round2(refundReserve),
    setupPerUnit: round2(setupPerUnit),
    unitProfit: round2(unitProfit),
    marginPct: price > 0 ? round2((unitProfit / price) * 100) : 0,
  };
}

export type MoqRisk = {
  cashUpFront: number; // what you pay before selling anything
  unitsToRecoup: number | null; // units you must sell to get that cash back (null = you lose money per unit)
  shareOfBatch: number | null; // unitsToRecoup / moq
  verdict: "no-moq" | "light" | "medium" | "heavy" | "losing";
};

/** How much cash a quote ties up, and how many sales it takes to earn it back. */
export function moqRisk(price: number, q: Quote, s: Settings): MoqRisk {
  const qty = Math.max(q.moq, 1);
  const cashUpFront = round2(unitCostAt(q, qty) * (q.moq > 1 ? qty : 0) + q.setupFee + q.sampleCost);
  const e = unitEconomics(price, q, s, qty);
  // per unit sold you get back price minus fees and shipping; the product itself is already paid for
  const recoverPerUnit = price - q.shipPerUnit - e.paymentFees - e.refundReserve;
  if (e.unitProfit <= 0 || recoverPerUnit <= 0) return { cashUpFront, unitsToRecoup: null, shareOfBatch: null, verdict: "losing" };
  if (q.moq <= 1 && q.setupFee === 0) return { cashUpFront, unitsToRecoup: 0, shareOfBatch: 0, verdict: "no-moq" };
  const unitsToRecoup = Math.ceil(cashUpFront / recoverPerUnit);
  const shareOfBatch = q.moq > 1 ? round2(unitsToRecoup / q.moq) : null;
  const verdict = cashUpFront <= 150 ? "light" : cashUpFront <= 600 ? "medium" : "heavy";
  return { cashUpFront, unitsToRecoup, shareOfBatch, verdict };
}

/** Rank quotes for one niche version: profit per unit first, then cash at risk, then speed. */
export function rankQuotes(price: number, quotes: Quote[], s: Settings) {
  return quotes
    .filter((q) => q.status !== "declined")
    .map((q) => ({ quote: q, econ: unitEconomics(price, q, s), risk: moqRisk(price, q, s) }))
    .sort((a, b) => {
      const ap = a.risk.verdict === "losing" ? -1 : 1;
      const bp = b.risk.verdict === "losing" ? -1 : 1;
      if (ap !== bp) return bp - ap;
      // score: unit profit, minus a penalty for cash tied up, minus slow delivery
      const score = (x: typeof a) => x.econ.unitProfit - x.risk.cashUpFront / 200 - (x.quote.shipDays ?? 15) / 10;
      return score(b) - score(a);
    });
}

const inLastDays = (day: string, days: number, today: string) => {
  const d = Date.parse(day);
  const t = Date.parse(today);
  return d <= t && t - d < days * 86_400_000;
};

export type NicheNumbers = {
  videosPosted: number;
  views: number;
  linkClicks: number;
  clickRatePct: number | null;
  sessions: number;
  orders: number;
  orders14d: number;
  units: number;
  revenue: number;
  refunded: number;
  conversionPct: number | null;
  estProfit: number | null; // revenue minus estimated unit costs, using the chosen quote
  unitProfit: number | null;
  marginPct: number | null;
  ordersPer1kViews: number | null;
};

export function nicheNumbers(
  niche: Niche,
  data: { concepts: Concept[]; orders: Order[]; sessions: SessionEntry[]; quotes: Quote[] },
  s: Settings,
  today: string,
): NicheNumbers {
  const posted = data.concepts.filter((c) => c.nicheId === niche.id && c.status === "posted");
  const views = posted.reduce((a, c) => a + (c.metrics?.views ?? 0), 0);
  const linkClicks = posted.reduce((a, c) => a + (c.metrics?.linkClicks ?? 0), 0);
  const orders = data.orders.filter((o) => o.nicheId === niche.id);
  const sessions = data.sessions.filter((x) => x.nicheId === niche.id).reduce((a, x) => a + x.sessions, 0);
  const units = orders.reduce((a, o) => a + o.units, 0);
  const revenue = round2(orders.reduce((a, o) => a + o.revenue, 0));
  const refunded = round2(orders.reduce((a, o) => a + o.refunded, 0));
  const quote = data.quotes.find((q) => q.id === niche.chosenQuoteId) ?? null;
  let estProfit: number | null = null;
  let unitProfit: number | null = null;
  let marginPct: number | null = null;
  if (quote && niche.price) {
    const e = unitEconomics(niche.price, quote, s);
    unitProfit = e.unitProfit;
    marginPct = e.marginPct;
    const perUnitCost = e.productCost + e.shipping;
    const fees = revenue * (s.paymentPct / 100) + orders.length * s.paymentFixed;
    estProfit = round2(revenue - refunded - units * perUnitCost - fees);
  }
  return {
    videosPosted: posted.length,
    views,
    linkClicks,
    clickRatePct: views > 0 ? round2((linkClicks / views) * 100) : null,
    sessions,
    orders: orders.length,
    orders14d: orders.filter((o) => inLastDays(o.day, 14, today)).length,
    units,
    revenue,
    refunded,
    conversionPct: sessions > 0 ? round2((orders.length / sessions) * 100) : null,
    estProfit,
    unitProfit,
    marginPct,
    ordersPer1kViews: views > 0 ? round2((orders.length / views) * 1000) : null,
  };
}

export const money = (n: number | null | undefined) =>
  n === null || n === undefined || Number.isNaN(n) ? "—" : (n < 0 ? "−$" : "$") + Math.abs(n).toFixed(2);

export const num = (n: number | null | undefined) => (n === null || n === undefined ? "—" : n.toLocaleString("en-US"));
