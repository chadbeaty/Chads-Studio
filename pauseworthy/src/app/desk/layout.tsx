import type { Metadata } from "next";

export const metadata: Metadata = { title: "Leads", robots: { index: false, follow: false } };
export default function DeskLayout({ children }: { children: React.ReactNode }) {
  return <main id="main" className="desk wrap">{children}</main>;
}
