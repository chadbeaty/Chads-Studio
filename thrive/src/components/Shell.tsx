"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Today", icon: <path d="M5 19V9l7-5 7 5v10M10 19v-5h4v5" /> },
  { href: "/roadmap", label: "Roadmap", icon: <path d="M6 20V4M6 7h6M6 12h9M6 17h5" /> },
  { href: "/progress", label: "Progress", icon: <path d="M5 18l4-5 4 3 6-8M5 21h14" /> },
];

/** App frame: a quiet header, the page, and the three-tab bar. Family settings live behind the header link. */
export function Shell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  const path = usePathname();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="safe-top sticky top-0 z-20 bg-plaster/95 backdrop-saturate-150">
        <div className={`mx-auto flex h-12 items-center justify-between px-5 ${wide ? "max-w-3xl" : "max-w-xl"}`}>
          <Link href="/" className="flex items-center gap-2 font-serif text-[1.15rem] font-semibold tracking-tight" aria-label="Thrive, today">
            <span aria-hidden className="trim inline-block h-6 w-[7px] rounded-[1px]" />
            Thrive
          </Link>
          <Link href="/family" className="tap -mr-2 flex items-center gap-1.5 px-2 text-[0.95rem] text-lead" aria-current={path.startsWith("/family") ? "page" : undefined}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden>
              <circle cx="9" cy="8" r="3" />
              <circle cx="17" cy="10" r="2.3" />
              <path d="M3.5 19c.8-3.4 3-5 5.5-5s4.7 1.6 5.5 5M14.5 15.2c.7-.5 1.6-.8 2.5-.8 2 0 3.5 1.3 4 4" />
            </svg>
            Family
          </Link>
        </div>
      </header>
      <main className={`mx-auto w-full flex-1 px-5 pb-28 ${wide ? "max-w-3xl" : "max-w-xl"}`}>{children}</main>
      <nav aria-label="Main" className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-paper/95">
        <ul className="mx-auto grid max-w-xl grid-cols-3">
          {TABS.map((t) => {
            const active = t.href === "/" ? path === "/" || path.startsWith("/activity") : path.startsWith(t.href);
            return (
              <li key={t.href}>
                <Link href={t.href} aria-current={active ? "page" : undefined} className={`flex h-[58px] flex-col items-center justify-center gap-0.5 text-[0.78rem] font-medium ${active ? "text-graphite" : "text-dust"}`}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2 : 1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    {t.icon}
                  </svg>
                  {t.label}
                  <span aria-hidden className={`mt-0.5 h-[2px] w-5 rounded-full ${active ? "bg-trim" : "bg-transparent"}`} />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

/** Simple page header for inner screens. */
export function PageHead({ title, kicker, children }: { title: string; kicker?: string; children?: React.ReactNode }) {
  return (
    <div className="pt-4 pb-5">
      {kicker && <p className="t-meta mb-1">{kicker}</p>}
      <h1 className="t-display">{title}</h1>
      {children}
    </div>
  );
}
