import type { Metadata } from "next";
import Link from "next/link";
import { AdPlayer } from "@/components/AdPlayer";
import { Board } from "@/components/Board";
import { Closer } from "@/components/Closer";
import { Faq } from "@/components/Faq";
import { Schema } from "@/components/Schema";
import { FAQ, faqSchema } from "@/content/faq";
import { CANT_SEE, CAN_SEE, STEPS } from "@/content/services";
import { CTA } from "@/content/site";
import { MADE_UP, studyBySlug } from "@/content/studies";
import { adBySlug } from "@/content/work";

export const metadata: Metadata = {
  title: "How we turn competitor ads into original ones",
  description: "Eight steps from your competitors' live ads to finished video ads for your brand: what we look at, what we can and can't know, and what you get.",
  alternates: { canonical: "/how-it-works" },
};

const sample = studyBySlug("kettlebell")!;
const ASKED = FAQ.filter((g) => g.group === "The research");

export default function HowItWorks() {
  return (
    <>
      <Schema data={faqSchema(ASKED)} />
      <section className="page-top wrap split">
        <h1>We study the ads in your market. Then we make yours.</h1>
        <div>
          <p>We look at the advertising your competitors already use and turn what we learn into original video ads for your brand. Here&apos;s the whole job, start to finish.</p>
          <p className="ctas" data-cta><Link href={CTA.primary.href} className="button" data-track="cta-how">{CTA.primary.label}</Link></p>
        </div>
      </section>

      <section className="steps wrap">
        {STEPS.map((g) => (
          <div key={g.name} className="steps-part">
            <div>
              <h2>{g.name}</h2>
              <p>{g.line}</p>
            </div>
            <ol>{g.steps.map((s) => <li key={s.name}><h3>{s.name}</h3><p>{s.text}</p></li>)}</ol>
          </div>
        ))}
      </section>

      <section className="tells">
        <div className="wrap">
          <div className="split">
            <h2>What the research can tell you, and what it can&apos;t</h2>
            <p>Meta&apos;s Ad Library is public. For ordinary ads in the US, it shows what&apos;s live. It doesn&apos;t show what&apos;s working. We keep those two things apart in everything we send you.</p>
          </div>
          <div className="two">
            <div><h3>We can see</h3><ul>{CAN_SEE.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div><h3>We can&apos;t, and neither can anyone else</h3><ul>{CANT_SEE.map((x) => <li key={x}>{x}</li>)}</ul></div>
          </div>
        </div>
      </section>

      <section className="excerpt">
        <div className="wrap">
          <div className="split">
            <h2>What lands in your inbox</h2>
            <p>A page out of a report. The brands here are made up. Yours would be real, with a link to every ad so you can check us.</p>
          </div>
          <div className="excerpt-page">
            <Board board={sample.board} title="Home fitness: what's been up the longest" note={MADE_UP}>
              <div className="excerpt-notes">
                <div><h3>What we noticed</h3><ul>{sample.seen.map((x) => <li key={x}>{x}</li>)}</ul></div>
                <div><h3>The gap</h3><p className="gap">{sample.gap}</p></div>
              </div>
            </Board>
            <div>
              <AdPlayer ad={adBySlug(sample.slug)!} sizes="(min-width: 900px) 300px, 74vw" />
              <p><Link href={`/work/${sample.slug}`}>The full example</Link></p>
            </div>
          </div>
        </div>
      </section>

      <section className="asks" id="questions">
        <div className="wrap side">
          <h2>Fair questions</h2>
          <Faq groups={ASKED} />
        </div>
      </section>
      <Closer />
    </>
  );
}
