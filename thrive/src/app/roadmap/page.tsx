"use client";

import Link from "next/link";
import { ACTIVITIES } from "@/content/activities";
import { PILLAR_INFO, PILLAR_ORDER } from "@/content/pillars";
import { getSource } from "@/content/sources";
import { CDC_NOTE, STAGES, nextStage, stageFor } from "@/content/stages";
import { Art } from "@/components/Art";
import { Fold, Folds } from "@/components/Fold";
import { ChildSwitch } from "@/components/ChildMark";
import { Shell } from "@/components/Shell";
import { useChildChoice } from "@/components/useChild";
import { ageOn, formatAge, localToday } from "@/lib/age";

export default function Roadmap() {
  const { kids, child, setChosen, loading } = useChildChoice();
  const today = localToday();
  if (loading) return <Shell>{null}</Shell>;
  if (!child)
    return (
      <Shell>
        <p className="pt-10">
          <Link href="/welcome" className="underline">
            Add your child
          </Link>{" "}
          to see their roadmap.
        </p>
      </Shell>
    );

  const age = ageOn(child.dob, today);
  const stage = stageFor(age.totalMonths);
  const next = nextStage(stage);
  const extras = ACTIVITIES.filter((a) => a.kind !== "milestone" && age.totalMonths >= a.ages[0] && age.totalMonths <= a.ages[1]).slice(0, 6);

  const firstSentence = (t: string) => t.split(/(?<=\.)\s/)[0];
  const byAge = stage.milestones?.[0]?.checklist.replace(/^By /, "") ?? "";

  return (
    <Shell>
      <div className="pt-4">
        <ChildSwitch kids={kids} value={child.id} onChange={setChosen} />
        <h1 className="t-display">
          <span className={`pencil-${child.pencil} t-hand text-pencil`}>{child.name}</span> at {formatAge(age)}
        </h1>
        <p className="mt-2 text-[1.08rem] text-lead">{firstSentence(stage.summary)}</p>
      </div>

      <Folds className="mt-8">
        {stage.milestones && (
          <Fold title={`What most kids do by ${byAge}`} hint="From the CDC. A guide, not a test.">
            <p className="t-meta">{CDC_NOTE}</p>
            {stage.milestones.map((m) => (
              <div key={m.checklist} className="mt-4">
                {stage.milestones!.length > 1 && <h3 className="t-hand text-[1.1rem] text-trim">{m.checklist}</h3>}
                {m.groups.map((g) => (
                  <div key={g.domain} className="mt-3">
                    <p className="text-[0.82rem] font-semibold tracking-wide text-lead uppercase">{g.domain}</p>
                    <ul className="mt-1 space-y-1 text-[0.97rem]">
                      {g.items.map((i) => (
                        <li key={i} className="flex gap-2.5">
                          <span aria-hidden className="mt-2.5 h-[2px] w-3 shrink-0 bg-rule" />
                          <span>{i}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <a href={getSource(m.sourceId).url} target="_blank" rel="noreferrer" className="t-meta mt-3 inline-block underline underline-offset-4">
                  CDC checklist, word for word ↗
                </a>
              </div>
            ))}
            <p className="mt-5 rounded-[12px] border border-graphite/60 p-4 text-[0.97rem]">
              Something on your mind? If your child isn&apos;t doing some of these, or has lost a skill, talk with your pediatrician and ask about developmental screening. Thrive can&apos;t evaluate development.
            </p>
          </Fold>
        )}

        <Fold title="Worth encouraging now">
          <dl className="space-y-3">
            {PILLAR_ORDER.filter((p) => stage.encourage[p]).map((p) => (
              <div key={p}>
                <dt className="font-semibold">{PILLAR_INFO[p].name}</dt>
                <dd className="text-[0.97rem] text-lead">{stage.encourage[p]}</dd>
              </div>
            ))}
          </dl>
        </Fold>

        {(extras.length > 0 || stage.enrichment.length > 0) && (
          <Fold title="Optional extras" hint="Nice to try. Never required.">
            <ul className={`pencil-${child.pencil} space-y-2`}>
              {extras.map((a) => (
                <li key={a.id}>
                  <Link href={`/activity/${a.id}?child=${child.id}`} className="sheet flex items-center gap-3 p-3">
                    <Art motif={a.art} size={44} />
                    <span className="min-w-0">
                      <span className="block font-semibold leading-tight">{a.title}</span>
                      <span className="t-meta">{a.minutes} min</span>
                    </span>
                  </Link>
                </li>
              ))}
              {stage.enrichment.map((e) => (
                <li key={e} className="flex gap-3 px-1 py-1 text-[0.97rem]">
                  <span aria-hidden className="mt-2.5 h-[2px] w-3 shrink-0 bg-rule" />
                  {e}
                </li>
              ))}
            </ul>
          </Fold>
        )}

        {next && (
          <Fold title={`Coming next: ${next.label}`}>
            <p className="text-[0.97rem]">{next.summary}</p>
          </Fold>
        )}

        <Fold title="The road ahead" hint="Every stage, birth to 18">
          <ol className="flex gap-4">
            <span aria-hidden className="trim w-[7px] shrink-0 rounded-[1px]" />
            <span className="flex-1">
              {[...STAGES].reverse().map((s) => {
                const here = s.id === stage.id;
                const past = s.to <= age.totalMonths;
                return (
                  <li key={s.id} className={`relative flex items-center gap-3 py-2 ${past ? "text-dust" : ""}`}>
                    <span aria-hidden className={`absolute -left-[22px] h-[2px] ${here ? `pencil-${child.pencil} bg-pencil w-8` : "w-3 bg-graphite/40"}`} />
                    <span className={here ? "font-serif text-[1.05rem] font-semibold" : "text-[0.95rem]"}>{s.label}</span>
                    {here && <span className={`pencil-${child.pencil} t-hand text-pencil text-[0.95rem]`}>{child.name} is here</span>}
                  </li>
                );
              })}
            </span>
          </ol>
        </Fold>
      </Folds>

      {!stage.milestones && stage.status === "outline" && <p className="t-meta mt-6">This stage is an outline for now. Activities will follow after expert review.</p>}
    </Shell>
  );
}
