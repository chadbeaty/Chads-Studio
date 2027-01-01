import type { Metadata } from "next";
import Link from "next/link";
import { AdPlayer } from "@/components/AdPlayer";
import { Closer } from "@/components/Closer";
import { Faq } from "@/components/Faq";
import { HeroPause } from "@/components/HeroPause";
import { Mixer } from "@/components/Mixer";
import { Plans } from "@/components/Plans";
import { Schema } from "@/components/Schema";
import { FAQ } from "@/content/faq";
import { INDUSTRIES } from "@/content/industries";
import { PLANS } from "@/content/pricing";
import { CTA, PROMISE, SITE } from "@/content/site";
import { HERO_ADS, MIX, adBySlug } from "@/content/work";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const STRIP = ["face-oil", "friday-takeout", "kettlebell", "receipt-app", "dental-visit", "open-house"];

const MAKE = [
  ["UGC-style video ads", "Looks like a person, not a commercial. That's why people give it a second."],
  ["Product demonstrations", "One thing your product does, up close, before they can scroll."],
  ["AI spokesperson ads", "Someone on camera saying your line, without booking a studio. Always labelled as AI."],
  ["Social media ads", "Sized and captioned for Meta, TikTok and YouTube. They work with the sound off."],
  ["Several versions of each ad", "New first line, same ad. You learn what's working instead of guessing."],
  ["Monthly packages", "New ads on a schedule, so you're never running last spring's."],
];

// Where each clip sits on the track, in percent.
const STEPS = [
  { from: 0, to: 17, name: "You tell us", when: "Day one", text: "Your product or service, who buys it, and anything you've already tried." },
  { from: 17, to: 42, name: "We write", when: "Next", text: "You get the ideas and scripts first. Change what you want. Nothing gets made until you say yes." },
  { from: 42, to: 76, name: "We make them", when: `Plan on ${PROMISE.turnaround}`, text: "Casting, footage, editing, captions. A person checks every ad before you see it." },
  { from: 76, to: 100, name: "You run them", when: "Then we go again", text: "Tell us what worked. The next batch starts from there." },
];

const SWAPS = [
  ["Mailing your product to five creators", "Send us photos once"],
  ["Waiting to see who films it", `Finished ads in ${PROMISE.turnaround}`],
  ["Paying again to change the first line", "New openings cut from the same ad"],
  ["Wondering what to make next month", "A content plan with every monthly package"],
  ["Finding the typo after it's live", "A person checks every ad first"],
];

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
              "@type": "Service", name: "UGC-style video ad production", serviceType: "Video ad production", areaServed: "US", provider: { "@id": `${SITE.url}/#org` },
              offers: PLANS.map((p) => ({ "@type": "Offer", name: p.name, price: p.price, priceCurrency: "USD", url: `${SITE.url}/pricing`, description: `${p.ads} UGC-style video ads${p.monthly ? " a month" : ""}` })),
            },
            { "@type": "FAQPage", mainEntity: FAQ.flatMap((g) => g.items).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
          ],
        }}
      />

      <section className="hero">
        <div className="wrap">
          <div className="hero-words">
            <h1>Ads worth pausing for.</h1>
            <p>We make UGC-style video ads for brands and local businesses. We write them, cast them, edit them, and give you a few versions to test.</p>
            <div className="ctas" data-cta>
              <Link href={CTA.primary.href} className="button" data-track="cta-hero">{CTA.primary.label}</Link>
              <Link href={CTA.secondary.href} className="link" data-track="work-hero">{CTA.secondary.label}</Link>
            </div>
          </div>
          <HeroPause ads={HERO_ADS.map((s) => adBySlug(s)!)} />
        </div>
      </section>

      <section className="strip">
        <div className="wrap split">
          <h2>Would you stop for these?</h2>
          <p>We made up the businesses. The ideas are real, and so is the way we&apos;d make them. Press play on any of them.</p>
        </div>
        <ul className="reel" tabIndex={0} aria-label="Concept ads. Scroll sideways for more.">
          {STRIP.map((s) => {
            const ad = adBySlug(s)!;
            return (
              <li key={s}>
                <AdPlayer ad={ad} sizes="(min-width: 900px) 270px, 58vw" />
                <h3><Link href={`/work#${ad.slug}`}>{ad.title}</Link></h3>
                <p>{ad.angle}</p>
              </li>
            );
          })}
        </ul>
        <p className="wrap"><Link href={CTA.secondary.href} className="button line" data-track="work-strip">{CTA.secondary.label}</Link></p>
      </section>

      <section className="mix">
        <div className="wrap">
          <div className="split">
            <h2>Same ad. Different opening.</h2>
            <p>Most ads lose people in the first line. So we don&apos;t bet on one. Pick an opening, a middle and an ask, and watch it change. This one script makes {count} different ads.</p>
          </div>
          <Mixer />
        </div>
      </section>

      <section className="make">
        <div className="wrap side">
          <h2>What we make</h2>
          <dl>
            {MAKE.map(([name, text]) => (
              <div key={name}><dt>{name}</dt><dd>{text}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      <section className="how" id="how-it-works">
        <div className="wrap">
          <h2>You do the first part. <br />It takes three minutes.</h2>
          <ol className="tracks">
            {STEPS.map((s) => (
              <li key={s.name} style={{ "--from": s.from, "--to": s.to } as React.CSSProperties}>
                <h3>{s.name}</h3>
                <div>
                  <p className="tracks-when">{s.when}</p>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="who">
        <div className="wrap">
          <div className="split">
            <h2>What&apos;s the first line for your business?</h2>
            <p>A roofer and a skincare brand shouldn&apos;t get the same ad. Here&apos;s where we&apos;d start with each.</p>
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
            <p>Every bar is one finished ad, {PROMISE.adLength} long. What you spend to run them is separate, and it goes to the platform, not to us.</p>
          </div>
          <Plans />
        </div>
      </section>

      <section className="swap">
        <div className="wrap side">
          <h2>What you get to stop doing</h2>
          <table>
            <thead className="sr"><tr><th scope="col">Doing it the usual way</th><th scope="col">With us</th></tr></thead>
            <tbody>{SWAPS.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
          </table>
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
