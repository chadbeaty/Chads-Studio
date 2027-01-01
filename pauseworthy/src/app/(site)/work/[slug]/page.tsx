import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdPlayer } from "@/components/AdPlayer";
import { Board } from "@/components/Board";
import { Closer } from "@/components/Closer";
import { Schema } from "@/components/Schema";
import { SITE } from "@/content/site";
import { MADE_UP, STUDIES, studyBySlug } from "@/content/studies";
import { adBySlug } from "@/content/work";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => STUDIES.map(({ slug }) => ({ slug }));

const lower = (s: string) => s[0].toLowerCase() + s.slice(1);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = studyBySlug((await params).slug);
  return s ? { title: `${s.category} ad example: ${adBySlug(s.slug)!.title.toLowerCase()}`, description: `A worked example for ${lower(s.category)} brands. Most of the market: ${lower(s.they)} We'd ${lower(s.us)} See the research, the gap and the ad.`, alternates: { canonical: `/work/${s.slug}` } } : {};
}

export default async function StudyPage({ params }: Props) {
  const s = studyBySlug((await params).slug);
  if (!s) notFound();
  const ad = adBySlug(s.slug)!;
  const next = STUDIES[(STUDIES.indexOf(s) + 1) % STUDIES.length];
  return (
    <>
      <Schema data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Work", "/work"], [ad.title, `/work/${s.slug}`]].map(([name, p], n) => ({ "@type": "ListItem", position: n + 1, name, item: SITE.url + p })) }} />
      <section className="study wrap">
        <header>
          <p className="crumb"><Link href="/work">Work</Link></p>
          <h1>They {lower(s.they)} We&apos;d {lower(s.us)}</h1>
        </header>
        <aside>
          <AdPlayer ad={ad} eager autoPlay sizes="(min-width: 900px) 340px, 74vw" />
          <p className="quiet">Concept for a made-up brand. It&apos;s cut from a still to show the idea, the order and the words. It isn&apos;t client work, and it hasn&apos;t run anywhere.</p>
        </aside>
        <div className="study-body">
          <section>
            <h2>The client</h2>
            <p>{s.client} The product: {lower(s.product)}</p>
          </section>
          <section>
            <h2>What the competition keeps running</h2>
            <Board board={s.board} title="Eight ads, sorted by how long they've been up" note={MADE_UP} />
            <ul className="seen">{s.seen.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
          <section>
            <h2>The gap</h2>
            <p className="gap">{s.gap}</p>
          </section>
          <section>
            <h2>Our idea</h2>
            <p>{s.idea}</p>
            <p>{s.why}</p>
            <h3>Three ways to open it</h3>
            <ul className="lines">{s.openings.map((o) => <li key={o}><q>{o}</q></li>)}</ul>
          </section>
          <p className="aside">Next: <Link href={`/work/${next.slug}`}>{next.category.toLowerCase()}</Link>. Or see how we&apos;d work in <Link href={`/industries/${ad.industrySlug}`}>{s.category.toLowerCase()}</Link>.</p>
        </div>
      </section>
      <Closer title="Now picture your competitors on that list." />
    </>
  );
}
