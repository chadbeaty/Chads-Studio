import type { Metadata } from "next";
import { LeadForm } from "@/components/LeadForm";
import { PROMISE } from "@/content/site";

export const metadata: Metadata = {
  title: "Free competitor ad analysis",
  description: "We'll go through your competitors' live ads, show you what they keep running, and send three original ad ideas for your brand. Free, for companies that fit.",
  alternates: { canonical: "/free-competitor-ad-analysis" },
};

const GET = [
  ["Your competitors", "The brands going after the same buyer, including any you tell us to watch."],
  ["Their long-running ads", "Real examples, with a link to each one and how long it's been up."],
  ["What keeps coming back", "The hooks, offers and formats that more than one of them is using."],
  ["Three ideas of our own", "Original concepts for your product. The opening, the shot, the ask, and why."],
  ["Maybe a short sample ad", "We make one for a few brands where we think the fit is strong. We'll tell you if that's you."],
];

export default function FreeAnalysis() {
  return (
    <section className="ask">
      <div className="wrap">
        <div className="ask-words">
          <h1>Get your free competitor ad analysis</h1>
          <p>Tell us who you are and what you sell. We&apos;ll write back within {PROMISE.reply} to say if it&apos;s a fit. If it is, you&apos;ll have the analysis in {PROMISE.analysis}.</p>
          <div className="sample">
            <h2>What&apos;s in it</h2>
            <dl>{GET.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
          </div>
          <p className="quiet">We do a limited number, because a person does the work. It&apos;s best for brands doing around $5 million a year or more, or venture-backed, that already run ads. The ideas and any sample are concepts. We don&apos;t promise results, and we don&apos;t know what your competitors&apos; ads earn them.</p>
        </div>
        <LeadForm />
      </div>
    </section>
  );
}
