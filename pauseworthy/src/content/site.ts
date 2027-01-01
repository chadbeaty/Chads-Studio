// The one place for the name, the promises and the switches. Change it here and every page follows.

export const SITE = {
  name: "Pauseworthy",
  tagline: "Ads worth pausing for.",
  description:
    "Pauseworthy makes UGC-style video ads for brands and local businesses. Scripts, casting, editing and captions, with several versions to test.",
  // Set SITE_URL once a real domain is attached. Until then the site asks search engines to stay away.
  url: (process.env.SITE_URL || "https://pauseworthy.vercel.app").replace(/\/$/, ""),
  indexable: Boolean(process.env.SITE_URL),
} as const;

// Owner to confirm. These are proposals written into the copy, not promises anyone has made yet.
export const PROMISE = {
  turnaround: "about a week",
  reply: "two business days",
  freeConcepts: "three",
  adLength: "15 to 30 seconds",
} as const;

export const CTA = {
  primary: { label: "Get Your Free Ad Concepts", href: "/free-ad-concepts" },
  secondary: { label: "Explore Our Work", href: "/work" },
} as const;

export const NAV = [
  { label: "Work", href: "/work" },
  { label: "Industries", href: "/industries" },
  { label: "Pricing", href: "/pricing" },
  { label: "How it works", href: "/#how-it-works" },
] as const;
