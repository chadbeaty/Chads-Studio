import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ACTIVITIES, getActivity } from "@/content/activities";
import { PILLAR_INFO } from "@/content/pillars";
import { getSource } from "@/content/sources";
import { ArtPanel } from "@/components/Art";
import { BackLink } from "@/components/BackLink";
import { Bag, Clock, Eye } from "@/components/Glyphs";
import { helpsWith } from "@/content/explore";
import { Fold, Folds } from "@/components/Fold";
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
        <BackLink />
      </div>

      <ActivityActions activityId={a.id} part="head">
        <ArtPanel motif={a.art} height={200} className="mt-1" />
        <header className="pt-5">
          <h1 className="t-display">{a.title}</h1>
          <p className="mt-2 text-[1.08rem] text-lead">Helps with {helpsWith(a)}</p>
          <ul className="mt-4 space-y-2 text-[1rem]">
            <li className="flex items-start gap-2.5">
              <Clock /> <span>About {a.minutes} minutes</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Bag /> <span>{a.materials.length ? a.materials.join(", ") : "Nothing to gather. Just you."}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Eye /> <span>{a.supervision === "close" ? "Stay right beside them" : "Stay nearby"}</span>
            </li>
          </ul>
        </header>
      </ActivityActions>

      <section className="mt-7" aria-labelledby="how">
        <h2 id="how" className="t-section">
          What to do
        </h2>
        <ol className="mt-3 space-y-4">
          {a.steps.map((s, i) => (
            <li key={i} className="flex gap-4 text-[1.1rem] leading-relaxed">
              <span aria-hidden className="t-hand text-pencil w-5 shrink-0 text-[1.3rem] leading-7">
                {i + 1}
              </span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </section>

      <ActivityActions activityId={a.id} part="head">
        <p className="mt-7 text-[1.05rem] leading-relaxed">
          <span className="t-hand text-pencil mr-1.5 text-[1.1rem]">Why it matters:</span>
          {a.why}
        </p>
      </ActivityActions>

      {a.safety.length > 0 && (
        <section className="mt-6 flex gap-3 rounded-[12px] border border-graphite/60 p-4 text-[0.98rem]" aria-label="Safety">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="mt-0.5 shrink-0" aria-hidden>
            <path d="M12 3l9 16H3z" />
            <path d="M12 10v4M12 17v.5" />
          </svg>
          <span>{a.safety.join(" ")}</span>
        </section>
      )}

      <Folds className="mt-8">
        {(a.levels?.easier || a.levels?.harder) && (
          <Fold title="Make it easier or harder">
            <dl className="space-y-3">
              {a.levels.easier && (
                <div>
                  <dt className="font-semibold">Easier</dt>
                  <dd className="text-lead">{a.levels.easier}</dd>
                </div>
              )}
              {a.levels.harder && (
                <div>
                  <dt className="font-semibold">Harder</dt>
                  <dd className="text-lead">{a.levels.harder}</dd>
                </div>
              )}
            </dl>
          </Fold>
        )}

        <Fold title="The research" hint={<EvidenceMark cls={a.evidence.class} />}>
          <p>
            <span className="font-semibold">{a.skill}.</span> {a.learning}
          </p>
          <p className="t-meta mt-2">
            {PILLAR_INFO[a.pillar].name} · {KIND[a.kind]} · Ages {months(a.ages[0])}–{months(a.ages[1] + 1)} · {a.frequency}
          </p>
          <p className="t-meta mt-4">{EVIDENCE_LABEL[a.evidence.class].explain}</p>
          <p className="mt-3">{a.evidence.note}</p>
          <SealLine activityId={a.id} />
          <ul className="mt-4 space-y-3">
            {a.evidence.sources.map((id) => (
              <SourceItem key={id} source={getSource(id)} />
            ))}
          </ul>
          <p className="t-meta mt-4">
            Citing a source doesn&apos;t mean that organization endorses Thrive.{" "}
            <Link href="/research" className="underline underline-offset-4">
              How we rate evidence
            </Link>
          </p>
        </Fold>
      </Folds>

      <div aria-hidden className="h-24" />
      <ActivityActions activityId={a.id} part="bar" />
    </Shell>
  );
}
