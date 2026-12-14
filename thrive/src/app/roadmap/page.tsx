"use client";

import Link from "next/link";
import { ACTIVITIES } from "@/content/activities";
import { PILLAR_INFO, PILLAR_ORDER } from "@/content/pillars";
import { getSource } from "@/content/sources";
import { CDC_NOTE, STAGES, nextStage, stageFor } from "@/content/stages";
import { Art } from "@/components/Art";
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

  return (
    <Shell>
      <div className="pt-4">
        <ChildSwitch kids={kids} value={child.id} onChange={setChosen} />
        <p className="t-meta">Roadmap · {stage.label}</p>
        <h1 className="t-display mt-1">
          <span className={`pencil-${child.pencil} t-hand text-pencil`}>{child.name}</span> at {formatAge(age)}
        </h1>
        <p className="mt-3 text-[1.05rem]">{stage.summary}</p>
      </div>

      {stage.milestones && (
        <section className="mt-8" aria-labelledby="typical">
          <h2 id="typical" className="t-section">
            What most children are doing
          </h2>
          <p className="t-meta mt-1">{CDC_NOTE} Every child grows at their own pace. This is a guide, not a test.</p>
          {stage.milestones.map((m) => (
            <div key={m.checklist} className="mt-5">
              <h3 className="t-hand text-[1.15rem] text-trim">{m.checklist}</h3>
              <div className="sheet mt-2 divide-y divide-rule-soft">
                {m.groups.map((g) => (
                  <div key={g.domain} className="px-4 py-3">
                    <p className="text-[0.82rem] font-semibold tracking-wide text-lead uppercase">{g.domain}</p>
                    <ul className="mt-1.5 space-y-1.5 text-[0.97rem]">
                      {g.items.map((i) => (
                        <li key={i} className="flex gap-2.5">
                          <span aria-hidden className="mt-2.5 h-[2px] w-3 shrink-0 bg-rule" />
                          <span>{i}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <a href={getSource(m.sourceId).url} target="_blank" rel="noreferrer" className="t-meta mt-2 inline-block underline underline-offset-4">
                CDC checklist, word for word ↗
              </a>
            </div>
          ))}
          <div className="mt-5 rounded-[12px] border border-graphite/70 p-4 text-[0.97rem]">
            <p className="font-semibold">Something on your mind?</p>
            <p className="mt-1">
              If your child isn&apos;t doing some of these, or has lost a skill they had, talk with your pediatrician and ask about developmental screening. You don&apos;t need to wait. Thrive can&apos;t evaluate development and isn&apos;t a replacement for a professional.
            </p>
          </div>
        </section>
      )}

      {!stage.milestones && stage.status === "outline" && (
        <p className="sheet mt-6 p-4 text-[0.97rem]">
          This stage is an outline for now. Activities for it are coming, after review by independent child-development professionals.
        </p>
      )}

      <section className="mt-9" aria-labelledby="encourage">
        <h2 id="encourage" className="t-section">
          Worth encouraging now
        </h2>
        <dl className="mt-3 divide-y divide-rule border-y border-rule">
          {PILLAR_ORDER.filter((p) => stage.encourage[p]).map((p) => (
            <div key={p} className="grid grid-cols-[7.5rem_1fr] gap-3 py-3">
              <dt className="font-serif font-semibold">{PILLAR_INFO[p].name}</dt>
              <dd className="text-[0.97rem]">{stage.encourage[p]}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-9" aria-labelledby="extras">
        <h2 id="extras" className="t-section">
          Optional extras
        </h2>
        <p className="t-meta mt-1">Enrichment and stretch ideas. Nothing here is required, and nobody is behind for skipping them.</p>
        <ul className={`pencil-${child.pencil} mt-3 space-y-2`}>
          {extras.map((a) => (
            <li key={a.id}>
              <Link href={`/activity/${a.id}?child=${child.id}`} className="sheet flex items-center gap-3 p-3">
                <Art motif={a.art} size={44} />
                <span className="min-w-0">
                  <span className="block font-semibold leading-tight">{a.title}</span>
                  <span className="t-meta">
                    {a.kind === "challenge" ? "Challenge" : "Enrichment"} · {a.minutes} min · {PILLAR_INFO[a.pillar].name}
                  </span>
                </span>
              </Link>
            </li>
          ))}
          {stage.enrichment.map((e) => (
            <li key={e} className="flex gap-3 px-1 py-1.5 text-[0.97rem]">
              <span aria-hidden className="mt-2.5 h-[2px] w-3 shrink-0 bg-rule" />
              {e}
            </li>
          ))}
        </ul>
      </section>

      {next && (
        <section className="mt-9" aria-labelledby="next">
          <h2 id="next" className="t-section">
            Coming next: {next.label}
          </h2>
          <p className="mt-2 text-[0.97rem]">{next.summary}</p>
        </section>
      )}

      <section className="mt-9" aria-labelledby="ahead">
        <h2 id="ahead" className="t-section">
          The road ahead
        </h2>
        <ol className="mt-4 flex gap-4">
          <span aria-hidden className="trim w-[7px] shrink-0 rounded-[1px]" />
          <span className="flex-1 space-y-0">
            {[...STAGES].reverse().map((s) => {
              const here = s.id === stage.id;
              const past = s.to <= age.totalMonths;
              return (
                <li key={s.id} className={`relative flex items-center gap-3 py-2 ${past ? "text-dust" : ""}`}>
                  <span aria-hidden className={`absolute -left-[22px] h-[2px] ${here ? `pencil-${child.pencil} bg-pencil w-8` : "w-3 bg-graphite/40"}`} />
                  <span className={here ? "font-serif text-[1.05rem] font-semibold" : "text-[0.95rem]"}>{s.label}</span>
                  {here && <span className={`pencil-${child.pencil} t-hand text-pencil text-[0.95rem]`}>{child.name} is here</span>}
                  {!here && !past && s.status === "outline" && <span className="t-meta">outline</span>}
                </li>
              );
            })}
          </span>
        </ol>
      </section>
    </Shell>
  );
}
