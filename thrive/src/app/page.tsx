"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ACTIVITY_BY_ID } from "@/content/activities";
import { helpsWith } from "@/content/explore";
import { PILLAR_INFO } from "@/content/pillars";
import { getSource } from "@/content/sources";
import { Art, ArtPanel } from "@/components/Art";
import { ChildSwitch } from "@/components/ChildMark";
import { Fold, Folds } from "@/components/Fold";
import { Bag, Clock } from "@/components/Glyphs";
import { Shell } from "@/components/Shell";
import { useChildChoice } from "@/components/useChild";
import { localToday } from "@/lib/age";
import type { Child } from "@/lib/model";
import { tipFor } from "@/lib/progress";
import { ensurePlan, isDoneToday, replaceActivity, useStore } from "@/lib/store";

/*
  Today: open the app and know what to do. A greeting, one idea with a big "Let's do it!", and a few backups.
  No counts, no checklist, nothing to catch up on: if you skip a day (or a month), today is simply a fresh idea.
*/

function greeting(): string {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function Today() {
  const router = useRouter();
  const { kids, child, setChosen, loading } = useChildChoice();
  const today = localToday();

  useEffect(() => {
    if (!loading && kids.length === 0) router.replace("/welcome");
  }, [loading, kids.length, router]);

  // Make sure each child has today's choices (made once, then kept).
  useEffect(() => {
    kids.forEach((k) => ensurePlan(k.id, today));
  }, [kids, today]);

  if (loading || !child) return <Shell>{null}</Shell>;
  const tip = tipFor(today, kids.map((k) => k.dob));

  return (
    <Shell>
      <section className="pt-4">
        <ChildSwitch kids={kids} value={child.id} onChange={setChosen} />
        <p className="text-[1.05rem] text-lead" suppressHydrationWarning>
          {greeting()}.
        </p>
        <h1 className="t-display mt-1">
          Here&apos;s one for <span className={`pencil-${child.pencil} t-hand text-pencil`}>{child.name}</span>
        </h1>
      </section>

      <Pick child={child} today={today} />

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

function Pick({ child, today }: { child: Child; today: string }) {
  const ids = useStore((s) => s.plans.find((p) => p.childId === child.id && p.date === today)?.ids);
  const events = useStore((s) => s.events);
  if (!ids || !events) return <div className="mt-6 h-[420px]" />;

  if (ids.length === 0)
    return (
      <div className="sheet mt-6 p-5">
        <p className="font-serif text-[1.15rem]">Daily ideas for {child.name}&apos;s age are on the way.</p>
        <p className="mt-1 text-lead">For now, Thrive covers ages 2 to 5.</p>
        <Link href="/child" className="link-quiet tap -ml-2 mt-2">
          See what to expect at this age
        </Link>
      </div>
    );

  const [first, ...rest] = ids;
  const a = ACTIVITY_BY_ID[first];
  if (!a) return null;
  const done = isDoneToday({ events } as never, child.id, a.id, today);
  const href = `/activity/${a.id}?child=${child.id}`;

  return (
    <div className={`pencil-${child.pencil}`}>
      <article className="sheet mt-5 overflow-hidden p-3 pb-4" aria-label="Today's idea">
        <Link href={href} tabIndex={-1} aria-hidden>
          <ArtPanel motif={a.art} />
        </Link>
        <div className="px-2 pt-4">
          <h2 className="font-serif text-[1.6rem] leading-[1.15] font-semibold tracking-[-0.01em]">{a.title}</h2>
          <p className="mt-1.5 text-[1.02rem] text-lead">Helps with {helpsWith(a)}</p>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.98rem]">
            <span className="inline-flex items-center gap-1.5">
              <Clock /> {a.minutes} min
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Bag /> {a.materials.length ? a.materials.join(", ") : "Nothing to gather"}
            </span>
          </p>
          {done ? (
            <div className="mt-5 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 font-semibold">
                <span className="bg-pencil inline-flex h-7 w-7 items-center justify-center rounded-full">
                  <svg width="15" height="15" viewBox="0 0 18 18" aria-hidden className="tick-draw">
                    <path d="M3.5 9.5l3.5 3.5 7.5-8" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                Done today. Nice.
              </span>
              <Link href={href} className="link-quiet tap">
                Open
              </Link>
            </div>
          ) : (
            <Link href={href} className="btn btn-pencil mt-5 w-full text-[1.08rem]">
              Let&apos;s do it!
            </Link>
          )}
        </div>
      </article>

      {!done && (
        <button className="link-quiet tap -ml-2 mt-2" onClick={() => replaceActivity(child.id, a.id, "swap", today)}>
          Show me a different idea
        </button>
      )}

      {rest.length > 0 && (
        <section className="mt-8" aria-labelledby="others">
          <h2 id="others" className="t-section">
            Or try one of these
          </h2>
          <ul className="mt-3 divide-y divide-rule border-y border-rule">
            {rest.map((id) => {
              const o = ACTIVITY_BY_ID[id];
              if (!o) return null;
              const oDone = isDoneToday({ events } as never, child.id, o.id, today);
              return (
                <li key={id}>
                  <Link href={`/activity/${o.id}?child=${child.id}`} className="flex items-center gap-4 py-3">
                    <Art motif={o.art} size={56} className={oDone ? "opacity-50" : ""} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-serif text-[1.15rem] leading-tight font-semibold">{o.title}</span>
                      <span className="t-meta mt-1 block">{oDone ? "Done today" : `${o.minutes} min · ${PILLAR_INFO[o.pillar].name}`}</span>
                    </span>
                    <Chevron />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

function Chevron() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-dust" aria-hidden>
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}
