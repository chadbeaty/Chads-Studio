"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ModeArt } from "@/components/Art";
import { Shell } from "@/components/Shell";
import { MODE_LINE, MODE_NAME } from "@/components/ui";
import type { Mode } from "@/engine/types";
import { useLibrary } from "@/lib/library";
import { bestScores, endingsByScenario, lockFor, xpFor } from "@/lib/progress";
import { LockIcon } from "@/components/game/verbs";
import { useHydrated, useSave } from "@/lib/store";

const MODES: Mode[] = ["whatif", "conspiracy", "chaos"];

function PlayInner() {
  const q = useSearchParams();
  const lib = useLibrary();
  const save = useSave();
  const hydrated = useHydrated();
  const pick = q.get("mode") as Mode | null;
  const mode = pick && MODES.includes(pick) ? pick : null;
  const best = bestScores(save.runs);
  const endings = endingsByScenario(save.runs);
  const list = lib.scenarios.filter((s) => !mode || s.mode === mode);

  return (
    <Shell>
      <h1 className="display pt-7 text-[2.4rem] leading-none font-bold italic">Make the call</h1>
      <p className="mt-2 text-paper-2">Three ways to play. Every game takes a few minutes.</p>
      <div role="tablist" aria-label="Mode" className="scroll-x -mx-4 mt-5 flex gap-2 px-4 pb-1">
        <Link role="tab" aria-selected={!mode} href="/play" className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold ${!mode ? "border-paper bg-paper text-ink" : "border-line text-paper-2"}`}>
          All
        </Link>
        {MODES.map((m) => (
          <Link key={m} role="tab" aria-selected={mode === m} href={`/play?mode=${m}`} className={`m-${m} shrink-0 rounded-full border px-4 py-2 text-sm font-semibold ${mode === m ? "border-[var(--mode)] bg-[var(--mode)] text-ink" : "border-line text-paper-2"}`}>
            {MODE_NAME[m]}
          </Link>
        ))}
      </div>
      {mode && <p className={`m-${mode} kicker mt-4`}>{MODE_LINE[mode]}</p>}
      <ul className="mt-4 mb-10 grid gap-3">
        {list.map((s, i) => {
          const e = endings[s.id];
          const lock = hydrated && s.id !== lib.daily.scenario ? lockFor(s.difficulty, xpFor(save.runs)) : null;
          if (lock)
            return (
              <li key={s.id} className="deal" style={{ animationDelay: `${i * 50}ms` }}>
                <div className={`m-${s.mode} flex items-center gap-4 rounded-[6px] border border-dashed border-line p-4 opacity-70`}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line text-dim">
                    <LockIcon size={18} />
                  </span>
                  <span>
                    <span className="kicker block">{MODE_NAME[s.mode]} · Hard</span>
                    <span className="display block text-[1.3rem] leading-tight font-bold">{s.title}</span>
                    <span className="mt-0.5 block text-[0.82rem] font-semibold text-brass">{lock}</span>
                  </span>
                </div>
              </li>
            );
          return (
            <li key={s.id} className="deal" style={{ animationDelay: `${i * 50}ms` }}>
              <Link href={`/play/${s.id}`} className={`m-${s.mode} grid grid-cols-[1fr_6rem] items-stretch overflow-hidden rounded-[6px] border border-line bg-soot transition hover:border-[var(--mode)]`}>
                <span className="p-4">
                  <span className="kicker block">
                    {MODE_NAME[s.mode]} · {s.pack}
                  </span>
                  <span className="display mt-0.5 block text-[1.45rem] leading-tight font-bold">{s.title}</span>
                  <span className="mt-1 block text-[0.9rem] leading-snug text-paper-2">{s.tagline}</span>
                  <span className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[0.76rem] text-dim">
                    <span>{s.minutes} min</span>
                    <span>{s.difficulty === "intro" ? "Easy start" : s.difficulty === "hard" ? "Hard" : "Medium"}</span>
                    {hydrated && e && (
                      <span className="text-brass">
                        {e.seen.length}/{e.total} endings found
                      </span>
                    )}
                    {hydrated && best[s.id] !== undefined && <span>Best {best[s.id]}</span>}
                  </span>
                </span>
                <span className="flex items-center border-l border-line bg-black/40">
                  <ModeArt mode={s.mode} className="w-full" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Shell>
  );
}

export default function PlayPage() {
  return (
    <Suspense>
      <PlayInner />
    </Suspense>
  );
}
