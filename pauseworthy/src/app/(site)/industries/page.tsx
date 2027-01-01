import type { Metadata } from "next";
import Link from "next/link";
import { Closer } from "@/components/Closer";
import { INDUSTRIES } from "@/content/industries";
import { CTA } from "@/content/site";

export const metadata: Metadata = {
  title: "Industries we make ads for",
  description: "How we'd research and open a video ad in skincare, wellness, food and drink, fitness, home, consumer tech, SaaS and professional services.",
  alternates: { canonical: "/industries" },
};

export default function Industries() {
  return (
    <>
      <section className="page-top wrap split">
        <h1>Every market has its own worn-out ad.</h1>
        <p>We start by finding yours. We&apos;re built for consumer brands first, and the research runs the same way for software and services. Here&apos;s the first line we&apos;d try in each.</p>
      </section>
      <section className="wrap">
        <ul className="hooks">
          {INDUSTRIES.map((i) => (
            <li key={i.slug}><Link href={`/industries/${i.slug}`}><span>{i.name}</span><q>{i.hook}</q></Link></li>
          ))}
        </ul>
        <p className="aside">Not on the list? <Link href={CTA.primary.href}>Tell us what you sell</Link>. If you&apos;ve got competitors running ads, we can study them.</p>
      </section>
      <Closer />
    </>
  );
}
