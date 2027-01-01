import type { Metadata } from "next";
import { LeadForm } from "@/components/LeadForm";
import { PROMISE } from "@/content/site";

export const metadata: Metadata = {
  title: "Free video ad concepts for your business",
  description: `Tell us what you sell and get ${PROMISE.freeConcepts} video ad ideas written for your business: the opening line, the shot and the ask. Free, and yours to keep.`,
  alternates: { canonical: "/free-ad-concepts" },
};

export default function FreeConcepts() {
  return (
    <section className="ask">
      <div className="wrap">
        <div className="ask-words">
          <h1>Three ad ideas. On us.</h1>
          <p>Tell us what you sell. We&apos;ll write {PROMISE.freeConcepts} ad ideas for it and email them over within {PROMISE.reply}. Keep them, film them yourself, or have us make them.</p>
          <div className="sample">
            <h2>What one looks like</h2>
            <dl>
              <div><dt>Opening</dt><dd><q>The bucket is not a repair.</q></dd></div>
              <div><dt>Shot</dt><dd>Close on a bucket in a hallway. One drip. Hold on it a beat too long.</dd></div>
              <div><dt>Ask</dt><dd>Get the roof looked at.</dd></div>
              <div><dt>Why it works</dt><dd>Everyone with a leak has put out a bucket. They already know it&apos;s about them.</dd></div>
            </dl>
          </div>
        </div>
        <LeadForm />
      </div>
    </section>
  );
}
