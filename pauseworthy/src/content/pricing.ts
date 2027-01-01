// Proposed prices. Change a number here and the cards, the bars, the FAQ and the search-engine data all follow.

export type Plan = {
  slug: "test-drive" | "growth" | "performance";
  name: string;
  price: number;
  monthly: boolean;
  ads: number;
  revisions: number;
  forWho: string;
  includes: string[];
};

export const PLANS: Plan[] = [
  {
    slug: "test-drive",
    name: "Test Drive",
    price: 299,
    monthly: false,
    ads: 3,
    revisions: 1,
    forWho: "See what this looks like for your business before you commit to anything monthly.",
    includes: ["Creative concepts", "Scripts written for you", "Editing and captions"],
  },
  {
    slug: "growth",
    name: "Growth",
    price: 699,
    monthly: true,
    ads: 8,
    revisions: 1,
    forWho: "Two new ads a week, so nobody sees the same one all month.",
    includes: ["Several creative approaches", "Scripts written for you", "Editing and captions", "A content plan every month"],
  },
  {
    slug: "performance",
    name: "Performance",
    price: 1499,
    monthly: true,
    ads: 20,
    revisions: 2,
    forWho: "For accounts that test every week and burn through creative.",
    includes: ["Several openings and angles for each idea", "Scripts written for you", "Editing and captions", "Front of the production line", "A content plan every month"],
  },
];

export const money = (n: number) => "$" + n.toLocaleString("en-US");
export const perAd = (p: Plan) => Math.round(p.price / p.ads);
export const revisionsText = (p: Plan) => (p.revisions === 1 ? "One round of changes per ad" : `${["", "", "Two", "Three"][p.revisions]} rounds of changes per ad`);
