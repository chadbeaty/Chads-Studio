import Link from "next/link";
import { INDUSTRIES } from "@/content/industries";
import { CTA, NAV, SITE } from "@/content/site";
import { Mark } from "./Mark";

export function Footer() {
  return (
    <footer className="foot">
      <div className="foot-in">
        <p className="foot-name"><Mark />{SITE.name}</p>
        <nav aria-label="Industries">
          <h2>Who we make ads for</h2>
          <ul>{INDUSTRIES.map((i) => <li key={i.slug}><Link href={`/industries/${i.slug}`}>{i.name}</Link></li>)}</ul>
        </nav>
        <nav aria-label="The rest">
          <h2>The rest</h2>
          <ul>
            {NAV.map((n) => <li key={n.href}><Link href={n.href}>{n.label}</Link></li>)}
            <li><Link href={CTA.primary.href}>Free competitor ad analysis</Link></li>
            <li><Link href="/standards">Our standards</Link></li>
            <li><Link href="/privacy">Privacy</Link></li>
          </ul>
        </nav>
        <p className="foot-note">Ads marked Concept are our own work for companies we made up. So are the competitors around them. They aren&apos;t clients, and nobody paid for them.</p>
      </div>
    </footer>
  );
}
