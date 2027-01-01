import Link from "next/link";
import { CTA, PROMISE } from "@/content/site";

export function Closer({ title = "Ready for better advertising creative?" }: { title?: string }) {
  return (
    <section className="closer">
      <div className="wrap">
        <h2>{title}</h2>
        <div>
          <p>Tell us what you sell. We&apos;ll write {PROMISE.freeConcepts} ad ideas for it and send them over, free. Use them with us or without us.</p>
          <p data-cta><Link href={CTA.primary.href} className="button" data-track="cta-closer">{CTA.primary.label}</Link></p>
        </div>
      </div>
    </section>
  );
}
