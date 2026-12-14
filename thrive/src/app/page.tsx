"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ACTIVITY_BY_ID } from "@/content/activities";
import { getSource } from "@/content/sources";
import { Art } from "@/components/Art";
import { ChildMark } from "@/components/ChildMark";
import { Fold, Folds } from "@/components/Fold";
import { Shell } from "@/components/Shell";
import { localToday } from "@/lib/age";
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

  const allDone = totals.all > 0 && totals.done === totals.all;

  return (
    <Shell>
      <section className="pt-4 pb-1">
        <p className="t-meta">{dateLabel}</p>
        <h1 className="t-display mt-1">{allDone ? "All done today" : "Today together"}</h1>
        <p className="mt-1.5 text-lead" aria-live="polite">
          {totals.all === 0 ? "Nothing planned yet." : allDone ? "Enjoy the rest of your day." : totals.done ? `${totals.done} of ${totals.all} done · about ${totals.minutes} min left` : `About ${totals.minutes} minutes`}
        </p>
      </section>

      {kids.map((k) => (
        <ChildDay key={k.id} child={k} today={today} />
      ))}

      {allDone && <DayCheck today={today} />}

      <Folds className="mt-10">
        <Fold title="A thought for today">
          <p className="font-serif text-[1.12rem] leading-snug">{tip.text}</p>
          <Link href={`/research#${tip.source}`} className="t-meta mt-2 inline-block underline decoration-rule underline-offset-4">
            Based on: {getSource(tip.source).authors.split(";")[0]}
          </Link>
        </Fold>
      </Folds>
    </Shell>
  );
}

/** One quiet question, once a day, only after everything is done (beta: is this practical?). */
function DayCheck({ today }: { today: string }) {
  const doneToday = useStore((s) => s.events.filter((e) => e.type === "done" && e.date === today && !e.deleted));
  if (!doneToday || doneToday.length === 0 || doneToday.some((e) => e.feedback)) return null;
  const last = doneToday[doneToday.length - 1];
  const answer = (practical: boolean) => addFeedback(last.childId, last.activityId, { practical }, today);
  return (
    <div className="sheet mt-6 flex items-center justify-between gap-3 px-4 py-3">
      <span>Was today easy to fit in?</span>
      <span className="flex gap-2">
        <button className="chip" onClick={() => answer(true)}>
          Yes
        </button>
        <button className="chip" onClick={() => answer(false)}>
          Not really
        </button>
      </span>
    </div>
  );
}

function ChildDay({ child, today }: { child: Child; today: string }) {
  const ids = useStore((s) => s.plans.find((p) => p.childId === child.id && p.date === today)?.ids) ?? [];
  const events = useStore((s) => s.events);
  const done = (id: string) => (events ? isDoneToday({ events } as never, child.id, id, today) : false);

  return (
    <section className={`pencil-${child.pencil} mt-8`} aria-label={`${child.name}'s activities`}>
      <ChildMark child={child} today={today} />

      {ids.length === 0 ? (
        <div className="sheet mt-4 p-4">
          <p>Activities for {child.name}&apos;s age are coming soon.</p>
          <Link href="/roadmap" className="mt-2 inline-block font-medium underline underline-offset-4">
            See {child.name}&apos;s roadmap
          </Link>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {ids.map((id) => {
            const a = ACTIVITY_BY_ID[id];
            if (!a) return null;
            const isDone = done(id);
            return (
              <li key={id} className={`sheet flex items-center gap-4 py-3 pr-3 pl-3 ${isDone ? "bg-paper/60" : ""}`}>
                <Link href={`/activity/${a.id}?child=${child.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                  <Art motif={a.art} size={64} className={isDone ? "opacity-45" : ""} />
                  <span className="min-w-0">
                    <span className={`block font-serif text-[1.2rem] leading-tight font-semibold ${isDone ? "text-dust line-through decoration-1" : ""}`}>{a.title}</span>
                    <span className="t-meta mt-1 block">{isDone ? "Done" : `${a.minutes} min`}</span>
                  </span>
                </Link>
                <button
                  className="flex h-14 w-14 shrink-0 items-center justify-center"
                  aria-pressed={isDone}
                  aria-label={isDone ? `Mark ${a.title} as not done` : `Mark ${a.title} as done`}
                  onClick={() => (isDone ? undoDone(child.id, a.id, today) : markDone(child.id, a.id))}
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-full border-2 ${isDone ? "bg-pencil border-pencil" : "bg-paper"}`}
                    style={isDone ? undefined : { borderColor: "color-mix(in srgb, var(--pencil) 45%, transparent)" }}
                  >
                    {isDone && (
                      <svg width="22" height="22" viewBox="0 0 18 18" className="tick-draw" aria-hidden>
                        <path d="M3.5 9.5l3.5 3.5 7.5-8" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
