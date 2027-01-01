import Link from "next/link";
import { CTA, NAV, SITE } from "@/content/site";
import { Mark } from "./Mark";
import { Menu } from "./Menu";

export function Header() {
  return (
    <header className="top">
      <a className="skip" href="#main">Skip to the page</a>
      <Link href="/" className="logo" aria-label={`${SITE.name}, home`}>
        <Mark />
        {SITE.name}
      </Link>
      <nav className="top-links" aria-label="Main">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href}>{n.label}</Link>
        ))}
      </nav>
      <Link href={CTA.primary.href} className="button small" data-track="cta-header">{CTA.primary.label}</Link>
      <Menu />
    </header>
  );
}
