import type { Metadata } from "next";

// Hidden test pages (not linked anywhere, kept out of search): the hip-turn prototype and its belt-phone check.
export const metadata: Metadata = { title: "Lab", robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
