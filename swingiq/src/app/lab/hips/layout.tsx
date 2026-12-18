import type { Metadata } from "next";

export const metadata: Metadata = { title: "Hip turn lab", robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
