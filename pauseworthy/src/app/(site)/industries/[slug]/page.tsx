import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdPlayer } from "@/components/AdPlayer";
import { Closer } from "@/components/Closer";
import { Schema } from "@/components/Schema";
import { INDUSTRIES, industryBySlug } from "@/content/industries";
import { CTA, SITE } from "@/content/site";
import { studyBySlug } from "@/content/studies";
import { adBySlug } from "@/content/work";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => INDUSTRIES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i = industryBySlug((await params).slug);
  return i ? { title: i.metaTitle, description: i.metaDescription, alternates: { canonical: `/industries/${i.slug}` } } : {};
}

export default async function IndustryPage({ params }: Props) {
  const i = industryBySlug((await params).slug);
  if (!i) notFound();
  const ads = i.ads.map((s) => adBySlug(s)!);
  const study = studyBySlug(i.ads[0]);
  const ask = `${CTA.primary.href}?industry=${i.slug}`;
  return (
    <>
      <Schema
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "BreadcrumbList", itemListElement: [["Industries", "/industries"], [i.name, `/industries/${i.slug}`]].map(([name, p], n) => ({ "@type": "ListItem", position: n + 1, name, item: SITE.url + p })) },
            { "@type": "Service", name: i.metaTitle, serviceType: "Advertising creative", description: i.metaDescription, areaServed: "US", audience: { "@type": "BusinessAudience", name: i.name }, provider: { "@type": "Organization", name: SITE.name, url: SITE.url } },
          ],
        }}
      />
      <section className="wrap trade-top">
        <div>
          <p className="crumb"><Link href="/industries">Industries</Link></p>
          <h1>{i.headline}</h1>
          <p>{i.intro}</p>
          <div className="ctas" data-cta>
            <Link href={ask} className="button" data-track={`cta-${i.slug}`}>{CTA.primary.label}</Link>
            <Link href={study ? `/work/${study.slug}` : "/how-it-works"} className="link">{study ? "See a full example" : CTA.secondary.label}</Link>
          </div>
        </div>
        <div className="trade-ads" data-n={Math.min(ads.length, 2)}>
          {ads.slice(0, 2).map((ad, n) => <AdPlayer key={ad.slug} ad={ad} eager sizes="(min-width: 900px) 320px, 74vw" autoPlay={n === 0} />)}
        </div>
      </section>
      <section className="trade-hard">
        <div className="wrap side">
          <h2>{i.hard.title}</h2>
          <div>
            <p>{i.hard.text}</p>
            {study && <p>In <Link href={`/work/${study.slug}`}>our worked example</Link>, competitors {study.they[0].toLowerCase() + study.they.slice(1).replace(/\.$/, "")}. So we {study.us[0].toLowerCase() + study.us.slice(1)}</p>}
          </div>
        </div>
      </section>
      <section className="trade-ideas">
        <div className="wrap">
          <h2>{`Three openings we'd try for ${i.noun}`}</h2>
          <ul>
            {i.ideas.map((x) => (
              <li key={x.opening}>
                <q>{x.opening}</q>
                <p><strong>{x.format}.</strong> {x.why}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="trade-send">
        <div className="wrap two">
          <div>
            <h2>What we&apos;d look at first</h2>
            <ul>{i.look.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
          <div>
            <h2>What we&apos;re careful about</h2>
            <p>{i.careful}</p>
          </div>
        </div>
        <p className="wrap aside">
          Close to what you do? See {i.related.map((r, n) => <span key={r}>{n > 0 && " and "}<Link href={`/industries/${r}`}>{industryBySlug(r)!.name.toLowerCase()}</Link></span>)}.
        </p>
      </section>
      <Closer title={`What are other ${i.noun} running right now?`} />
    </>
  );
}
