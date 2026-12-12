import { describe, expect, it } from "vitest";
import { moqRisk, nicheNumbers, rankQuotes, unitCostAt, unitEconomics } from "@/lib/economics";
import { verdictFor } from "@/lib/verdict";
import { dailyConcepts, patternStats } from "@/lib/content";
import { customPlan, draftMessage, suggestTargets } from "@/lib/sourcing";
import { guardText } from "@/lib/guard";
import { importShopifyOrders } from "@/lib/csv";
import { sampleWorkspace } from "@/lib/sample";
import { todayTasks } from "@/lib/today";
import { normalize } from "@/lib/store";
import { DEFAULT_SETTINGS, type Niche, type Quote } from "@/lib/types";

const s = DEFAULT_SETTINGS;
const quote = (over: Partial<Quote> = {}): Quote => ({
  id: "q", supplierId: "s", nicheId: "n", baselineId: "b", unitCost: 3, shipPerUnit: 4, setupFee: 0, moq: 1, sampleCost: 0,
  leadDays: null, shipDays: 10, tiers: [], status: "agreed", sample: "none", followUpOn: null, log: [], createdAt: "", ...over,
});
const niche = (over: Partial<Niche> = {}): Niche => ({
  id: "n", baselineId: "b", name: "Test", audience: "testers", pain: "a pain", customization: "a detail", kinds: ["insert"],
  stage: "live", price: 25, chosenQuoteId: "q", saturation: null, shopifyMatch: "Test Case", decisions: [], createdAt: "", ...over,
});
const TODAY = "2026-12-12";

describe("money", () => {
  it("uses the best price tier reached", () => {
    const q = quote({ tiers: [{ qty: 100, unitCost: 2.5 }, { qty: 500, unitCost: 2 }] });
    expect(unitCostAt(q, 50)).toBe(3);
    expect(unitCostAt(q, 100)).toBe(2.5);
    expect(unitCostAt(q, 800)).toBe(2);
  });

  it("works out unit profit after fees, shipping and reserve", () => {
    const e = unitEconomics(25, quote(), s);
    // 25 - 3 - 4 - (0.725 + 0.30) - 1.00 = 15.975
    expect(e.unitProfit).toBeCloseTo(15.98, 1);
    expect(e.marginPct).toBeGreaterThan(60);
  });

  it("spreads the set-up fee over the MOQ batch", () => {
    expect(unitEconomics(25, quote({ setupFee: 100, moq: 100 }), s).setupPerUnit).toBe(1);
  });

  it("flags MOQ cash at risk and units to recoup", () => {
    const none = moqRisk(25, quote(), s);
    expect(none.verdict).toBe("no-moq");
    const heavy = moqRisk(25, quote({ moq: 500, setupFee: 300, sampleCost: 20 }), s);
    expect(heavy.cashUpFront).toBe(1820);
    expect(heavy.verdict).toBe("heavy");
    expect(heavy.unitsToRecoup).toBeGreaterThan(0);
    expect(moqRisk(6, quote(), s).verdict).toBe("losing");
  });

  it("ranks a losing quote last", () => {
    const ranked = rankQuotes(12, [quote({ id: "bad", unitCost: 11 }), quote({ id: "ok", unitCost: 2 })], s);
    expect(ranked[0].quote.id).toBe("ok");
  });
});

describe("verdict", () => {
  const nums = (over = {}) => ({
    videosPosted: 20, views: 30000, linkClicks: 150, clickRatePct: 0.5, sessions: 200, orders: 4, orders14d: 4, units: 4,
    revenue: 100, refunded: 0, conversionPct: 2, estProfit: 50, unitProfit: 14, marginPct: 50, ordersPer1kViews: 0.13, ...over,
  });
  it("waits for enough data", () => expect(verdictFor(niche(), nums({ videosPosted: 3 }), s).kind).toBe("testing"));
  it("scales a seller", () => expect(verdictFor(niche(), nums({ orders14d: 12, conversionPct: 3 }), s).kind).toBe("scale"));
  it("kills a dud", () => expect(verdictFor(niche(), nums({ videosPosted: 40, views: 90000, orders: 1, orders14d: 1 }), s).kind).toBe("kill"));
  it("blames the videos when nobody clicks", () => expect(verdictFor(niche(), nums({ clickRatePct: 0.1 }), s).kind).toBe("fix-creative"));
  it("blames the page when clicks don't buy", () => expect(verdictFor(niche(), nums({ sessions: 500, conversionPct: 0.4 }), s).kind).toBe("fix-page"));
  it("sends thin margins back to the supplier", () => expect(verdictFor(niche(), nums({ unitProfit: 3, marginPct: 12 }), s).kind).toBe("fix-margin"));
  it("doesn't judge versions that aren't live", () => expect(verdictFor(niche({ stage: "sourcing" }), nums(), s).kind).toBe("setup"));
});

describe("daily concepts", () => {
  const n = niche();
  it("gives the requested number, all different, the same every time for one day", () => {
    const a = dailyConcepts({ niche: n, day: TODAY, count: 8, history: [] });
    const b = dailyConcepts({ niche: n, day: TODAY, count: 8, history: [] });
    expect(a).toHaveLength(8);
    expect(new Set(a.map((c) => `${c.formatId}|${c.hookId}`)).size).toBe(8);
    expect(a.map((c) => c.hook)).toEqual(b.map((c) => c.hook));
    expect(a.every((c) => !/\{|\}/.test(c.hook + c.beats.join("") + c.cta))).toBe(true);
  });

  it("leans toward formats that sold", () => {
    const w = sampleWorkspace(TODAY);
    const stats = patternStats(w.concepts, "formatId");
    expect(stats[0].ordersPer1k).not.toBeNull();
    const film = w.niches.find((x) => x.id === "n-film")!;
    const set = dailyConcepts({ niche: film, day: TODAY, count: 10, history: w.concepts });
    const winners = new Set(stats.filter((x) => (x.ordersPer1k ?? 0) > 0).slice(0, 3).map((x) => x.key));
    expect(set.filter((c) => winners.has(c.formatId)).length).toBeGreaterThanOrEqual(3);
    expect(set.some((c) => c.angle.includes("new test"))).toBe(true);
  });
});

describe("sourcing", () => {
  it("puts no-MOQ changes first", () => {
    const p = customPlan(["mold", "insert", "print"]);
    expect(p.testNow).toEqual(["insert"]);
    expect(p.later).toEqual(["print", "mold"]);
    expect(customPlan(["mold"]).advice).toMatch(/no-MOQ test/);
  });

  it("drafts a MOQ ask with the chosen trade-offs and real numbers", () => {
    const text = draftMessage({
      kind: "moq-ask",
      supplier: { id: "s", name: "Acme Cases", platform: "alibaba", url: "", contact: "", capabilities: [], responsiveness: null, notes: "", createdAt: "" },
      baseline: { id: "b", name: "EVA case", category: "", whyItSells: "", evidence: [], typicalPrice: null, estUnitCost: null, status: "validated", createdAt: "" },
      niche: niche({ customization: "foam insert" }),
      quote: quote({ moq: 300 }),
      targetMoq: 100,
      targetUnitCost: 3.2,
      tactics: ["pay-more", "setup-fee"],
      yourName: "Chad",
    });
    expect(text).toContain("300 pcs");
    expect(text).toContain("100 pcs");
    expect(text).toContain("foam insert");
    expect(text).toContain("set-up / plate fee");
    expect(text).toContain("Chad");
  });

  it("suggests a starting ask from the quote", () => {
    expect(suggestTargets(quote({ moq: 300, unitCost: 4, tiers: [{ qty: 600, unitCost: 3.5 }] }))).toEqual({ moq: 100, unitCost: 3.5 });
  });
});

describe("IP tripwire", () => {
  it("flags protected names and dupe language but not ordinary words", () => {
    expect(guardText("Marvel themed case").map((f) => f.word)).toContain("marvel");
    expect(guardText("Stanley dupe lid").map((f) => f.word)).toEqual(expect.arrayContaining(["stanley", "dupe"]));
    expect(guardText("stitched leather strap for frozen food")).toHaveLength(0);
  });
});

describe("Shopify import", () => {
  it("matches line items to niche versions and skips voided orders", () => {
    const csv = [
      "Name,Financial Status,Created at,Lineitem quantity,Lineitem name,Lineitem price,Refunded Amount",
      "#1001,paid,2026-12-10 10:00:00 -0500,2,Test Case - Black,25.00,0",
      "#1002,voided,2026-12-10 11:00:00 -0500,1,Test Case - Black,25.00,0",
      '#1003,paid,2026-12-11 09:00:00 -0500,1,"Other thing, large",10.00,0',
    ].join("\n");
    const r = importShopifyOrders(csv, [niche()]);
    expect(r.orders).toHaveLength(1);
    expect(r.orders[0]).toMatchObject({ nicheId: "n", units: 2, revenue: 50, day: "2026-12-10", ref: "#1001" });
    expect(r.skipped).toBe(1);
    expect(r.unmatched).toEqual(["Other thing, large"]);
  });
});

describe("workspace", () => {
  it("sample workspace produces numbers, verdicts and today's tasks", () => {
    const w = sampleWorkspace(TODAY);
    const film = w.niches.find((x) => x.id === "n-film")!;
    const n = nicheNumbers(film, w, w.settings, TODAY);
    expect(n.orders).toBeGreaterThan(10);
    expect(n.conversionPct).not.toBeNull();
    const { tasks, verdicts } = todayTasks(w, TODAY);
    expect(verdicts.length).toBe(2);
    expect(tasks.some((t) => t.kind === "post")).toBe(true);
    expect(tasks.some((t) => t.kind === "supplier")).toBe(true);
  });

  it("refuses backups from something else", () => {
    expect(() => normalize({ version: 9 })).toThrow();
    expect(normalize({ version: 1 }).settings.conceptsPerDay).toBe(DEFAULT_SETTINGS.conceptsPerDay);
  });
});
