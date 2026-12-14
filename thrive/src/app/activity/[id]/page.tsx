import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ACTIVITIES, getActivity } from "@/content/activities";
import { PILLAR_INFO } from "@/content/pillars";
import { getSource } from "@/content/sources";
import { Art } from "@/components/Art";
import { EvidenceMark } from "@/components/Evidence";
import { Shell } from "@/components/Shell";
import { SourceItem } from "@/components/SourceItem";
import { EVIDENCE_LABEL } from "@/lib/evidence";
import { ActivityActions, SealLine } from "./Actions";

export function generateStaticParams() {
  return ACTIVITIES.map((a) => ({ id: a.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const a = getActivity((await params).id);
  return { title: a?.title ?? "Activity" };
}

const KIND: Record<string, string> = {
  milestone: "Supports skills most children are building at this age",
  enrichment: "Enrichment: a good extra, never required",
  challenge: "Optional challenge, for when they're ready and enjoying it",
};

export default async function ActivityPage({ params }: { params: Promise<{ id: string }> }) {
  const a = getActivity((await params).id);
  if (!a) notFound();
  const months = (m: number) => (m % 12 === 0 ? `${m / 12}` : `${Math.floor(m / 12)}½`);

  return (
    <Shell>
      <div className="pt-3">
        <Link href="/" className="tap -ml-1 inline-flex items-center gap-1 text-lead">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M15 5l-7 7 7 7" />
          </svg>
          Today
        </Link>
      </div>

      <ActivityActions activityId={a.id} part="head">
        <header className="flex items-start gap-4 pt-2">
          <Art motif={a.art} size={72} />
          <div className="min-w-0">
            <h1 className="t-title">{a.title}</h1>
            <p className="t-meta mt-1.5">
              {a.minutes} minutes · {PILLAR_INFO[a.pillar].name} · {a.frequency}
            </p>
          </div>
        </header>
      </ActivityActions>

      <p className="mt-5 font-serif text-[1.15rem] leading-snug">{a.why}</p>
      <p className="t-meta mt-2">
        {KIND[a.kind]} · Ages {months(a.ages[0])}–{months(a.ages[1] + 1)}
      </p>

      <section className="mt-7" aria-labelledby="how">
        <h2 id="how" className="t-section">
          How to do it
        </h2>
        <ol className="mt-3 space-y-3.5">
          {a.steps.map((s, i) => (
            <li key={i} className="flex gap-3.5">
              <span aria-hidden className="t-hand text-pencil w-5 shrink-0 pt-0.5 text-[1.15rem] leading-6">
                {i + 1}
              </span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </section>

      {(a.levels?.easier || a.levels?.harder) && (
        <section className="mt-7 border-t border-rule pt-5">
          <h2 className="t-section">Fit it to your child</h2>
          <dl className="mt-3 space-y-2.5">
            {a.levels.easier && (
              <div>
                <dt className="text-[0.9rem] font-semibold">Easier</dt>
                <dd className="text-lead">{a.levels.easier}</dd>
              </div>
            )}
            {a.levels.harder && (
              <div>
                <dt className="text-[0.9rem] font-semibold">Harder</dt>
                <dd className="text-lead">{a.levels.harder}</dd>
              </div>
            )}
          </dl>
        </section>
      )}

      <section className="mt-7 border-t border-rule pt-5">
        <h2 className="t-section">You&apos;ll need</h2>
        <p className="mt-2 text-lead">{a.materials.length ? a.materials.join(" · ") : "Nothing but you."}</p>
        <p className="t-meta mt-2">{a.supervision === "close" ? "Stay right beside them for this one." : "Stay nearby and join in."}</p>
      </section>

      {a.safety.length > 0 && (
        <section className="mt-6 rounded-[12px] border border-graphite/70 p-4" aria-labelledby="safety">
          <h2 id="safety" className="flex items-center gap-2 text-[0.95rem] font-semibold">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M12 3l9 16H3z" />
              <path d="M12 10v4M12 17v.5" />
            </svg>
            Safety
          </h2>
          <ul className="mt-2 space-y-1.5 text-[0.97rem]">
            {a.safety.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-7 border-t border-rule pt-5">
        <h2 className="t-section">What they&apos;re practicing</h2>
        <p className="mt-2">
          <span className="font-semibold">{a.skill}.</span> {a.learning}
        </p>
      </section>

      <section className="mt-7 border-t border-rule pt-5" aria-labelledby="research">
        <h2 id="research" className="t-section">
          The research
        </h2>
        <div className="mt-3">
          <EvidenceMark cls={a.evidence.class} size="md" />
          <p className="t-meta mt-1">{EVIDENCE_LABEL[a.evidence.class].explain}</p>
        </div>
        <p className="mt-4">{a.evidence.note}</p>
        <SealLine activityId={a.id} />
        <ul className="mt-5 space-y-3">
          {a.evidence.sources.map((id) => (
            <SourceItem key={id} source={getSource(id)} />
          ))}
        </ul>
        <p className="t-meta mt-5">
          Citing a source doesn&apos;t mean that organization endorses Thrive.{" "}
          <Link href="/research" className="underline underline-offset-4">
            How we rate evidence
          </Link>
        </p>
      </section>

      <div aria-hidden className="h-24" />
      <ActivityActions activityId={a.id} part="bar" />
    </Shell>
  );
}
