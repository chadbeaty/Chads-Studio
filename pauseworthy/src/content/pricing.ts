// The owner said yes to these on January 1, 2027, and may change them later. The research is in docs/MARKET.md.
// Change a number here and every page follows.
// Set a price to null and the page says "Priced with you" instead.

export type Plan = {
  slug: "audit" | "pilot" | "monthly" | "partnership";
  name: string;
  price: number | null;
  /** Show "From" in front of the price. */
  from: boolean;
  monthly: boolean;
  /** Ideas, and finished ads made from each one. */
  concepts: number;
  versions: number;
  forWho: string;
  includes: string[];
  terms: string;
};

export const PLANS: Plan[] = [
  {
    slug: "audit",
    name: "Competitor Intelligence Audit",
    price: 2500,
    from: false,
    monthly: false,
    concepts: 0,
    versions: 0,
    forWho: "You have people to make the ads. You want to know what to make.",
    includes: ["5 to 10 competitors", "Their longest-running ads, and what they share", "The gaps nobody's using", "Six ad ideas, written up for your team", "A call to walk through it"],
    terms: "One time. It comes off the price of a pilot if you start within 30 days.",
  },
  {
    slug: "pilot",
    name: "Pilot",
    price: 7500,
    from: false,
    monthly: false,
    concepts: 4,
    versions: 3,
    forWho: "See how we work before you sign up for anything monthly.",
    includes: ["The full audit", "Four original ideas, scripted", "Three openings for each", "Two rounds of changes", "The thinking behind every ad"],
    terms: "One time. Plan on about three weeks.",
  },
  {
    slug: "monthly",
    name: "Monthly Creative",
    price: 9500,
    from: true,
    monthly: true,
    concepts: 6,
    versions: 3,
    forWho: "You're spending every month and your ads wear out.",
    includes: ["Fresh competitor research every month", "Six new ideas, scripted", "New openings for what's working", "Two rounds of changes", "A monthly call with whoever runs your ads"],
    terms: "Three months to start, then month to month.",
  },
  {
    slug: "partnership",
    name: "Enterprise Partnership",
    price: 18000,
    from: true,
    monthly: true,
    concepts: 12,
    versions: 3,
    forWho: "Several products, markets or buyers, and a team that tests every week.",
    includes: ["Competitors checked every week", "Twelve or more new ideas a month", "Real creators when the idea calls for it", "One lead who knows your account", "Reviews built around your legal and brand teams"],
    terms: "Scoped with you.",
  },
];

export const money = (n: number) => "$" + n.toLocaleString("en-US");
export const adsIn = (p: Plan) => p.concepts * p.versions;
export const priceText = (p: Plan) => (p.price === null ? "Priced with you" : `${p.from ? "From " : ""}${money(p.price)}${p.monthly ? " a month" : ""}`);
export const planBySlug = (slug: string | undefined) => PLANS.find((p) => p.slug === slug);
