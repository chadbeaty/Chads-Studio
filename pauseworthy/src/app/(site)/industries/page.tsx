import type { Metadata } from "next";
import Link from "next/link";
import { Closer } from "@/components/Closer";
import { INDUSTRIES } from "@/content/industries";

export const metadata: Metadata = {
  title: "Video ads by industry",
  description: "How we'd open a video ad for home services, dentists, online stores, skincare, fitness, food, restaurants, real estate and software.",
  alternates: { canonical: "/industries" },
};

export default function Industries() {
  return (
    <>
      <section className="page-top wrap split">
        <h1>Industries</h1>
        <p>Every one of these buys differently, so every one gets a different ad. Find yours and see the first lines we&apos;d try.</p>
      </section>
      <section className="wrap">
        <ul className="hooks">
          {INDUSTRIES.map((i) => (
            <li key={i.slug}><Link href={`/industries/${i.slug}`}><span>{i.name}</span><q>{i.hook}</q></Link></li>
          ))}
        </ul>
        <p className="aside">Not on the list? <Link href="/free-ad-concepts">Tell us what you sell</Link> and we&apos;ll write for that.</p>
      </section>
      <Closer />
    </>
  );
}
