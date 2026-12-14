"use client";

import Link from "next/link";
import { ACTIVITIES } from "@/content/activities";
import { PILLAR_INFO, PILLAR_ORDER } from "@/content/pillars";
import { Art } from "@/components/Art";
import { ChildSwitch } from "@/components/ChildMark";
import { Fold, Folds } from "@/components/Fold";
import { Shell } from "@/components/Shell";
import { useChildChoice } from "@/components/useChild";
import { localToday } from "@/lib/age";
import { nextFocus, weekFor } from "@/lib/progress";
import { useStore } from "@/lib/store";

export default function Progress() {
  const { kids, child, setChosen, loading } = useChildChoice();
  const events = useStore((s) => s.events);
  const prefs = useStore((s) => s.prefs);
  const today = localToday();
  if (loading || !events || !prefs) return <Shell>{null}</Shell>;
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

  const week = weekFor(events, ACTIVITIES, child.id, today);
  const focus = nextFocus({ child: { id: child.id, dob: child.dob, interests: child.interests }, today, events, prefs, library: ACTIVITIES }, week);
  const max = Math.max(4, ...Object.values(week.marks));

  const n = week.done.length;

  return (
    <Shell>
      <div className="pt-4">
        <ChildSwitch kids={kids} value={child.id} onChange={setChosen} />
        <p className="t-meta">This week</p>
        <h1 className="t-display mt-1">
          {n === 0 ? (
            "A fresh week"
          ) : (
            <>
              {n} {n === 1 ? "activity" : "activities"} with <span className={`pencil-${child.pencil} t-hand text-pencil`}>{child.name}</span>
            </>
          )}
        </h1>
        <p className="mt-1.5 text-lead">{n === 0 ? "Today's plan is a good place to start." : `About ${week.minutes} minutes together over ${week.daysTogether} ${week.daysTogether === 1 ? "day" : "days"}.`}</p>
      </div>

      {focus && focus.activities[0] && (
        <section className={`pencil-${child.pencil} mt-8`}>
          <p className="t-hand text-[1.1rem] text-trim">Next, a little more {PILLAR_INFO[focus.pillar].name.toLowerCase()}</p>
          <Link href={`/activity/${focus.activities[0].id}?child=${child.id}`} className="sheet mt-2 flex items-center gap-4 p-3">
            <Art motif={focus.activities[0].art} size={56} />
            <span className="min-w-0 flex-1">
              <span className="block font-serif text-[1.15rem] leading-tight font-semibold">{focus.activities[0].title}</span>
              <span className="t-meta mt-1 block">{focus.activities[0].minutes} min</span>
            </span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-dust" aria-hidden>
              <path d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </section>
      )}

      <Folds className="mt-8">
        <Fold title="What you practiced" hint={n === 0 ? "Nothing yet this week" : `${PILLAR_ORDER.filter((p) => week.marks[p] > 0).length} of 8 areas`}>
          <p className="t-meta">Each mark is one chance to practice. A short mark was a side benefit.</p>
          <ul className={`pencil-${child.pencil} mt-3 space-y-3`}>
            {PILLAR_ORDER.map((p) => {
              const m = week.marks[p];
              return (
                <li key={p} className="grid grid-cols-[7.5rem_1fr] items-center gap-3">
                  <span className="font-semibold">{PILLAR_INFO[p].name}</span>
                  <span className="flex items-center gap-2" aria-label={`${m} ${m === 1 ? "opportunity" : "opportunities"}`}>
                    {m === 0 ? <span className="t-meta">Not yet</span> : <Tally n={m} max={max} />}
                  </span>
                </li>
              );
            })}
          </ul>
          {n > 0 && week.fewer.length > 0 && (
            <p className="mt-4 text-[0.97rem]">Fewer chances this week: {week.fewer.map((p) => PILLAR_INFO[p].name).join(", ")}. Every week leans somewhere. We&apos;ll nudge these into your plans.</p>
          )}
        </Fold>

        {n > 0 && (
          <Fold title="This week's activities">
            <ul className="divide-y divide-rule-soft">
              {week.done.map(({ event, activity }) => (
                <li key={event.id} className="flex items-baseline justify-between gap-3 py-2.5">
                  <Link href={`/activity/${activity.id}?child=${child.id}`} className="font-medium">
                    {activity.title}
                  </Link>
                  <span className="t-meta shrink-0">{new Date(`${event.date}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" })}</span>
                </li>
              ))}
            </ul>
          </Fold>
        )}
      </Folds>

      <p className="t-meta mt-8">This counts time together, not how your child is doing. It isn&apos;t a measure of ability.</p>
    </Shell>
  );
}

/** Pencil tally marks: groups of five, the fifth struck through. Half marks drawn short. */
function Tally({ n, max }: { n: number; max: number }) {
  const whole = Math.floor(n);
  const half = n - whole >= 0.5;
  const groups: number[] = [];
  for (let i = 0; i < whole; i += 5) groups.push(Math.min(5, whole - i));
  return (
    <span className="flex flex-wrap items-center gap-2.5" style={{ maxWidth: `${Math.min(100, (max / 10) * 100 + 30)}%` }}>
      {groups.map((g, gi) => (
        <svg key={gi} width={g === 5 ? 30 : g * 6 + 2} height="20" viewBox={`0 0 ${g === 5 ? 30 : g * 6 + 2} 20`} aria-hidden>
          {Array.from({ length: Math.min(g, 4) }, (_, i) => (
            <path key={i} d={`M${3 + i * 6} 2.5l${(i % 2) * 0.6 - 0.3} 15`} stroke="var(--pencil)" strokeWidth="2.2" strokeLinecap="round" />
          ))}
          {g === 5 && <path d="M0.5 15L28 4" stroke="var(--pencil)" strokeWidth="2.2" strokeLinecap="round" />}
        </svg>
      ))}
      {half && (
        <svg width="8" height="20" viewBox="0 0 8 20" aria-hidden>
          <path d="M3 9.5v8" stroke="var(--pencil)" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
        </svg>
      )}
    </span>
  );
}
