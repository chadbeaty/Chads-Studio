"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ACTIVITY_BY_ID } from "@/content/activities";
import { PILLAR_INFO } from "@/content/pillars";
import { getSource } from "@/content/sources";
import { Art } from "@/components/Art";
import { ChildMark } from "@/components/ChildMark";
import { EvidenceMark, Seal } from "@/components/Evidence";
import { Shell } from "@/components/Shell";
import { localToday } from "@/lib/age";
import { hasSeal } from "@/lib/evidence";
import type { Child } from "@/lib/model";
import { tipFor } from "@/lib/progress";
import { activeChildren, addFeedback, ensurePlan, isDoneToday, markDone, undoDone, useStore, getState } from "@/lib/store";

export default function Today() {
  const router = useRouter();
  const kids = useStore(activeChildren);
  const today = localToday();

  useEffect(() => {
    if (kids && kids.length === 0) router.replace("/welcome");
  }, [kids, router]);

  // Make sure each child has today's plan (created once, then kept).
  useEffect(() => {
    kids?.forEach((k) => ensurePlan(k.id, today));
  }, [kids, today]);

  const plans = useStore((s) => s.plans);
  const events = useStore((s) => s.events);
  const totals = useMemo(() => {
    if (!kids || !plans || !events) return { minutes: 0, done: 0, all: 0 };
    let minutes = 0;
    let done = 0;
    let all = 0;
    for (const k of kids) {
      const ids = plans.find((p) => p.childId === k.id && p.date === today)?.ids ?? [];
      for (const id of ids) {
        all++;
        const d = isDoneToday(getState(), k.id, id, today);
        if (d) done++;
        else minutes += ACTIVITY_BY_ID[id]?.minutes ?? 0;
      }
    }
    return { minutes, done, all };
  }, [kids, plans, events, today]);

  if (!kids || kids.length === 0) return <Shell>{null}</Shell>;
  const tip = tipFor(today, kids.map((k) => k.dob));
  const dateLabel = new Date(`${today}T12:00:00`).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

  return (
    <Shell>
      <section className="pt-4 pb-2">
        <p className="t-meta">{dateLabel}</p>
        <h1 className="t-display mt-1">{totals.all > 0 && totals.done === totals.all ? "All done today." : "Today together"}</h1>
        <p className="mt-2 text-lead" aria-live="polite">
          {totals.all === 0
            ? "Nothing planned yet."
            : totals.done === totals.all
              ? "That's everything. Enjoy the rest of your day."
              : `About ${totals.minutes} minutes${totals.done ? ` left · ${totals.done} of ${totals.all} done` : ""}.`}
        </p>
      </section>

      {kids.map((k) => (
        <ChildDay key={k.id} child={k} today={today} />
      ))}

      <aside className="mt-10 border-t border-rule pt-5" aria-label="Today's tip">
        <p className="t-hand text-[1.05rem] text-trim">One thing to remember</p>
        <p className="mt-1.5 font-serif text-[1.12rem] leading-snug">{tip.text}</p>
        <Link href={`/research#${tip.source}`} className="t-meta mt-2 inline-block underline decoration-rule underline-offset-4">
          Based on: {getSource(tip.source).authors.split(";")[0]}
        </Link>
      </aside>
    </Shell>
  );
}

function ChildDay({ child, today }: { child: Child; today: string }) {
  const ids = useStore((s) => s.plans.find((p) => p.childId === child.id && p.date === today)?.ids) ?? [];
  const events = useStore((s) => s.events);
  const [justDone, setJustDone] = useState<string | null>(null);
  const done = (id: string) => (events ? isDoneToday({ events } as never, child.id, id, today) : false);
  const doneCount = ids.filter(done).length;

  return (
    <section className={`pencil-${child.pencil} mt-7 flex gap-4`} aria-label={`${child.name}'s activities`}>
      <div aria-hidden className="trim w-[7px] shrink-0 rounded-[1px]" />
      <div className="min-w-0 flex-1">
        <div className="flex items-end justify-between gap-3">
          <ChildMark child={child} today={today} />
          {ids.length > 0 && (
            <span className="t-meta pb-2">
              {doneCount} of {ids.length}
            </span>
          )}
        </div>

        {ids.length === 0 ? (
          <div className="sheet mt-4 p-4">
            <p>No activities for {child.name}&apos;s age yet. Our library covers 2 to 5 years for now.</p>
            <Link href="/roadmap" className="mt-2 inline-block font-medium underline underline-offset-4">
              See {child.name}&apos;s roadmap
            </Link>
          </div>
        ) : (
          <ul className="sheet mt-4 divide-y divide-rule-soft overflow-hidden">
            {ids.map((id) => {
              const a = ACTIVITY_BY_ID[id];
              if (!a) return null;
              const isDone = done(id);
              return (
                <li key={id}>
                  <div className="flex items-center gap-3.5 py-3.5 pr-3 pl-3.5">
                    <Link href={`/activity/${a.id}?child=${child.id}`} className="flex min-w-0 flex-1 items-center gap-3.5">
                      <Art motif={a.art} size={52} className={isDone ? "opacity-50" : ""} />
                      <span className="min-w-0">
                        <span className={`block font-serif text-[1.08rem] leading-tight font-semibold ${isDone ? "text-dust line-through decoration-1" : ""}`}>{a.title}</span>
                        <span className="t-meta mt-1 block">
                          {a.minutes} min · {PILLAR_INFO[a.pillar].name}
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-2">
                          <EvidenceMark cls={a.evidence.class} />
                          {hasSeal(a, today) && <Seal />}
                        </span>
                      </span>
                    </Link>
                    <button
                      className="tap flex shrink-0 items-center justify-center"
                      aria-pressed={isDone}
                      aria-label={isDone ? `Mark ${a.title} as not done` : `Mark ${a.title} as done`}
                      onClick={() => {
                        if (isDone) {
                          undoDone(child.id, a.id, today);
                          setJustDone(null);
                        } else {
                          markDone(child.id, a.id);
                          setJustDone(a.id);
                        }
                      }}
                    >
                      <span className={`flex h-9 w-9 items-center justify-center rounded-full border-2 ${isDone ? "bg-pencil border-pencil" : "border-rule bg-paper"}`}>
                        {isDone && (
                          <svg width="18" height="18" viewBox="0 0 18 18" className="tick-draw" aria-hidden>
                            <path d="M3.5 9.5l3.5 3.5 7.5-8" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </span>
                    </button>
                  </div>
                  {justDone === a.id && isDone && <QuickFeedback onAnswer={(practical) => { addFeedback(child.id, a.id, { practical }, today); setJustDone(null); }} />}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

function QuickFeedback({ onAnswer }: { onAnswer: (practical: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-2 bg-plaster/60 px-4 py-2.5 text-[0.92rem]">
      <span>Nice. Was that easy to fit in?</span>
      <span className="flex gap-1.5">
        <button className="chip min-h-9" onClick={() => onAnswer(true)}>
          Yes
        </button>
        <button className="chip min-h-9" onClick={() => onAnswer(false)}>
          Not really
        </button>
      </span>
    </div>
  );
}
