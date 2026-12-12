import type { Baseline, CustomKind, Niche, Quote, Supplier } from "./types";

/*
  Supplier sourcing and custom-MOQ negotiation.

  The playbook this module encodes:
    1. Test the niche with the cheapest customisation that still reads as "made for them" (bundle, insert card,
       packaging sticker): no factory MOQ, so a losing niche costs almost nothing.
    2. Only when a niche shows real orders, commit to the factory-level change (print, colour, accessory, mould).
    3. Negotiate the MOQ down with concrete trade-offs the supplier can say yes to.
  Ranges below are typical starting points to ask about, not facts about any supplier: always confirm in writing.
*/

export type CustomPath = {
  kind: CustomKind;
  label: string;
  moqNeed: "none" | "low" | "medium" | "high";
  howItWorks: string;
  testFirst: boolean; // good for testing a niche before committing
  askSupplier: string; // what to ask for
};

export const CUSTOM_PATHS: Record<CustomKind, CustomPath> = {
  bundle: {
    kind: "bundle",
    label: "Niche bundle",
    moqNeed: "none",
    howItWorks: "Sell the plain product together with 1–2 add-ons that only this niche wants. Supplier ships the items together, or you kit them.",
    testFirst: true,
    askSupplier: "Can you ship these items together in one parcel per order? Do you charge for combining?",
  },
  insert: {
    kind: "insert",
    label: "Insert card / sticker",
    moqNeed: "none",
    howItWorks: "A printed card, guide or sticker made for the niche goes in each parcel. Many dropship agents add inserts for a small fee per order.",
    testFirst: true,
    askSupplier: "Can you add my printed insert card to each order? What do you charge per order, and how many cards do you need from me?",
  },
  packaging: {
    kind: "packaging",
    label: "Custom packaging",
    moqNeed: "low",
    howItWorks: "Branded box, sleeve or label. Stickers or a printed sleeve over a stock box keep the minimum small.",
    testFirst: true,
    askSupplier: "What is the minimum for a printed sleeve or label on your stock box? Can I supply the label file and you apply it?",
  },
  print: {
    kind: "print",
    label: "Logo / artwork print",
    moqNeed: "medium",
    howItWorks: "Your niche artwork printed, embossed or engraved on the product. Usually a one-off plate or setup fee plus a minimum.",
    testFirst: false,
    askSupplier: "What is the MOQ for a one-colour print in one position? What is the setup fee, and can the plate be reused for a reorder?",
  },
  color: {
    kind: "color",
    label: "Custom colour",
    moqNeed: "high",
    howItWorks: "A colourway made for the niche. Factories often need a full production run of material per colour.",
    testFirst: false,
    askSupplier: "Do you have this colour in stock material already? If not, what is the MOQ per custom colour, and can two colours share one MOQ?",
  },
  accessory: {
    kind: "accessory",
    label: "Add or swap a part",
    moqNeed: "medium",
    howItWorks: "A niche-specific part: a foam insert cut for their gear, a clip, a strap, a divider.",
    testFirst: false,
    askSupplier: "Can you swap the standard part for this one? Is there a tooling or cutting fee, and what is the minimum?",
  },
  mold: {
    kind: "mold",
    label: "New shape / mould",
    moqNeed: "high",
    howItWorks: "Changes the product's shape. Needs a mould: a real up-front cost and the highest minimums. Only for proven winners.",
    testFirst: false,
    askSupplier: "What does the mould cost, who owns it, and what is the MOQ per run once it exists?",
  },
};

export const KIND_ORDER: CustomKind[] = ["bundle", "insert", "packaging", "print", "accessory", "color", "mold"];

/** Split a niche's planned changes into "test now" and "after it proves itself". */
export function customPlan(kinds: CustomKind[]) {
  const sorted = KIND_ORDER.filter((k) => kinds.includes(k));
  const testNow = sorted.filter((k) => CUSTOM_PATHS[k].testFirst);
  const later = sorted.filter((k) => !CUSTOM_PATHS[k].testFirst);
  return {
    testNow,
    later,
    advice:
      testNow.length === 0 && later.length > 0
        ? "Every change on this version needs a factory minimum. Add a no-MOQ test version first (insert card, bundle or packaging) so you can learn if the niche buys before paying for stock."
        : later.length > 0
          ? "Launch with the no-MOQ changes first. Commit to the factory changes once this niche has orders."
          : "This version can launch without a factory minimum.",
  };
}

/** Tactics to bring a minimum down. Each is a trade the supplier can say yes to. */
export const MOQ_TACTICS = [
  { id: "trial", label: "Trial order", line: "Ask for a trial run at a lower quantity, with a written reorder plan if it sells." },
  { id: "pay-more", label: "Pay a bit more per unit", line: "Offer a higher unit price for a smaller run. Many factories accept 10–20% more for a third of the minimum." },
  { id: "share-moq", label: "Share one MOQ", line: "Split one minimum across several colours, prints or niche versions of the same base product." },
  { id: "stock-blank", label: "Use stock blanks", line: "Ask for blanks from their existing stock and customise only the cheap part (print, label, insert)." },
  { id: "setup-fee", label: "Pay the set-up instead", line: "Offer to pay the plate, mould or set-up fee in exchange for a smaller first run." },
  { id: "sample-first", label: "Paid sample first", line: "Pay for a sample of the custom version before any order, and say what quantity follows if it's right." },
  { id: "timing", label: "Flexible timing", line: "Let them run your order alongside a bigger client's run of the same item, so you can wait for their schedule." },
] as const;

export type TacticId = (typeof MOQ_TACTICS)[number]["id"];

export type DraftKind = "first-contact" | "moq-ask" | "counter" | "sample" | "follow-up" | "reorder";

export const DRAFT_LABELS: Record<DraftKind, string> = {
  "first-contact": "First message",
  "moq-ask": "Ask for a lower MOQ",
  counter: "Counter their offer",
  sample: "Ask for a sample",
  "follow-up": "Polite chase",
  reorder: "Reorder / scale-up",
};

export type DraftInput = {
  kind: DraftKind;
  supplier: Supplier;
  baseline: Baseline | undefined;
  niche: Niche | undefined;
  quote: Quote | undefined;
  targetMoq: number | null;
  targetUnitCost: number | null;
  tactics: TacticId[];
  yourName: string;
};

/** Short, plain-English supplier messages. Clear numbers, one ask per message, easy to machine-translate. */
export function draftMessage(i: DraftInput): string {
  const product = i.baseline?.name ?? "this product";
  const change = i.niche?.customization ? i.niche.customization.replace(/\.$/, "") : "a small customisation";
  const name = i.yourName.trim() || "[your name]";
  const hi = `Hello ${i.supplier.name ? i.supplier.name.split(" ")[0] + " team" : "there"},`;
  const moq = i.targetMoq ? `${i.targetMoq} pcs` : "[quantity] pcs";
  const unit = i.targetUnitCost !== null ? `US$${i.targetUnitCost.toFixed(2)}` : "[price]";
  const theirMoq = i.quote?.moq && i.quote.moq > 1 ? `${i.quote.moq} pcs` : "your minimum";
  const theirUnit = i.quote ? `US$${i.quote.unitCost.toFixed(2)}` : "your price";
  const tactic = (id: TacticId) => i.tactics.includes(id);
  const offers: string[] = [];
  if (tactic("pay-more")) offers.push(`I can pay a little more per unit for the smaller first run.`);
  if (tactic("setup-fee")) offers.push(`I can pay the set-up / plate fee separately.`);
  if (tactic("share-moq")) offers.push(`I can split one minimum across two or three versions of the same base product.`);
  if (tactic("stock-blank")) offers.push(`Stock blanks are fine; only the custom part needs to change.`);
  if (tactic("timing")) offers.push(`I am flexible on timing and can wait to run with another order of the same item.`);
  if (tactic("sample-first")) offers.push(`I will pay for a sample of the custom version first.`);
  if (tactic("trial")) offers.push(`If the first run sells, I plan to reorder a larger quantity.`);

  const sign = `\n\nThank you,\n${name}`;
  switch (i.kind) {
    case "first-contact":
      return `${hi}\n\nI sell ${product} online and I'm looking for a long-term supplier.\n\nI'd like a custom version: ${change}.\n\nCould you tell me:\n1. Price per unit for the standard item\n2. Can you make this custom version, and the MOQ for it\n3. Any set-up or mould fee\n4. Sample price and shipping time to the US\n5. Do you dropship single orders?${sign}`;
    case "moq-ask":
      return `${hi}\n\nThank you for the quote. ${theirMoq} is too many for my first order, because I am testing this custom version (${change}) with a new customer group.\n\nCould you do ${moq} for the first run?${offers.length ? "\n\n" + offers.map((o) => "- " + o).join("\n") : ""}${sign}`;
    case "counter":
      return `${hi}\n\nThank you for your offer of ${theirUnit} with MOQ ${theirMoq}.\n\nMy target is ${unit} per unit at ${moq}. Can we meet there?${offers.length ? "\n\n" + offers.map((o) => "- " + o).join("\n") : ""}\n\nIf not, what is the best price you can do at ${moq}?${sign}`;
    case "sample":
      return `${hi}\n\nBefore ordering, I would like one sample of the custom version (${change}).\n\nPlease send the sample price, shipping cost to the US, and how many days it takes. I can pay by your usual method.\n\nIf the sample is right, my first order would be ${moq}.${sign}`;
    case "follow-up":
      return `${hi}\n\nJust checking in on my message about ${product} (custom version: ${change}). I'm ready to move ahead this week if the numbers work.\n\nCould you send the MOQ and price when you have a moment?${sign}`;
    case "reorder":
      return `${hi}\n\nThe custom ${product} is selling well. I'd like to plan a bigger order of ${moq}.\n\nWhat is your best unit price at that quantity, and at double that? Please also confirm production time and that the plate / mould from last time can be reused.${sign}`;
  }
}

/** Where the target ask should start, from their quote: a third of the MOQ, and the next tier's price. */
export function suggestTargets(q: Quote | undefined): { moq: number | null; unitCost: number | null } {
  if (!q) return { moq: null, unitCost: null };
  const moq = q.moq > 1 ? Math.max(10, Math.round(q.moq / 3 / 10) * 10) : null;
  const nextTier = [...q.tiers].sort((a, b) => a.qty - b.qty).find((t) => t.unitCost < q.unitCost);
  const unitCost = nextTier ? nextTier.unitCost : Math.round(q.unitCost * 0.9 * 100) / 100;
  return { moq, unitCost };
}

/** Things to check on every supplier before trusting them with an order. */
export const SUPPLIER_CHECKS = [
  "Store or company age, and their rating with order count",
  "Photos or video of the actual custom sample, not a render",
  "Written confirmation of MOQ, unit price, set-up fee and who owns the mould / plate",
  "Shipping line and real delivery days to your customers",
  "What happens with defects: replacement, refund, or credit",
  "Pay through the platform's buyer protection where possible",
];
