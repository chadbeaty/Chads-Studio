import { dailyConcepts } from "./content";
import { emptyWorkspace, type Concept, type Workspace } from "./types";

/*
  An example workspace so the app can be explored before entering real data. Everything here is made up and labelled
  as such: supplier names are placeholders, numbers are illustrations. "Clear sample" removes all of it.
*/

const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * 86_400_000).toISOString().slice(0, 10);

export function sampleWorkspace(today: string): Workspace {
  const w = emptyWorkspace();
  w.sample = true;
  const t = `${today}T09:00:00.000Z`;

  w.baselines = [
    {
      id: "b-eva",
      name: "Hard-shell EVA zip case",
      category: "Storage / organisers",
      whyItSells: "Cheap to make, light to ship, protects gear people care about. Generic versions already sell steadily, so demand is proven; almost nobody sells it cut for a specific hobby.",
      evidence: [{ url: "", note: "Example evidence: replace with a real link and what you saw (listing count, reviews, video views).", seenOn: addDays(today, -20) }],
      typicalPrice: 14.99,
      estUnitCost: 2.4,
      status: "validated",
      createdAt: t,
    },
  ];

  w.niches = [
    {
      id: "n-film",
      baselineId: "b-eva",
      name: "Film photographers",
      audience: "film photographers",
      pain: "loose 35mm rolls rattling around the camera bag",
      customization: "slit foam insert that holds 10 rolls upright, with a card for shot notes",
      kinds: ["accessory", "insert"],
      stage: "live",
      price: 26,
      chosenQuoteId: "q-film-a",
      saturation: { checkedAt: addDays(today, -18), storesSeen: 2, marketplaceListings: 6, notes: "Example: a few generic roll boxes, almost no hard cases with foam.", sourceUrl: "" },
      shopifyMatch: "Roll Case",
      decisions: [{ at: addDays(today, -15), text: "Launched with the insert card; foam insert from supplier A." }],
      createdAt: t,
    },
    {
      id: "n-fly",
      baselineId: "b-eva",
      name: "Fly fishing",
      audience: "fly anglers",
      pain: "flies and tippet spools getting crushed in a vest pocket",
      customization: "ripple-foam fly insert plus an elastic tippet holder on the lid",
      kinds: ["accessory", "print"],
      stage: "live",
      price: 29,
      chosenQuoteId: "q-fly-a",
      saturation: { checkedAt: addDays(today, -14), storesSeen: 9, marketplaceListings: 40, notes: "Example: fly boxes are common, but few hard EVA cases with a tippet holder.", sourceUrl: "" },
      shopifyMatch: "Fly Case",
      decisions: [],
      createdAt: t,
    },
    {
      id: "n-knit",
      baselineId: "b-eva",
      name: "Knitters",
      audience: "knitters",
      pain: "needle tips poking through soft project bags",
      customization: "long case with elastic needle loops and a notions pocket",
      kinds: ["bundle", "insert", "accessory"],
      stage: "sourcing",
      price: 32,
      chosenQuoteId: null,
      saturation: { checkedAt: addDays(today, -6), storesSeen: 4, marketplaceListings: 15, notes: "Example: mostly fabric rolls; hard cases are rare.", sourceUrl: "" },
      shopifyMatch: "Needle Case",
      decisions: [],
      createdAt: t,
    },
    {
      id: "n-disc",
      baselineId: "b-eva",
      name: "Disc golf",
      audience: "disc golfers",
      pain: "mini markers, towel clips and pencils lost at the bottom of the bag",
      customization: "small case with a molded marker slot and a carabiner loop",
      kinds: ["mold"],
      stage: "idea",
      price: 22,
      chosenQuoteId: null,
      saturation: null,
      shopifyMatch: "",
      decisions: [],
      createdAt: t,
    },
  ];

  w.brands = [
    { id: "br-film", nicheId: "n-film", name: "Leader & Sprocket", voice: "Dry, nerdy about film stocks, never salesy.", colors: "tan, black, safelight red", storeUrl: "", accounts: [{ platform: "tiktok", handle: "@leaderandsprocket", state: "posting" }, { platform: "instagram", handle: "@leaderandsprocket", state: "posting" }, { platform: "youtube", handle: "", state: "planned" }] },
    { id: "br-fly", nicheId: "n-fly", name: "Dropper Loop Supply", voice: "Calm river talk, practical tips.", colors: "olive, river grey, brass", storeUrl: "", accounts: [{ platform: "tiktok", handle: "@dropperloop", state: "posting" }, { platform: "instagram", handle: "", state: "planned" }, { platform: "youtube", handle: "@dropperloop", state: "warming" }] },
  ];

  w.suppliers = [
    { id: "s-a", name: "Example Supplier A (replace me)", platform: "alibaba", url: "", contact: "Store chat", capabilities: ["custom-insert", "logo-print", "custom-packaging", "dropship-fulfilment"], responsiveness: 4, notes: "Sample data. Replies within a day, sent photos of a real foam sample.", createdAt: t },
    { id: "s-b", name: "Example Supplier B (replace me)", platform: "aliexpress", url: "", contact: "Store chat", capabilities: ["low-moq", "dropship-fulfilment"], responsiveness: 3, notes: "Sample data. Stock blanks, ships single orders, no printing.", createdAt: t },
    { id: "s-c", name: "Example Factory C (replace me)", platform: "factory", url: "", contact: "Email", capabilities: ["new-mold", "custom-color", "logo-print"], responsiveness: 2, notes: "Sample data. Can make moulds, slow to reply.", createdAt: t },
  ];

  w.quotes = [
    { id: "q-film-a", supplierId: "s-a", nicheId: "n-film", baselineId: "b-eva", unitCost: 3.1, shipPerUnit: 4.2, setupFee: 35, moq: 50, sampleCost: 18, leadDays: 10, shipDays: 9, tiers: [{ qty: 200, unitCost: 2.6 }, { qty: 500, unitCost: 2.2 }], status: "agreed", sample: "approved", followUpOn: null, log: [{ at: addDays(today, -25), direction: "sent", text: "Asked for 50 pcs instead of 300 with foam insert, offered to pay set-up.", moq: 50, unitCost: 2.8 }, { at: addDays(today, -24), direction: "received", text: "OK 50 pcs at 3.10 plus 35 cutting fee.", moq: 50, unitCost: 3.1 }], createdAt: t },
    { id: "q-film-b", supplierId: "s-b", nicheId: "n-film", baselineId: "b-eva", unitCost: 2.3, shipPerUnit: 4.8, setupFee: 0, moq: 1, sampleCost: 6, leadDays: 2, shipDays: 14, tiers: [], status: "agreed", sample: "received", followUpOn: null, log: [], createdAt: t },
    { id: "q-fly-a", supplierId: "s-a", nicheId: "n-fly", baselineId: "b-eva", unitCost: 3.6, shipPerUnit: 4.2, setupFee: 60, moq: 100, sampleCost: 20, leadDays: 12, shipDays: 9, tiers: [{ qty: 300, unitCost: 3.0 }], status: "agreed", sample: "approved", followUpOn: null, log: [], createdAt: t },
    { id: "q-knit-a", supplierId: "s-a", nicheId: "n-knit", baselineId: "b-eva", unitCost: 4.4, shipPerUnit: 4.6, setupFee: 80, moq: 300, sampleCost: 25, leadDays: 15, shipDays: 9, tiers: [{ qty: 600, unitCost: 3.7 }], status: "negotiating", sample: "requested", followUpOn: addDays(today, -1), log: [{ at: addDays(today, -4), direction: "received", text: "MOQ 300 for the needle loops, 80 USD tooling.", moq: 300, unitCost: 4.4 }], createdAt: t },
    { id: "q-disc-c", supplierId: "s-c", nicheId: "n-disc", baselineId: "b-eva", unitCost: 2.9, shipPerUnit: 4.0, setupFee: 900, moq: 1000, sampleCost: 60, leadDays: 30, shipDays: 12, tiers: [], status: "asking", sample: "none", followUpOn: addDays(today, 2), log: [], createdAt: t },
  ];

  // Posted history for the last 12 days with illustrative results, so the learning loop has something to use.
  const concepts: Concept[] = [];
  const perf: Record<string, [number, number, number]> = {
    // formatId: [views per post, link clicks per post, orders per post]
    "made-for-us": [9000, 60, 3],
    "pov-demo": [14000, 45, 2],
    "generic-vs-ours": [6000, 40, 2],
    "satisfying-loop": [22000, 20, 0],
    "three-two-one": [5000, 15, 1],
  };
  for (const nid of ["n-film", "n-fly"]) {
    const niche = w.niches.find((n) => n.id === nid)!;
    for (let d = 12; d >= 1; d--) {
      const day = addDays(today, -d);
      const set = dailyConcepts({ niche, baseline: w.baselines[0], day, count: 3, history: concepts });
      for (const c of set) {
        const p = perf[c.formatId] ?? [3000, 8, 0];
        const scale = nid === "n-fly" ? 0.6 : 1;
        concepts.push({
          ...c,
          status: "posted",
          platform: d % 2 ? "tiktok" : "instagram",
          postedOn: day,
          metrics: d <= 2 ? null : { views: Math.round(p[0] * scale), likes: Math.round(p[0] * scale * 0.06), shares: Math.round(p[0] * scale * 0.004), profileVisits: Math.round(p[1] * scale * 2.5), linkClicks: Math.round(p[1] * scale), orders: d % 3 === 0 ? Math.round(p[2] * scale) : Math.round(p[2] * scale * 0.5) },
        });
      }
    }
  }
  w.concepts = concepts;

  let ref = 1001;
  for (let d = 13; d >= 0; d--) {
    const day = addDays(today, -d);
    const film = d % 2 === 0 ? 2 : 1;
    for (let i = 0; i < film; i++) w.orders.push({ id: `o-${ref}`, nicheId: "n-film", day, units: 1, revenue: 26, refunded: 0, source: "tiktok", ref: `#${ref++}` });
    if (d % 6 === 0) w.orders.push({ id: `o-${ref}`, nicheId: "n-fly", day, units: 1, revenue: 29, refunded: 0, source: "tiktok", ref: `#${ref++}` });
    w.sessions.push({ id: `s-film-${d}`, nicheId: "n-film", day, sessions: 45 + ((d * 7) % 20) });
    w.sessions.push({ id: `s-fly-${d}`, nicheId: "n-fly", day, sessions: 30 + ((d * 5) % 15) });
  }
  return w;
}
