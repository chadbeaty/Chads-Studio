"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Portrait } from "@/components/Portrait";
import { Shell } from "@/components/Shell";
import { Button, MODE_NAME } from "@/components/ui";
import { api, syncPredictions } from "@/lib/account";
import { track } from "@/lib/analytics";
import { useLibrary } from "@/lib/library";
import { streak } from "@/lib/progress";
import { useHydrated, useSave } from "@/lib/store";
import { cloudEnabled } from "@/lib/supabase/client";

function useCountdown() {
  const [left, setLeft] = useState("");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
      const s = Math.max(0, Math.floor((end - now.getTime()) / 1000));
      setLeft(`${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return left;
}

interface Board {
  players: number;
  top: { handle: string; score: number }[];
  endings: { id: string; title: string; share: number }[];
}

export default function Daily() {
  const lib = useLibrary();
  const save = useSave();
  const hydrated = useHydrated();
  const left = useCountdown();
  const [board, setBoard] = useState<Board | null>(null);
  const d = lib.daily;
  const s = lib.scenarios.find((x) => x.id === d.scenario)!;
  const c = d.character ? lib.characters[d.character] : null;
  const mine = hydrated ? save.runs.find((r) => r.day === d.day) : undefined;
  const past = hydrated ? save.runs.filter((r) => r.day && r.day !== d.day).slice(-7).reverse() : [];

  useEffect(() => {
    if (!cloudEnabled) return;
    void api<Board>(`/api/community/daily?day=${d.day}`).then((r) => r.ok && setBoard(r.data));
    void syncPredictions();
  }, [d.day]);

  return (
    <Shell>
      <div className="pt-6 pb-10">
        <div className="flex items-center justify-between">
          <span className="kicker">TODAY&apos;S CRISIS · {d.day}</span>
          <span className="text-[0.78rem] tabular-nums text-dim">new story in {left}</span>
        </div>
        <section className="rise paper mt-3 overflow-hidden rounded-[4px]">
          <div className="grid grid-cols-[1fr_auto] gap-3 p-4">
            <div>
              <div className="text-[0.66rem] font-extrabold tracking-[0.18em] text-tally">{MODE_NAME[s.mode].toUpperCase()} · SAME STORY FOR EVERYONE</div>
              <h1 className="display mt-1 text-[2.2rem] leading-[0.98] font-extrabold">{d.headline.replace(/^Today's Crisis:\s*/, "")}</h1>
              <p className="mt-2 text-[0.92rem] text-ink/75">{s.tagline}</p>
            </div>
            {c && (
              <div className="w-20 self-start bg-ink">
                <Portrait look={c.look} size={80} label={c.name} />
                <div className="px-1 pb-1 text-center text-[0.58rem] font-bold tracking-wider text-paper">{c.short.toUpperCase()}</div>
              </div>
            )}
          </div>
          <div className="border-t border-ink/20 p-4">
            {mine ? (
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-[0.66rem] font-extrabold tracking-[0.18em] text-ink/60">YOU FILED</div>
                  <div className="display text-lg leading-tight font-bold">{mine.splash}</div>
                </div>
                <div className="text-2xl font-extrabold tabular-nums text-tally">{mine.score}</div>
              </div>
            ) : (
              <Link href={`/play/${s.id}?daily=1`} onClick={() => track("daily_play", { scenario: s.id })} className="flex min-h-12 w-full items-center justify-center rounded-[6px] bg-ink font-bold text-paper">
                Play today&apos;s crisis
              </Link>
            )}
          </div>
        </section>

        <section className="mt-5 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-[6px] border border-line p-3">
            <div className="label">Streak</div>
            <div className="text-2xl font-bold tabular-nums">{hydrated ? streak(save.runs, d.day) : 0}</div>
            <div className="text-[0.72rem] text-dim">One missed day is forgiven.</div>
          </div>
          <div className="rounded-[6px] border border-line p-3">
            <div className="label">Prediction points</div>
            <div className="text-2xl font-bold tabular-nums">{hydrated ? save.predictions : 0}</div>
            <div className="text-[0.72rem] text-dim">Guess what most players pick. Scored separately.</div>
          </div>
        </section>

        <section className="mt-6 rounded-[6px] border border-line p-4">
          <h2 className="label">Today&apos;s board</h2>
          {!cloudEnabled ? (
            <p className="text-[0.9rem] text-paper-2">The leaderboard isn&apos;t switched on yet. When it is, everyone&apos;s daily scores and endings show here. No made-up numbers in the meantime.</p>
          ) : !board ? (
            <div className="h-16 animate-pulse rounded bg-line/50" />
          ) : board.players === 0 ? (
            <p className="text-[0.9rem] text-paper-2">Nobody has filed yet today. You could be first.</p>
          ) : (
            <>
              <p className="text-[0.9rem] text-paper-2">{board.players.toLocaleString()} players so far.</p>
              <ol className="mt-3 divide-y divide-line">
                {board.top.map((t, i) => (
                  <li key={i} className="flex justify-between py-1.5 text-[0.92rem]">
                    <span>
                      <span className="mr-2 inline-block w-5 tabular-nums text-dim">{i + 1}</span>
                      {t.handle}
                    </span>
                    <span className="font-semibold tabular-nums">{t.score}</span>
                  </li>
                ))}
              </ol>
              {board.endings.length > 0 && (
                <div className="mt-4 space-y-1.5">
                  {board.endings.map((e) => (
                    <div key={e.id}>
                      <div className="flex justify-between text-[0.8rem]">
                        <span>{e.title}</span>
                        <span className="tabular-nums text-dim">{e.share}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-line">
                        <div className="h-full rounded-full bg-tally" style={{ width: `${e.share}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </section>

        {past.length > 0 && (
          <section className="mt-6">
            <h2 className="label">Your last dailies</h2>
            <ul className="divide-y divide-line">
              {past.map((r) => (
                <li key={r.id} className="flex justify-between gap-3 py-2 text-[0.9rem]">
                  <span>
                    <span className="mr-2 text-dim tabular-nums">{r.day?.slice(5)}</span>
                    {r.splash}
                  </span>
                  <span className="tabular-nums">{r.score}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        <div className="mt-8">
          <Button href="/play" tone="ghost" className="w-full">
            Play something else
          </Button>
        </div>
      </div>
    </Shell>
  );
}
