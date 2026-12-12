/*
  Sample Room data model. One workspace lives on this device (localStorage) and can be downloaded as a
  backup file and loaded on another device. Every money value is in US dollars; every date is an ISO string.

  The chain the whole app follows:
    Baseline product (proven demand)
      → Niche versions (one customised product per under-served niche)
        → Supplier quotes for that version (MOQ, unit cost, customisation fee, samples, negotiation)
        → A brand and its social accounts
        → Daily video concepts, posted videos and their results
        → Orders and store sessions
      → Verdict: keep testing, fix creative, fix the page, renegotiate, scale, or kill
*/

export type Id = string;

export type Evidence = { url: string; note: string; seenOn: string };

export type BaselineStatus = "scouting" | "validated" | "archived";

export type Baseline = {
  id: Id;
  name: string;
  category: string;
  whyItSells: string;
  evidence: Evidence[];
  typicalPrice: number | null; // what generic sellers charge
  estUnitCost: number | null; // rough supplier cost before any quote
  status: BaselineStatus;
  createdAt: string;
};

/** How the baseline is changed for the niche. Ordered from "no MOQ needed" to "factory MOQ needed". */
export type CustomKind =
  | "bundle" // niche-specific bundle of existing items
  | "insert" // printed insert card, sticker, guide
  | "packaging" // custom box / sleeve / label
  | "print" // logo or artwork printed on the product
  | "color" // custom colourway
  | "accessory" // add or swap a part (foam insert, clip, strap)
  | "mold"; // changed shape / new mould

export type Stage = "idea" | "sourcing" | "sampling" | "listing" | "live" | "scaling" | "killed";

export const STAGES: Stage[] = ["idea", "sourcing", "sampling", "listing", "live", "scaling", "killed"];

export type SaturationCheck = {
  checkedAt: string;
  storesSeen: number | null; // stores selling this niche version, seen in search results
  marketplaceListings: number | null; // Amazon / TikTok Shop / Etsy listings with the niche keyword, seen in search
  notes: string;
  sourceUrl: string;
};

export type DecisionNote = { at: string; text: string };

export type Niche = {
  id: Id;
  baselineId: Id;
  name: string; // "Film photographers"
  audience: string; // who exactly
  pain: string; // the niche-specific problem
  customization: string; // what changes, in plain words
  kinds: CustomKind[];
  stage: Stage;
  price: number | null; // planned retail price
  chosenQuoteId: Id | null;
  saturation: SaturationCheck | null;
  shopifyMatch: string; // text that appears in this product's Shopify line-item name (for order import)
  decisions: DecisionNote[];
  createdAt: string;
};

export type AccountState = "planned" | "created" | "warming" | "posting" | "paused";

export type Account = { platform: "tiktok" | "instagram" | "youtube"; handle: string; state: AccountState };

export type Brand = {
  id: Id;
  nicheId: Id;
  name: string;
  voice: string; // how it talks
  colors: string; // free text: "moss, cream, brass"
  storeUrl: string; // Shopify product page
  accounts: Account[];
};

export type SupplierPlatform = "aliexpress" | "alibaba" | "1688" | "cj" | "factory" | "local" | "other";

export type Capability = "logo-print" | "custom-color" | "custom-packaging" | "custom-insert" | "new-mold" | "low-moq" | "white-label" | "dropship-fulfilment";

export type Supplier = {
  id: Id;
  name: string;
  platform: SupplierPlatform;
  url: string;
  contact: string; // WhatsApp / WeChat / email / store chat
  capabilities: Capability[];
  responsiveness: 1 | 2 | 3 | 4 | 5 | null; // your rating
  notes: string;
  createdAt: string;
};

export type SampleStatus = "none" | "requested" | "paid" | "shipped" | "received" | "approved" | "rejected";

export type QuoteStatus = "asking" | "negotiating" | "agreed" | "declined";

export type PriceTier = { qty: number; unitCost: number };

export type NegotiationEntry = {
  at: string;
  direction: "sent" | "received";
  text: string;
  moq: number | null; // MOQ asked (sent) or offered (received)
  unitCost: number | null;
};

export type Quote = {
  id: Id;
  supplierId: Id;
  nicheId: Id | null; // null = quote on the plain baseline
  baselineId: Id;
  unitCost: number;
  shipPerUnit: number; // to the customer (dropship) or to you, per unit
  setupFee: number; // one-time: mould, printing plate, design set-up
  moq: number; // minimum order quantity for the customised version (1 = none)
  sampleCost: number;
  leadDays: number | null; // production days for the custom order
  shipDays: number | null; // delivery days to the customer
  tiers: PriceTier[];
  status: QuoteStatus;
  sample: SampleStatus;
  followUpOn: string | null; // date to chase
  log: NegotiationEntry[];
  createdAt: string;
};

export type Platform = "tiktok" | "instagram" | "youtube";

export type ConceptStatus = "idea" | "filmed" | "posted" | "skipped";

export type VideoMetrics = {
  views: number;
  likes: number;
  shares: number;
  profileVisits: number;
  linkClicks: number;
  orders: number; // orders you can tie to this video (link in bio code, timing, comments)
};

export type Concept = {
  id: Id;
  nicheId: Id;
  day: string; // YYYY-MM-DD it was planned for
  formatId: string;
  hookId: string;
  angle: string;
  hook: string;
  beats: string[];
  firstFrame: string;
  onScreenText: string;
  cta: string;
  lengthSec: number;
  source: "library" | "ai";
  status: ConceptStatus;
  platform: Platform | null;
  postedUrl: string;
  postedOn: string | null;
  metrics: VideoMetrics | null;
};

export type Order = {
  id: Id;
  nicheId: Id;
  day: string;
  units: number;
  revenue: number; // what the customer paid for the product incl. shipping charged
  refunded: number;
  source: Platform | "other";
  ref: string; // Shopify order name, e.g. #1012
};

export type SessionEntry = { id: Id; nicheId: Id; day: string; sessions: number };

export type Settings = {
  conceptsPerDay: number; // per niche account, 5–10
  paymentPct: number; // card fee %, e.g. 2.9
  paymentFixed: number; // per order, e.g. 0.30
  refundReservePct: number; // keep aside for refunds / chargebacks
  monthlyFixed: number; // Shopify plan + apps etc., for the overview
  // verdict thresholds (starting rules; edit to taste)
  minVideosToJudge: number;
  minViewsToJudge: number;
  minClickRatePct: number; // link clicks / views
  minSessionsToJudgePage: number;
  minConversionPct: number; // orders / sessions
  minUnitProfit: number;
  minMarginPct: number;
  scaleOrders14d: number;
  killVideos: number;
  killViews: number;
};

export type Workspace = {
  version: 1;
  baselines: Baseline[];
  niches: Niche[];
  brands: Brand[];
  suppliers: Supplier[];
  quotes: Quote[];
  concepts: Concept[];
  orders: Order[];
  sessions: SessionEntry[];
  settings: Settings;
  sample: boolean; // true while the example workspace is loaded
};

export const DEFAULT_SETTINGS: Settings = {
  conceptsPerDay: 6,
  paymentPct: 2.9,
  paymentFixed: 0.3,
  refundReservePct: 4,
  monthlyFixed: 39,
  minVideosToJudge: 15,
  minViewsToJudge: 10000,
  minClickRatePct: 0.3,
  minSessionsToJudgePage: 300,
  minConversionPct: 1,
  minUnitProfit: 8,
  minMarginPct: 25,
  scaleOrders14d: 10,
  killVideos: 30,
  killViews: 50000,
};

export function emptyWorkspace(): Workspace {
  return {
    version: 1,
    baselines: [],
    niches: [],
    brands: [],
    suppliers: [],
    quotes: [],
    concepts: [],
    orders: [],
    sessions: [],
    settings: { ...DEFAULT_SETTINGS },
    sample: false,
  };
}
