import type { Metadata } from "next";
import { Closer } from "@/components/Closer";
import { Faq } from "@/components/Faq";
import { Plans } from "@/components/Plans";
import { Schema } from "@/components/Schema";
import { FAQ, faqSchema } from "@/content/faq";
import { PLANS, adsIn, money, priceText } from "@/content/pricing";
import { PROMISE } from "@/content/site";

const [audit, pilot, monthly] = PLANS;
export const metadata: Metadata = {
  title: "Pricing for ad research and video ads",
  description: `A competitor ad audit is ${priceText(audit)}. A pilot with ${adsIn(pilot)} finished video ads is ${priceText(pilot)}. Monthly creative starts at ${monthly.price === null ? "a price we set with you" : money(monthly.price)}.`,
  alternates: { canonical: "/pricing" },
};

const ASKED = FAQ.filter((g) => g.group !== "The research");

const COUNTS = [
  ["What counts as one ad", `One finished video, ${PROMISE.adLength}, sized for the platforms you run on. A new opening on the same video counts as another ad, because that's how you'll test it.`],
  ["What a round of changes covers", "Words, captions, pacing, music, or a shot that isn't right. A brand-new idea is a new ad."],
  ["Real creators", "When an idea needs one, their fee is on top, at cost. You see it and say yes before we book anyone."],
  ["What's not included", "Your ad spend, and running the campaigns. We make the ads. Your media team or agency puts them live."],
];

export default function Pricing() {
  return (
    <>
      <Schema data={faqSchema(ASKED)} />
      <section className="page-top wrap split">
        <h1>What it costs</h1>
        <p>Every bar is one finished ad. You see the research, the ideas and the scripts before we make anything. Start small. The pilot is there so nobody has to take our word for it.</p>
      </section>
      <section className="wrap price-page"><Plans level="h2" /></section>
      <section className="make">
        <div className="wrap side">
          <h2>The small print, in regular print</h2>
          <dl>{COUNTS.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        </div>
      </section>
      <section className="asks" id="questions">
        <div className="wrap side">
          <h2>Before you pay</h2>
          <Faq groups={ASKED} />
        </div>
      </section>
      <Closer title="Start with the free one." />
    </>
  );
}
