import type { Metadata } from "next";
import Link from "next/link";
import { AdPlayer } from "@/components/AdPlayer";
import { Board } from "@/components/Board";
import { Closer } from "@/components/Closer";
import { Month } from "@/components/Month";
import { SERVICES } from "@/content/services";
import { CTA } from "@/content/site";
import { MADE_UP, studyBySlug } from "@/content/studies";
import { adBySlug } from "@/content/work";

export const metadata: Metadata = {
  title: "Competitor ad research, strategy and video production",
  description: "Four services that work on their own or together: competitor ad intelligence, creative strategy, video ad production, and new ads every month.",
  alternates: { canonical: "/services" },
};

const light = studyBySlug("table-lamp")!;
const bell = studyBySlug("kettlebell")!;

// Each service sits next to the thing it makes.
const SHOW: Record<string, React.ReactNode> = {
  "competitor-ad-intelligence": <Board board={light.board} title="Home lighting, sorted by how long it's been up" note={MADE_UP} />,
  "creative-strategy": (
    <div className="openings">
      <p>One idea, three openings. This one&apos;s for a kettlebell.</p>
      <ul>{bell.openings.map((o) => <li key={o}><q>{o}</q></li>)}</ul>
      <p>{bell.why}</p>
    </div>
  ),
  "video-production": (
    <div className="trade-ads" data-n={2}>
      {["lemon-soda", "key-finder"].map((s) => <AdPlayer key={s} ad={adBySlug(s)!} sizes="(min-width: 900px) 24vw, 44vw" />)}
    </div>
  ),
};

export default function Services() {
  return (
    <>
      <section className="page-top wrap split">
        <h1>Research first. Then the ads.</h1>
        <div>
          <p>Your brief tells us what you want to say. Your market tells us what everyone&apos;s already saying. We start with both. Take one piece or all four.</p>
          <p className="ctas" data-cta><Link href={CTA.primary.href} className="button" data-track="cta-services">{CTA.primary.label}</Link></p>
        </div>
      </section>
      {SERVICES.map((s) => (
        <section key={s.slug} className="service" id={s.slug}>
          <div className="wrap">
            <div className="service-words">
              <h2>{s.name}</h2>
              <p className="service-line">{s.line}</p>
              <ul>{s.includes.map((x) => <li key={x}>{x}</li>)}</ul>
              <p><strong>What you get:</strong> {s.get}</p>
            </div>
            {SHOW[s.slug] && <div className="service-show">{SHOW[s.slug]}</div>}
          </div>
          {s.slug === "ongoing-creative" && <div className="wrap service-month"><Month /></div>}
        </section>
      ))}
      <section className="wrap after">
        <p className="aside">Not sure where you&apos;d start? Look at <Link href="/pricing">the packages</Link>, or see <Link href="/how-it-works">how a job runs</Link> from the first call to the last file.</p>
      </section>
      <Closer />
    </>
  );
}
