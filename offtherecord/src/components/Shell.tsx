"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Glyph, Wordmark } from "./Art";
import { Tally } from "./ui";

const NAV = [
  { href: "/", label: "Home", glyph: "home" },
  { href: "/play", label: "Play", glyph: "play" },
  { href: "/create", label: "Create", glyph: "create" },
  { href: "/community", label: "Community", glyph: "community" },
  { href: "/profile", label: "Profile", glyph: "profile" },
] as const;

/** Page frame: slim top bar and the five-tab bottom navigation (a side rail on wide screens). */
export function Shell({ children, bare = false }: { children: ReactNode; bare?: boolean }) {
  const path = usePathname();
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <div className="min-h-dvh pb-[calc(4.6rem+var(--safe-b))] md:pb-0 md:pl-24">
      {!bare && (
        <header className="sticky top-0 z-30 border-b border-line/60 bg-black/85 pt-[var(--safe-t)] backdrop-blur-none">
          <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
            <Link href="/" aria-label="Off the Record, home">
              <Wordmark size="sm" />
            </Link>
            <Tally on label="ON AIR" />
          </div>
        </header>
      )}
      <main className="mx-auto max-w-3xl px-4">{children}</main>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-soot pb-[var(--safe-b)] md:inset-y-0 md:left-0 md:right-auto md:w-24 md:border-r md:border-t-0 md:pb-0">
        <ul className="mx-auto flex max-w-3xl justify-around md:mt-24 md:flex-col md:gap-2">
          {NAV.map((n) => (
            <li key={n.href}>
              <Link
                href={n.href}
                aria-current={active(n.href) ? "page" : undefined}
                className={`flex min-h-[3.6rem] min-w-[3.6rem] flex-col items-center justify-center gap-0.5 px-2 text-[0.66rem] font-semibold tracking-wide transition ${active(n.href) ? "text-paper" : "text-dim hover:text-paper-2"}`}
              >
                <span className="relative">
                  <Glyph name={n.glyph} />
                  {active(n.href) && <span className="absolute -right-1.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-tally shadow-[0_0_8px_rgb(255_58_46/0.9)]" />}
                </span>
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
