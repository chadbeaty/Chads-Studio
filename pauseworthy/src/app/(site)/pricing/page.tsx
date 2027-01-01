import type { Metadata } from "next";
import { Closer } from "@/components/Closer";
import { Faq } from "@/components/Faq";
import { Plans } from "@/components/Plans";
import { FAQ } from "@/content/faq";
import { PLANS, money } from "@/content/pricing";
import { PROMISE } from "@/content/site";

const [test, growth, perf] = PLANS;
export const metadata: Metadata = {
  title: "UGC video ad pricing",
  description: `${test.ads} UGC-style video ads for ${money(test.price)}, ${growth.ads} a month for ${money(growth.price)}, or ${perf.ads} a month for ${money(perf.price)}. Scripts, editing and captions included.`,
  alternates: { canonical: "/pricing" },
};

const COUNTS = [
  ["What counts as one ad", `One finished video, ${PROMISE.adLength}, sized for the platform you pick. A new opening on the same video counts as another ad.`],
  ["What a round of changes covers", "Words, captions, pacing, music, or a shot that isn't right. A brand-new idea is a new ad."],
  ["What's not included", "Your ad spend, and running the campaigns. We make the ads. You or your ad person puts them live."],
];

export default function Pricing() {
  return (
    <>
      <section className="page-top wrap split">
        <h1>Pricing</h1>
        <p>Every bar is one finished ad. Pick how many you want. You&apos;ll see the ideas and scripts before we make anything.</p>
      </section>
      <section className="wrap price-page"><Plans level="h2" /></section>
      <section className="make">
        <div className="wrap side">
          <h2>The small print, in regular print</h2>
          <dl>{COUNTS.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        </div>
      </section>
      <section className="asks">
        <div className="wrap side">
          <h2>Before you pay</h2>
          <Faq groups={FAQ.filter((g) => g.group !== "The videos")} />
        </div>
      </section>
      <Closer title="Not sure which one? Start with the free ideas." />
    </>
  );
}
