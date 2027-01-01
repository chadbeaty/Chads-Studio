// The one place for the name, the promises and the switches. Change it here and every page follows.

export const SITE = {
  name: "Pauseworthy",
  tagline: "Ads worth pausing for.",
  description:
    "Pauseworthy studies the ads running in your market, finds the patterns, and makes original video ads for your brand. For funded and growth-stage companies.",
  // Set SITE_URL once a real domain is attached. Until then the site asks search engines to stay away.
  url: (process.env.SITE_URL || "https://pauseworthy.vercel.app").replace(/\/$/, ""),
  indexable: Boolean(process.env.SITE_URL),
} as const;

// Owner to confirm. These are proposals written into the copy, not promises anyone has made yet.
export const PROMISE = {
  reply: "two business days",
  analysis: "about a week",
  pilot: "about three weeks",
  competitors: "5 to 10",
  concepts: "three",
  adLength: "15 to 30 seconds",
} as const;

export const CTA = {
  primary: { label: "Get Your Free Competitor Ad Analysis", short: "Get Your Free Analysis", href: "/free-competitor-ad-analysis" },
  secondary: { label: "See How It Works", href: "/how-it-works" },
} as const;

export const NAV = [
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Pricing", href: "/pricing" },
] as const;
