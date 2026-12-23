import Link from "next/link";
import { SITE } from "@/brand/site";
import { HomeLink } from "@/components/HomeLink";
import { GapMark, LockupH } from "@/components/Logo";

/** The public bat pages: site header and footer instead of the app's bars (AppShell steps aside for this path). */
export default function BatsSiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-optic focus:px-3 focus:py-2 focus:text-optic-ink">
        Skip to content
      </a>
      <header className="border-b border-white/[0.07] bg-[#0e0f11] pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex min-h-16 max-w-[77.5rem] items-center justify-between gap-4 px-4 md:px-8 xl:px-14">
          <HomeLink className="flex min-h-11 items-center" aria-label="Gapper home">
            <LockupH height={26} />
          </HomeLink>
          <nav aria-label="Site" className="flex items-center gap-5">
            <Link href="/bats" className="inline-flex min-h-11 items-center text-[15px] font-bold text-chalk hover:text-optic">
              My bats
            </Link>
            <Link href="/start" className="btn-label press hidden min-h-11 items-center rounded-lg bg-optic px-4 text-[13px] text-optic-ink hover:bg-optic-2 sm:inline-flex">
              {SITE.cta}
            </Link>
          </nav>
        </div>
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[77.5rem] flex-wrap items-center gap-x-6 gap-y-3 px-4 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-8 text-[14px] text-chalk-3 md:px-8 xl:px-14">
          <GapMark size={40} />
          <p>
            {SITE.name}. <span className="text-optic">{SITE.secondaryTitle}</span> {SITE.platformShort}
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 md:ml-auto">
            <Link href="/slowpitch-bats" className="inline-flex min-h-11 items-center hover:text-chalk">Slowpitch bats</Link>
            {/* The sample report is a static page outside the app router. */}
            <a href="/sample" className="inline-flex min-h-11 items-center hover:text-chalk">Sample report</a>
            <Link href="/how-it-works" className="inline-flex min-h-11 items-center hover:text-chalk">How Gapper measures</Link>
            <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-chalk">Privacy</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
