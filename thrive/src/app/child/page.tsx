"use client";

import Link from "next/link";
import { useState } from "react";
import { ACTIVITIES } from "@/content/activities";
import { PILLAR_INFO, PILLAR_ORDER } from "@/content/pillars";
import { getSource } from "@/content/sources";
import { CDC_NOTE, STAGES, nextStage, stageFor } from "@/content/stages";
import { INTERESTS, type Interest } from "@/content/types";
import { ChildSheet } from "@/components/ChildSheet";
import { Fold, Folds } from "@/components/Fold";
import { Shell } from "@/components/Shell";
import { useChildChoice } from "@/components/useChild";
import { ageOn, formatAge, localToday } from "@/lib/age";
import type { Child } from "@/lib/model";
import { entitlements } from "@/lib/plan";
import { recentTogether } from "@/lib/progress";
import { updateChild, useStore } from "@/lib/store";

/*
  My Child: who they are (name, birthday, what they're into) and, folded away, what to expect at this age.
  Nothing here has to be kept up to date: age moves on by itself, and the ideas follow.
*/

export default function MyChild() {
  const { kids, child, setChosen, loading } = useChildChoice();
  const [editing, setEditing] = useState<Child | "new" | null>(null);
  const events = useStore((s) => s.events);
  const today = localToday();
  const ent = entitlements();
  if (loading || !events) return <Shell>{null}</Shell>;
  if (!child)
    return (
      <Shell>
        <p className="pt-10">
          <Link href="/welcome" className="underline">
            Add your child
          </Link>{" "}
          to start.
        </p>
      </Shell>
    );

  const age = ageOn(child.dob, today);
  const stage = stageFor(age.totalMonths);
  const next = nextStage(stage);
  const byAge = stage.milestones?.[0]?.checklist.replace(/^By /, "") ?? "";
  const recent = recentTogether(events, ACTIVITIES, child.id, today).slice(0, 8);
  const firstSentence = (t: string) => t.split(/(?<=\.)\s/)[0];

  return (
    <Shell>
      <div className="pt-4">
        <div role="tablist" aria-label="Choose a child" className="no-scrollbar -mx-5 mb-5 flex gap-2 overflow-x-auto px-5">
          {kids.length > 1 &&
            kids.map((k) => (
              <button
                key={k.id}
                role="tab"
                aria-selected={k.id === child.id}
                onClick={() => setChosen(k.id)}
                className={`pencil-${k.pencil} chip shrink-0 gap-2 ${k.id === child.id ? "border-graphite bg-graphite text-paper" : ""}`}
              >
                <span aria-hidden className="bg-pencil inline-block h-2.5 w-2.5 rounded-full" />
                {k.name}
              </button>
            ))}
          {kids.length < ent.maxChildren && (
            <button className="chip shrink-0" onClick={() => setEditing("new")}>
              + Add a child
            </button>
          )}
        </div>

        <div className={`pencil-${child.pencil} flex items-end justify-between gap-3`}>
          <div>
            <h1 className="t-hand text-pencil text-[2.4rem] leading-none">{child.name}</h1>
            <div className="pencil-line mt-2 w-28" />
            <p className="mt-2 text-[1.05rem] text-lead">{formatAge(age)}</p>
          </div>
          <button className="link-quiet tap" onClick={() => setEditing(child)}>
            Edit
          </button>
        </div>
      </div>

      <section className="mt-7" aria-labelledby="into">
        <h2 id="into" className="t-section">
          What&apos;s {child.name} into?
        </h2>
        <p className="t-meta mt-0.5">Optional. It helps us pick ideas they&apos;ll love.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {INTERESTS.map((i) => {
            const on = child.interests.includes(i);
            return (
              <button
                key={i}
                aria-pressed={on}
                className="chip capitalize"
                onClick={() => updateChild(child.id, { interests: on ? child.interests.filter((x) => x !== i) : [...(child.interests as Interest[]), i] })}
              >
                {i}
              </button>
            );
          })}
        </div>
      </section>

      <p className="mt-9 font-serif text-[1.1rem] leading-snug">{firstSentence(stage.summary)}</p>

      <Folds className="mt-4">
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

        <Fold title="Good things to encourage now">
          <dl className="space-y-3">
            {PILLAR_ORDER.filter((p) => stage.encourage[p]).map((p) => (
              <div key={p}>
                <dt className="font-semibold">{PILLAR_INFO[p].name}</dt>
                <dd className="text-[0.97rem] text-lead">{stage.encourage[p]}</dd>
              </div>
            ))}
          </dl>
          {stage.enrichment.length > 0 && (
            <>
              <p className="mt-5 font-semibold">Nice extras, never required</p>
              <ul className="mt-1 space-y-1">
                {stage.enrichment.map((e) => (
                  <li key={e} className="flex gap-3 text-[0.97rem]">
                    <span aria-hidden className="mt-2.5 h-[2px] w-3 shrink-0 bg-rule" />
                    {e}
                  </li>
                ))}
              </ul>
            </>
          )}
        </Fold>

        <Fold title="What's coming next" hint="Every stage, birth to 18">
          {next && <p className="text-[0.97rem]">{next.summary}</p>}
          <ol className="mt-4 flex gap-4">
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

        <Fold title="Done together lately" hint={recent.length ? undefined : "Nothing saved yet, and that's fine"}>
          {recent.length > 0 && (
            <ul className="divide-y divide-rule-soft">
              {recent.map(({ event, activity }) => (
                <li key={event.id} className="flex items-baseline justify-between gap-3 py-2.5">
                  <Link href={`/activity/${activity.id}?child=${child.id}`} className="font-medium">
                    {activity.title}
                  </Link>
                  <span className="t-meta shrink-0">{new Date(`${event.date}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="t-meta mt-3">Tapping &ldquo;We did it&rdquo; is optional. When you do, we use it to keep ideas fresh. There&apos;s nothing to keep up with.</p>
        </Fold>
      </Folds>

      <Link href="/family" className="mt-8 flex min-h-[56px] items-center justify-between gap-3 border-b border-rule">
        <span className="font-semibold">Settings</span>
        <span className="t-meta text-right">Partner, privacy, your data</span>
      </Link>

      {editing && <ChildSheet child={editing === "new" ? null : editing} onClose={() => setEditing(null)} onAdded={(c) => setChosen(c.id)} />}
    </Shell>
  );
}
