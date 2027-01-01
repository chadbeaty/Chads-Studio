import Link from "next/link";
import { INDUSTRIES } from "@/content/industries";
import { SITE } from "@/content/site";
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
        <nav aria-label="Company">
          <h2>The rest</h2>
          <ul>
            <li><Link href="/work">Work</Link></li>
            <li><Link href="/pricing">Pricing</Link></li>
            <li><Link href="/free-ad-concepts">Free ad concepts</Link></li>
            <li><Link href="/how-we-use-ai">How we use AI</Link></li>
            <li><Link href="/privacy">Privacy</Link></li>
          </ul>
        </nav>
        <p className="foot-note">Ads marked Concept are our own work for businesses we made up. They aren&apos;t clients, and nobody paid for them.</p>
      </div>
    </footer>
  );
}
