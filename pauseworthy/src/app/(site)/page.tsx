import type { Metadata } from "next";
import Link from "next/link";
import { AdPlayer } from "@/components/AdPlayer";
import { Board } from "@/components/Board";
import { Closer } from "@/components/Closer";
import { Fold } from "@/components/Fold";
import { Mixer } from "@/components/Mixer";
import { Month } from "@/components/Month";
import { Schema } from "@/components/Schema";
import { Teaser } from "@/components/Teaser";
import { FAQ } from "@/content/faq";
import { INDUSTRIES } from "@/content/industries";
import { PLANS, adsIn, priceText } from "@/content/pricing";
import { SERVICES } from "@/content/services";
import { CTA, SITE } from "@/content/site";
import { MADE_UP, STUDIES, studyBySlug } from "@/content/studies";
import { MIX, adBySlug } from "@/content/work";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const LEAD = studyBySlug("face-oil")!;
const [audit, , monthly] = PLANS;
const NUMBER: Record<number, string> = { 6: "six", 12: "twelve" };

// The owner asked for a calm home page (January 1, 2027): five parts, and the details stay shut until someone taps one.
// tests/e2e/play.spec.ts keeps it short. New things go on their own page first, and here only as a row.
export default function Home() {
  const count = MIX.openings.length * MIX.middles.length * MIX.closes.length;
  return (
    <>
      <Schema
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Organization", "@id": `${SITE.url}/#org`, name: SITE.name, url: SITE.url, logo: `${SITE.url}/icon.svg`, description: SITE.description },
            { "@type": "WebSite", url: SITE.url, name: SITE.name, publisher: { "@id": `${SITE.url}/#org` } },
            {
              "@type": "Service", name: "Competitor ad research and video ad production", serviceType: "Advertising creative", areaServed: "US", provider: { "@id": `${SITE.url}/#org` },
              offers: PLANS.map((p) => ({ "@type": "Offer", name: p.name, url: `${SITE.url}/pricing`, description: adsIn(p) ? `${adsIn(p)} finished video ads${p.monthly ? " a month" : ""}` : p.forWho, ...(p.price !== null && { priceSpecification: { "@type": "PriceSpecification", priceCurrency: "USD", ...(p.from ? { minPrice: p.price } : { price: p.price }) } }) })),
            },
          ],
        }}
      />

      <section className="hero">
        <div className="wrap">
          <div className="hero-words">
            <h1><span>Your competitors are already testing their ads.</span> <span>We find the patterns and build yours.</span></h1>
            <p>We research the ads running in your industry, find the openings nobody&apos;s using, and make original video ads to help your brand compete and grow.</p>
            <div className="ctas" data-cta>
              <Link href={CTA.primary.href} className="button" data-track="cta-hero">{CTA.primary.label}</Link>
              <Link href={CTA.secondary.href} className="link" data-track="how-hero">{CTA.secondary.label}</Link>
            </div>
          </div>
          <AdPlayer ad={adBySlug(LEAD.slug)!} eager autoPlay sizes="(min-width: 720px) 320px, 64vw" />
        </div>
      </section>

      <section className="clue">
        <div className="wrap">
          <div>
            <h2>Three brands. One idea. Nobody&apos;s turned it off.</h2>
            <p>They&apos;re all showing a face getting better. We&apos;d show the back of the bottle. That&apos;s the ad up top.</p>
            <p>That&apos;s the job. We find what your market keeps repeating, then make you something else.</p>
          </div>
          <Board board={LEAD.board} brief="Before and after ads, still running" title="Skincare ads, by how long they've been up" note={`${MADE_UP} A long run is a clue. It doesn't prove an ad makes money.`}>
            <p><Link href={`/work/${LEAD.slug}`}>See the whole example</Link></p>
          </Board>
        </div>
      </section>

      <section className="more">
        <div className="wrap">
          <div>
            <h2>Same move, other markets.</h2>
            <p>We made up the brands so we could show you all of it: the research, the gap and the ad.</p>
            <Link href="/work" className="button line" data-track="work-more">See all {NUMBER[STUDIES.length] ?? STUDIES.length}</Link>
          </div>
          <ul>{STUDIES.filter((s) => s !== LEAD).slice(0, 3).map((s) => <li key={s.slug}><Teaser study={s} /></li>)}</ul>
        </div>
      </section>

      <section className="folds">
        <div className="wrap">
          <h2>The details, when you want them.</h2>
          <Fold name="What you get" line="Research, ideas and finished ads." track="open-services">
            <dl className="fold-rows">{SERVICES.map((s) => <div key={s.slug}><dt>{s.name}</dt><dd>{s.line}</dd></div>)}</dl>
            <p><Link href="/services">What&apos;s in each one</Link></p>
          </Fold>
          <Fold name={`One idea, ${NUMBER[count] ?? count} ads`} line="Pick an opening and watch the ad change." track="open-mixer">
            <div className="mix"><Mixer /></div>
          </Fold>
          <Fold name="A month with us" line="New ads start landing in week three." track="open-month">
            <Month />
          </Fold>
          <Fold name="What it costs" line={`${priceText(audit)} for the research. ${priceText(monthly)} for new ads.`} track="open-prices">
            <dl className="fold-rows">
              {PLANS.map((p) => <div key={p.slug}><dt>{p.name}</dt><dd><strong>{priceText(p)}</strong> for {adsIn(p) ? `${adsIn(p)} finished ads` : "the research and six ideas"}.</dd></div>)}
            </dl>
            <p><Link href="/pricing">What&apos;s in each package</Link></p>
          </Fold>
          <Fold name="Who it's for" line="Brands already spending on ads." track="open-who">
            <p>Mostly consumer companies doing around $5 million a year or more, or venture-backed, with a real ad budget. If that&apos;s not you yet, we&apos;ll say so and save you the money.</p>
            <ul className="fold-links">{INDUSTRIES.map((i) => <li key={i.slug}><Link href={`/industries/${i.slug}`} data-track={`industry-${i.slug}`}>{i.name}</Link></li>)}</ul>
          </Fold>
          <Fold name="Fair questions" line="Is it free? Is it AI? Do you copy?" track="open-questions">
            <dl className="fold-asks">{FAQ.flatMap((g) => g.items).filter((f) => f.home).map((f) => <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>)}</dl>
            <p>More about <Link href="/how-it-works#questions">the research</Link> and <Link href="/pricing#questions">working together</Link>.</p>
          </Fold>
        </div>
      </section>

      <Closer />
    </>
  );
}
