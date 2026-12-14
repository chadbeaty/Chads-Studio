"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo } from "react";
import { ACTIVITIES } from "@/content/activities";
import { CATEGORIES, FILTERS, browse, type CategoryId, type FilterId } from "@/content/explore";
import { ArtPanel } from "@/components/Art";
import { ChildSwitch } from "@/components/ChildMark";
import { Shell } from "@/components/Shell";
import { useChildChoice } from "@/components/useChild";
import { ageOn, localToday } from "@/lib/age";
import { rank } from "@/lib/engine";
import { useStore } from "@/lib/store";

/*
  Explore: the whole library for your child's age, best fit first. One row of categories, one row of quick filters,
  then pictures. Optional: Today already has an idea, so nobody has to browse.
*/

export default function Explore() {
  return (
    <Suspense fallback={<Shell>{null}</Shell>}>
      <Library />
    </Suspense>
  );
}

function Library() {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const { kids, child, setChosen, loading } = useChildChoice();
  const events = useStore((s) => s.events);
  const prefs = useStore((s) => s.prefs);
  const today = localToday();

  const category = (CATEGORIES.find((c) => c.id === params.get("c"))?.id ?? null) as CategoryId | null;
  const filters = (params.get("f")?.split(",") ?? []).filter((f): f is FilterId => FILTERS.some((x) => x.id === f));

  // Everything that suits this child, best fit first (time isn't capped here: the filters do that).
  const suited = useMemo(() => {
    if (!child || !events || !prefs) return ACTIVITIES;
    return rank({ child: { id: child.id, dob: child.dob, interests: child.interests }, today, events, prefs: { minutes: 30, missing: prefs.missing }, library: ACTIVITIES });
  }, [child, events, prefs, today]);
  const shown = browse(suited, category, filters);

  function set(next: { c?: CategoryId | null; f?: FilterId[] }) {
    const q = new URLSearchParams();
    const c = next.c === undefined ? category : next.c;
    const f = next.f ?? filters;
    if (c) q.set("c", c);
    if (f.length) q.set("f", f.join(","));
    router.replace(q.size ? `${path}?${q}` : path, { scroll: false });
  }

  function toggleFilter(id: FilterId) {
    const group = FILTERS.find((x) => x.id === id)!.group;
    if (filters.includes(id)) return set({ f: filters.filter((x) => x !== id) });
    // One choice per group (e.g. one time length), so filters never contradict each other.
    set({ f: [...filters.filter((x) => FILTERS.find((y) => y.id === x)!.group !== group), id] });
  }

  if (loading) return <Shell>{null}</Shell>;
  const months = child ? ageOn(child.dob, today).totalMonths : null;
  const outside = months !== null && suited.length === 0;

  return (
    <Shell>
      <div className="pt-4">
        <ChildSwitch kids={kids} value={child?.id ?? ""} onChange={setChosen} />
        <h1 className="t-display">Explore</h1>
        <p className="mt-1.5 text-lead">{child ? (outside ? `Ideas for ${child.name}'s age are on the way.` : `Ideas for ${child.name}, best fit first.`) : "Every activity, ages 2 to 5."}</p>
      </div>

      <div role="group" aria-label="Categories" className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-1">
        <button className="chip shrink-0" aria-pressed={!category} onClick={() => set({ c: null })}>
          All
        </button>
        {CATEGORIES.map((c) => (
          <button key={c.id} className="chip shrink-0" aria-pressed={category === c.id} onClick={() => set({ c: category === c.id ? null : c.id })}>
            {c.label}
          </button>
        ))}
      </div>

      <div role="group" aria-label="Quick filters" className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
        {FILTERS.map((f) => (
          <button key={f.id} aria-pressed={filters.includes(f.id)} onClick={() => toggleFilter(f.id)} className="filter tap">
            {f.label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="mt-8">
          <p className="font-serif text-[1.15rem]">Nothing matches all of that.</p>
          <button className="link-quiet tap -ml-2 mt-1" onClick={() => set({ c: null, f: [] })}>
            Show everything
          </button>
        </div>
      ) : (
        <ul className={`${child ? `pencil-${child.pencil}` : ""} mt-6 grid grid-cols-2 gap-x-3 gap-y-6`} aria-label="Activities">
          {shown.map((a) => (
            <li key={a.id}>
              <Link href={`/activity/${a.id}${child ? `?child=${child.id}` : ""}`} className="block">
                <ArtPanel motif={a.art} height={124} />
                <span className="mt-2 block px-0.5 font-serif text-[1.05rem] leading-tight font-semibold">{a.title}</span>
                <span className="t-meta mt-0.5 block px-0.5">{a.minutes} min</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Shell>
  );
}
