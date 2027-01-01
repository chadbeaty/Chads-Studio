import type { Metadata } from "next";
import Link from "next/link";
import { AdPlayer } from "@/components/AdPlayer";
import { Board } from "@/components/Board";
import { Closer } from "@/components/Closer";
import { Examples } from "@/components/Examples";
import { Faq } from "@/components/Faq";
import { Mixer } from "@/components/Mixer";
import { Month } from "@/components/Month";
import { Plans } from "@/components/Plans";
import { Schema } from "@/components/Schema";
import { FAQ } from "@/content/faq";
import { INDUSTRIES } from "@/content/industries";
import { PLANS, adsIn } from "@/content/pricing";
import { CANT_SEE, CAN_SEE, SERVICES } from "@/content/services";
import { CTA, PROMISE, SITE } from "@/content/site";
import { MADE_UP, studyBySlug } from "@/content/studies";
import { MIX, adBySlug } from "@/content/work";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const LEAD = studyBySlug("face-oil")!;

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
            { "@type": "FAQPage", mainEntity: FAQ.flatMap((g) => g.items).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
          ],
        }}
      />

      <section className="hero">
        <div className="wrap">
          <h1><span>Your competitors are already testing their ads.</span> <span>We find the patterns and build yours.</span></h1>
          <div className="hero-words">
            <p>We research the ads running in your industry, find the openings nobody&apos;s using, and make original video ads to help your brand compete and grow.</p>
            <div className="ctas" data-cta>
              <Link href={CTA.primary.href} className="button" data-track="cta-hero">{CTA.primary.label}</Link>
              <Link href={CTA.secondary.href} className="link" data-track="how-hero">{CTA.secondary.label}</Link>
            </div>
          </div>
          <Board board={LEAD.board} title="Nobody's paused these." note={MADE_UP} />
          <div className="hero-ours">
            <AdPlayer ad={adBySlug(LEAD.slug)!} eager autoPlay sizes="(min-width: 1100px) 290px, (min-width: 720px) 34vw, 74vw" />
            <p><strong>What we&apos;d run instead.</strong> <Link href={`/work/${LEAD.slug}`}>See why</Link></p>
          </div>
        </div>
      </section>

      <section className="tells">
        <div className="wrap">
          <div className="split">
            <h2>An ad that&apos;s still running is a clue, not a result.</h2>
            <p>Turning an ad off takes one click. So when a brand leaves one up for months, and two more are running the same idea, we want to know why. That&apos;s where we start.</p>
          </div>
          <div className="two">
            <div>
              <h3>What anyone can see</h3>
              <ul>{CAN_SEE.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
            <div>
              <h3>What nobody outside can</h3>
              <ul>{CANT_SEE.map((x) => <li key={x}>{x}</li>)}</ul>
              <p>So we&apos;ll never tell you a competitor&apos;s ad is making money. We&apos;ll tell you how long it&apos;s been up, who else is doing it, and what we&apos;d do about it.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="strip">
        <div className="wrap split">
          <h2>Six markets. Six ways around them.</h2>
          <p>We made up the brands so we could show you everything: what the competition keeps running, the gap we&apos;d go for, and the ad.</p>
        </div>
        <ul className="reel" tabIndex={0} aria-label="Worked examples. Scroll sideways for more.">
          <Examples sizes="(min-width: 900px) 270px, 62vw" />
        </ul>
        <p className="wrap"><Link href="/work" className="button line" data-track="work-strip">See all six, start to finish</Link></p>
      </section>

      <section className="make">
        <div className="wrap side">
          <div>
            <h2>What we do</h2>
            <p className="aside"><Link href="/services">What&apos;s in each one</Link></p>
          </div>
          <dl>{SERVICES.map((s) => <div key={s.slug}><dt>{s.name}</dt><dd>{s.line} {s.get}</dd></div>)}</dl>
        </div>
      </section>

      <section className="mix">
        <div className="wrap">
          <div className="split">
            <h2>One idea. {count === 12 ? "Twelve" : count} ads to test.</h2>
            <p>Nobody knows which first line will hold people. So we don&apos;t bet on one. Pick an opening, a middle and an ask, and watch the ad change.</p>
          </div>
          <Mixer />
        </div>
      </section>

      <section className="how">
        <div className="wrap">
          <div className="split">
            <h2>A month with us</h2>
            <p>It overlaps on purpose. New ads are landing while the next ideas are getting written, so you&apos;re not stuck running last spring&apos;s.</p>
          </div>
          <Month />
        </div>
      </section>

      <section className="who">
        <div className="wrap">
          <div className="split">
            <h2>For brands already spending.</h2>
            <p>Mostly consumer companies doing around $5 million a year or more, or venture-backed, with a real ad budget. If that&apos;s not you yet, we&apos;ll say so and save you the money. Here&apos;s where we&apos;d start in each market.</p>
          </div>
          <ul className="hooks">
            {INDUSTRIES.map((i) => (
              <li key={i.slug}>
                <Link href={`/industries/${i.slug}`} data-track={`industry-${i.slug}`}>
                  <span>{i.name}</span>
                  <q>{i.hook}</q>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="price" id="pricing">
        <div className="wrap">
          <div className="split">
            <h2>Count the bars. That&apos;s what you get.</h2>
            <p>Every bar is one finished ad, {PROMISE.adLength} long. Bars that touch share an idea and open differently. What you spend to run them goes to the platform, not to us.</p>
          </div>
          <Plans />
        </div>
      </section>

      <section className="asks" id="questions">
        <div className="wrap side">
          <h2>Fair questions</h2>
          <Faq />
        </div>
      </section>

      <Closer />
    </>
  );
}
