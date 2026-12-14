import Link from "next/link";
import { ACTIVITIES } from "@/content/activities";
import { SOURCES } from "@/content/sources";
import { EVIDENCE_CLASSES } from "@/content/types";
import { EvidenceMark } from "@/components/Evidence";
import { Shell } from "@/components/Shell";
import { SourceItem } from "@/components/SourceItem";
import { EVIDENCE_LABEL, SEAL_NAME } from "@/lib/evidence";
import { REVIEW_CHECKLIST } from "@/lib/reviewChecklist";
import { REVIEWS } from "@/content/reviews";

export const metadata = { title: "How we choose activities" };

export default function Research() {
  const counts = Object.fromEntries(EVIDENCE_CLASSES.map((c) => [c, ACTIVITIES.filter((a) => a.evidence.class === c).length]));
  const sorted = [...SOURCES].sort((a, b) => a.authors.localeCompare(b.authors));
  return (
    <Shell>
      <p className="t-meta pt-4">The research</p>
      <h1 className="t-display mt-1">How we choose activities</h1>
      <p className="mt-3 text-[1.05rem]">
        Every activity is built on published research or guidance from child-health bodies, and every one says how strong that support is. We&apos;d rather tell you an idea is untested than dress it up.
      </p>

      <section className="mt-8" aria-labelledby="classes">
        <h2 id="classes" className="t-section">
          Four levels of evidence
        </h2>
        <dl className="mt-3 divide-y divide-rule border-y border-rule">
          {EVIDENCE_CLASSES.map((c) => (
            <div key={c} className="py-3.5">
              <dt className="flex items-center justify-between gap-3">
                <EvidenceMark cls={c} size="md" />
                <span className="t-meta">{counts[c]} activities</span>
              </dt>
              <dd className="mt-1 text-[0.97rem]">{EVIDENCE_LABEL[c].explain}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-9" aria-labelledby="rules">
        <h2 id="rules" className="t-section">
          The rules we hold ourselves to
        </h2>
        <ul className="mt-3 space-y-3 text-[0.97rem]">
          {[
            "A skill mattering isn't the same as an activity building it. If research shows, say, self-control predicts later outcomes, that doesn't prove a game improves self-control. We grade the activity, not the skill.",
            "A link isn't proof of cause. Long-term studies that follow children are labeled as showing a link, not cause and effect.",
            "Every source is real and traceable. Studies carry a DOI we checked against the publisher's record; guidance links go to the organization's own page.",
            "Citing a source isn't an endorsement. Harvard, the CDC, the AAP and the researchers we cite haven't reviewed or endorsed Thrive.",
            "No promises. Nothing here guarantees an outcome, and progress is never a measure of intelligence or potential.",
          ].map((t) => (
            <li key={t} className="flex gap-3">
              <span aria-hidden className="trim mt-1.5 h-4 w-[5px] shrink-0 rounded-[1px]" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-9" aria-labelledby="seal">
        <h2 id="seal" className="t-section">
          {SEAL_NAME}
        </h2>
        <p className="mt-2 text-[0.97rem]">
          This is our own quality standard, not a certification from any outside body. An activity earns it only when all of these hold:
        </p>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[0.97rem]">
          <li>Its evidence is strong or moderate.</li>
          <li>It cites a trial, a meta-analysis or guidance from a child-health body, and every source was re-checked in the last 24 months.</li>
          <li>An independent child-development professional approved it in the last 24 months, and it hasn&apos;t changed since.</li>
        </ul>
        <p className="mt-3 text-[0.97rem]">The reviewer confirms:</p>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[0.97rem]">
          {REVIEW_CHECKLIST.map((c) => (
            <li key={c.id}>{c.text}</li>
          ))}
        </ul>
        <p className="sheet mt-4 p-4 text-[0.97rem]">
          {REVIEWS.length === 0 ? (
            <>
              <span className="font-semibold">Honest status:</span> independent review hasn&apos;t started yet, so no activity carries the seal today. Evidence levels are our own reading of the research until a reviewer signs off.
            </>
          ) : (
            <>{REVIEWS.filter((r) => r.decision === "approved").length} activities have been approved by independent reviewers.</>
          )}
        </p>
      </section>

      <section className="mt-9" aria-labelledby="sources">
        <h2 id="sources" className="t-section">
          Every source we cite
        </h2>
        <p className="t-meta mt-1">{SOURCES.length} sources. Tap one to see what kind of study it is and what it found.</p>
        <ul className="mt-3 space-y-2">
          {sorted.map((s) => (
            <SourceItem key={s.id} source={s} />
          ))}
        </ul>
      </section>

      <p className="t-meta mt-8">
        Spotted something wrong? Tell us from the{" "}
        <Link href="/family" className="underline">
          Family
        </Link>{" "}
        page during the beta. We fix errors and note the date.
      </p>
    </Shell>
  );
}
