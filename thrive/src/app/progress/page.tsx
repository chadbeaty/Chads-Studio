"use client";

import Link from "next/link";
import { ACTIVITIES } from "@/content/activities";
import { PILLAR_INFO, PILLAR_ORDER } from "@/content/pillars";
import { ChildSwitch } from "@/components/ChildMark";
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

  return (
    <Shell>
      <div className="pt-4">
        <ChildSwitch kids={kids} value={child.id} onChange={setChosen} />
        <p className="t-meta">Progress · last 7 days</p>
        <h1 className="t-display mt-1">
          {week.done.length === 0 ? (
            "A fresh week"
          ) : (
            <>
              {week.done.length} {week.done.length === 1 ? "activity" : "activities"} with <span className={`pencil-${child.pencil} t-hand text-pencil`}>{child.name}</span>
            </>
          )}
        </h1>
        <p className="mt-2 text-lead">
          {week.done.length === 0
            ? "Nothing logged this week yet, and that's fine. Today's plan is a good place to start."
            : `About ${week.minutes} minutes together across ${week.daysTogether} ${week.daysTogether === 1 ? "day" : "days"}.`}
        </p>
      </div>

      <section className={`pencil-${child.pencil} mt-8`} aria-labelledby="areas">
        <h2 id="areas" className="t-section">
          Areas you practiced
        </h2>
        <p className="t-meta mt-1">Each mark is one chance to practice. A half mark means it was a side benefit.</p>
        <ul className="mt-4 space-y-3">
          {PILLAR_ORDER.map((p) => {
            const n = week.marks[p];
            return (
              <li key={p} className="grid grid-cols-[7.5rem_1fr] items-center gap-3">
                <span className="font-serif font-semibold">{PILLAR_INFO[p].name}</span>
                <span className="flex items-center gap-2" aria-label={`${n} ${n === 1 ? "opportunity" : "opportunities"}`}>
                  {n === 0 ? <span className="t-meta">Not yet this week</span> : <Tally n={n} max={max} />}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {week.done.length > 0 && week.fewer.length > 0 && (
        <section className="mt-8 border-t border-rule pt-5">
          <h2 className="t-section">Fewer chances this week</h2>
          <p className="mt-2">
            {week.fewer.map((p) => PILLAR_INFO[p].name).join(", ")}. Totally normal: every week leans somewhere. We&apos;ll nudge a little more of {week.fewer.length > 1 ? "these" : "this"} into your plans.
          </p>
        </section>
      )}

      {focus && (
        <section className="mt-8 border-t border-rule pt-5">
          <h2 className="t-section">Next week&apos;s focus: {PILLAR_INFO[focus.pillar].name}</h2>
          <p className="t-meta mt-1">{PILLAR_INFO[focus.pillar].about}</p>
          <ul className="mt-3 space-y-2">
            {focus.activities.map((a) => (
              <li key={a.id}>
                <Link href={`/activity/${a.id}?child=${child.id}`} className="sheet flex items-center justify-between gap-3 p-3.5">
                  <span>
                    <span className="block font-semibold">{a.title}</span>
                    <span className="t-meta">{a.minutes} min</span>
                  </span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-dust" aria-hidden>
                    <path d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {week.done.length > 0 && (
        <section className="mt-8 border-t border-rule pt-5">
          <h2 className="t-section">This week</h2>
          <ul className="mt-3 divide-y divide-rule-soft">
            {week.done.map(({ event, activity }) => (
              <li key={event.id} className="flex items-baseline justify-between gap-3 py-2.5">
                <Link href={`/activity/${activity.id}?child=${child.id}`} className="font-medium">
                  {activity.title}
                </Link>
                <span className="t-meta shrink-0">{new Date(`${event.date}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" })}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="t-meta mt-10 border-t border-rule pt-4">
        Progress counts the moments you shared, not how your child is doing. It isn&apos;t a measure of ability, intelligence or future success, and children develop at different paces.
      </p>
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
