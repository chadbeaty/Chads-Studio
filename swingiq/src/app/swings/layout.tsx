import type { Metadata } from "next";

export const metadata: Metadata = { title: "My Swings" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
