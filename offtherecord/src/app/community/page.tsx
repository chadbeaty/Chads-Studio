"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Shell } from "@/components/Shell";
import { Button, MODE_NAME } from "@/components/ui";
import { api } from "@/lib/account";
import { useLibrary } from "@/lib/library";
import { bestScores } from "@/lib/progress";
import { useHydrated, useSave } from "@/lib/store";
import { cloudEnabled } from "@/lib/supabase/client";

interface Rankings {
  week: { handle: string; points: number }[];
  predictors: { handle: string; points: number }[];
  popular: { scenario: string; plays: number }[];
  verdicts: { scenario: string; splash: string; verdict: string; votes: number }[];
  community: { id: string; title: string; tagline: string; author: string; plays: number }[];
}

const VERDICT: Record<string, string> = { genius: "Genius", lucky: "Got lucky", reckless: "Reckless", villain: "Villain arc" };
type Tab = "rankings" | "verdicts" | "made";

export default function Community() {
  const lib = useLibrary();
  const save = useSave();
  const hydrated = useHydrated();
  const [tab, setTab] = useState<Tab>("rankings");
  const [data, setData] = useState<Rankings | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!cloudEnabled) return;
    void api<Rankings>("/api/community/rankings").then((r) => (r.ok ? setData(r.data) : setFailed(true)));
  }, []);

  const best = hydrated ? bestScores(save.runs) : {};
  const title = (id: string) => lib.scenarios.find((s) => s.id === id)?.title ?? id;

  return (
    <Shell>
      <div className="pt-6 pb-10">
        <div className="kicker">THE WIRE</div>
        <h1 className="display mt-1 text-[2.4rem] leading-none font-extrabold italic">Community</h1>
        <p className="mt-2 text-paper-2">Who&apos;s winning, what people think of each other&apos;s calls, and scenarios written by players.</p>

        <div className="mt-5 grid grid-cols-3 gap-1 rounded-[6px] bg-soot p-1" role="tablist">
          {(
            [
              ["rankings", "Rankings"],
              ["verdicts", "Verdicts"],
              ["made", "Player-made"],
            ] as [Tab, string][]
          ).map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`min-h-10 rounded-[4px] text-[0.85rem] font-bold ${tab === id ? "bg-paper text-ink" : "text-paper-2"}`}>
              {label}
            </button>
          ))}
        </div>

        {(!cloudEnabled || failed) && (
          <section className="mt-5 rounded-[6px] border border-dashed border-line p-4">
            <h2 className="font-bold">The wire is quiet for now.</h2>
            <p className="mt-1 text-[0.92rem] text-paper-2">
              {failed ? "We couldn't reach the server. Try again in a bit." : "Rankings, votes and player-made scenarios switch on once the game's online database is connected. We don't show invented numbers, so this stays empty until real players fill it."}
            </p>
          </section>
        )}

        {tab === "rankings" && (
          <>
            {data && (
              <>
                <Ranked title="Top reporters this week" rows={data.week.map((w) => ({ name: w.handle, value: `${w.points.toLocaleString()} pts` }))} empty="No ranked games this week yet." />
                <Ranked title="Best at predicting the majority" rows={data.predictors.map((w) => ({ name: w.handle, value: `${w.points} pts` }))} empty="No predictions scored yet." />
                <Ranked title="Most played this week" rows={data.popular.map((p) => ({ name: title(p.scenario), value: `${p.plays}` }))} empty="Nothing played yet." />
              </>
            )}
            <section className="mt-6">
              <h2 className="label">Your best scores</h2>
              <ul className="divide-y divide-line rounded-[6px] border border-line">
                {lib.scenarios.map((s) => (
                  <li key={s.id} className="flex justify-between px-3 py-2 text-[0.92rem]">
                    <span>
                      {s.title} <span className="text-[0.72rem] text-dim">· {MODE_NAME[s.mode]}</span>
                    </span>
                    <span className="tabular-nums">{best[s.id] ?? "—"}</span>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}

        {tab === "verdicts" && data && (
          <section className="mt-5">
            <h2 className="label">The People&apos;s Verdict</h2>
            {data.verdicts.length === 0 ? (
              <p className="text-[0.92rem] text-paper-2">No verdicts yet. Finish a game and vote on how it went.</p>
            ) : (
              <ul className="grid gap-2">
                {data.verdicts.map((v, i) => (
                  <li key={i} className="rounded-[6px] border border-line p-3">
                    <div className="text-[0.7rem] text-dim">{title(v.scenario)}</div>
                    <div className="display text-[1.1rem] leading-tight font-bold">{v.splash}</div>
                    <div className="mt-1 text-[0.85rem]">
                      Verdict: <b className="text-brass">{VERDICT[v.verdict] ?? v.verdict}</b> <span className="text-dim">({v.votes} votes)</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {tab === "made" && (
          <section className="mt-5">
            {data && data.community.length > 0 ? (
              <ul className="grid gap-2">
                {data.community.map((s) => (
                  <li key={s.id}>
                    <Link href={`/play/${s.id}`} className="block rounded-[6px] border border-line p-3 hover:border-paper-2">
                      <div className="display text-[1.2rem] leading-tight font-bold">{s.title}</div>
                      <div className="text-[0.86rem] text-paper-2">{s.tagline}</div>
                      <div className="mt-1 text-[0.72rem] text-dim">
                        by {s.author} · {s.plays} plays
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              data && <p className="text-[0.92rem] text-paper-2">No player scenarios published yet.</p>
            )}
            <Button href="/create" tone="brass" className="mt-5 w-full">
              Write your own scenario
            </Button>
          </section>
        )}
      </div>
    </Shell>
  );
}

function Ranked({ title, rows, empty }: { title: string; rows: { name: string; value: string }[]; empty: string }) {
  return (
    <section className="mt-6">
      <h2 className="label">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-[0.9rem] text-paper-2">{empty}</p>
      ) : (
        <ol className="divide-y divide-line rounded-[6px] border border-line">
          {rows.map((r, i) => (
            <li key={i} className="flex justify-between px-3 py-2 text-[0.92rem]">
              <span>
                <span className="mr-2 inline-block w-5 tabular-nums text-dim">{i + 1}</span>
                {r.name}
              </span>
              <span className="font-semibold tabular-nums">{r.value}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
