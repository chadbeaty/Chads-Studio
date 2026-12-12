"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { TagMark } from "./Icon";
import { useWorkspace, setWorkspace, useHydrated } from "@/lib/store";
import { emptyWorkspace } from "@/lib/types";

const NAV = [
  { href: "/", label: "Today", icon: "today" },
  { href: "/products", label: "Products", icon: "products" },
  { href: "/sourcing", label: "Sourcing", icon: "sourcing" },
  { href: "/studio", label: "Studio", icon: "studio" },
  { href: "/numbers", label: "Numbers", icon: "numbers" },
  { href: "/settings", label: "Settings", icon: "settings" },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const w = useWorkspace();
  const hydrated = useHydrated();
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <>
      <header className="ruler">
        <Link href="/" className="wordmark">
          <TagMark /> Sample Room
        </Link>
        <span className="ruler-note">One proven product · many niche versions · organic first</span>
        <Link href="/settings" className="ruler-gear" aria-label="Settings">
          <Icon name="settings" size={22} />
        </Link>
      </header>
      {hydrated && w.sample && (
        <div className="banner" role="status">
          <b>You&apos;re looking at example data.</b> Suppliers, numbers and results are made up.
          <button className="link" onClick={() => setWorkspace(emptyWorkspace())}>
            Clear it and start fresh
          </button>
        </div>
      )}
      <div className="frame">
        <nav className="tray" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined}>
              <Icon name={n.icon} /> {n.label}
            </Link>
          ))}
          <div className="tray-foot">Your workspace is saved in this browser. Download a backup in Settings.</div>
        </nav>
        <main className="main">{children}</main>
      </div>
      <nav className="dock" aria-label="Main">
        {NAV.filter((n) => n.href !== "/settings").map((n) => (
          <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined}>
            <Icon name={n.icon} size={22} />
            {n.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
