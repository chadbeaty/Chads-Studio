import Link from "next/link";
import { CTA, PROMISE } from "@/content/site";

export function Closer({ title = "Find out what your competitors keep running.", track = "cta-closer" }: { title?: string; track?: string }) {
  return (
    <section className="closer">
      <div className="wrap">
        <h2>{title}</h2>
        <div>
          <p>We&apos;ll go through their ads, show you the pattern, and send {PROMISE.concepts} ideas of our own. It&apos;s free. We read every request and take the ones that fit.</p>
          <p data-cta><Link href={CTA.primary.href} className="button" data-track={track}>{CTA.primary.label}</Link></p>
        </div>
      </div>
    </section>
  );
}
