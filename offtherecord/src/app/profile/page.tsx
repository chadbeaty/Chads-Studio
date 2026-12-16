"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Portrait } from "@/components/Portrait";
import { Shell } from "@/components/Shell";
import { Button, MODE_NAME } from "@/components/ui";
import { setHandle, signOut, syncPredictions, uploadRuns, useMe } from "@/lib/account";
import { today } from "@/lib/daily";
import { useLibrary } from "@/lib/library";
import { ACHIEVEMENTS, endingsByScenario, LEVELS, levelFor, streak, xpFor } from "@/lib/progress";
import { resetSave, useHydrated, useSave } from "@/lib/store";
import { cloudEnabled } from "@/lib/supabase/client";

export default function Profile() {
  const save = useSave();
  const hydrated = useHydrated();
  const lib = useLibrary();
  const { me } = useMe();
  const [name, setName] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  useEffect(() => {
    void syncPredictions();
    if (me) void uploadRuns();
  }, [me]);

  const runs = hydrated ? save.runs : [];
  const xp = xpFor(runs);
  const lvl = levelFor(xp);
  const st = streak(runs, today());
  const endings = endingsByScenario(runs);
  const earned = ACHIEVEMENTS.filter((a) => a.earned(runs)).map((a) => a.id);
  const favourite = (() => {
    const n: Record<string, number> = {};
    for (const r of runs) if (r.character) n[r.character] = (n[r.character] ?? 0) + 1;
    const top = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
    return top ? lib.characters[top[0]] : null;
  })();

  return (
    <Shell>
      <div className="pt-6 pb-10">
        {/* The credential */}
        <section className="rise paper relative overflow-hidden rounded-[6px] p-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-[0.62rem] font-extrabold tracking-[0.2em] text-ink/60">PRESS CREDENTIAL · OFF THE RECORD</div>
              <h1 className="display mt-1 text-[2rem] leading-none font-extrabold italic">{me?.handle ?? (me ? "Unnamed reporter" : "Guest reporter")}</h1>
              <div className="mt-1 text-sm font-bold text-tally">{lvl.name.toUpperCase()}</div>
            </div>
            <div className="w-16 bg-ink">{favourite ? <Portrait look={favourite.look} size={64} label={`Most played: ${favourite.name}`} /> : <div className="h-20" />}</div>
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-ink/15">
            <div className="h-full bg-tally" style={{ width: `${Math.round(lvl.progress * 100)}%` }} />
          </div>
          <div className="mt-1 flex justify-between text-[0.75rem] text-ink/70">
            <span>{xp.toLocaleString()} XP</span>
            <span>{lvl.next ? `${lvl.toNext} to ${lvl.next}` : "Top level"}</span>
          </div>
          <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-ink/20 pt-3 text-sm">
            <div>
              <dt className="text-[0.66rem] font-bold tracking-widest text-ink/55">GAMES</dt>
              <dd className="text-xl font-bold tabular-nums">{runs.length}</dd>
            </div>
            <div>
              <dt className="text-[0.66rem] font-bold tracking-widest text-ink/55">STREAK</dt>
              <dd className="text-xl font-bold tabular-nums">{st} {st === 1 ? "day" : "days"}</dd>
            </div>
            <div>
              <dt className="text-[0.66rem] font-bold tracking-widest text-ink/55">PREDICTIONS</dt>
              <dd className="text-xl font-bold tabular-nums">{save.predictions} pts</dd>
            </div>
          </dl>
          <p className="mt-2 text-[0.72rem] text-ink/60">Streaks forgive one missed day.</p>
        </section>

        {/* Levels */}
        <section className="mt-6">
          <h2 className="label">The ladder</h2>
          <ol className="flex gap-1">
            {LEVELS.map((l, i) => (
              <li key={l.name} className={`flex-1 rounded-[3px] px-1.5 py-2 text-center text-[0.62rem] font-bold leading-tight ${i <= lvl.index ? "bg-brass text-ink" : "border border-line text-dim"}`}>
                {l.name}
              </li>
            ))}
          </ol>
        </section>

        {/* Achievements */}
        <section className="mt-8">
          <h2 className="label">
            Achievements · {earned.length}/{ACHIEVEMENTS.length}
          </h2>
          <ul className="grid grid-cols-2 gap-2">
            {ACHIEVEMENTS.map((a) => {
              const on = earned.includes(a.id);
              return (
                <li key={a.id} className={`rounded-[6px] border px-3 py-2.5 ${on ? "border-brass/70" : "border-line opacity-60"}`}>
                  <div className={`text-[0.92rem] font-bold ${on ? "text-brass" : ""}`}>{a.name}</div>
                  <div className="text-[0.76rem] text-dim">{a.community && !cloudEnabled ? "Needs community features (coming)." : a.text}</div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Endings */}
        <section className="mt-8">
          <h2 className="label">Endings found</h2>
          <ul className="divide-y divide-line rounded-[6px] border border-line">
            {lib.scenarios.map((s) => {
              const e = endings[s.id];
              const n = e?.seen.length ?? 0;
              return (
                <li key={s.id}>
                  <Link href={`/play/${s.id}`} className="flex items-center justify-between gap-3 px-3 py-2.5">
                    <span>
                      <span className="block text-[0.95rem] font-semibold">{s.title}</span>
                      <span className="block text-[0.72rem] text-dim">{MODE_NAME[s.mode]}</span>
                    </span>
                    <span className="flex gap-1" aria-label={`${n} of ${s.endings.length} endings`}>
                      {s.endings.map((x) => (
                        <span key={x.id} className={`h-3 w-2 rounded-[1px] ${e?.seen.includes(x.id) ? "bg-tally" : "bg-line"}`} />
                      ))}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Recent */}
        {runs.length > 0 && (
          <section className="mt-8">
            <h2 className="label">Recent front pages</h2>
            <ul className="grid gap-2">
              {[...runs]
                .reverse()
                .slice(0, 6)
                .map((r) => (
                  <li key={r.id} className="flex items-baseline justify-between gap-3 border-b border-line pb-2">
                    <span className="display text-[1.02rem] leading-tight font-bold">{r.splash}</span>
                    <span className="shrink-0 text-sm tabular-nums text-dim">{r.score}</span>
                  </li>
                ))}
            </ul>
          </section>
        )}

        {/* Account */}
        <section className="mt-8 rounded-[6px] border border-line p-4">
          <h2 className="label">Account</h2>
          {!cloudEnabled && <p className="text-[0.92rem] text-paper-2">Accounts aren&apos;t switched on yet. Your games are saved on this phone.</p>}
          {cloudEnabled && !me && (
            <>
              <p className="text-[0.92rem] text-paper-2">You&apos;re playing as a guest. Sign up to keep your games if you change phones.</p>
              <Button href="/signin" className="mt-3">
                Get a press pass
              </Button>
            </>
          )}
          {cloudEnabled && me && (
            <div className="space-y-3">
              <p className="text-[0.9rem] text-paper-2">Signed in{me.email ? ` as ${me.email}` : ""}.</p>
              <form
                className="flex gap-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setMsg((await setHandle(name)) ?? "Saved.");
                }}
              >
                <input className="field" placeholder={me.handle ?? "Leaderboard name"} value={name} onChange={(e) => setName(e.target.value)} maxLength={24} aria-label="Leaderboard name" />
                <Button type="submit" tone="ghost">
                  Save
                </Button>
              </form>
              {msg && <p className="text-sm text-paper-2">{msg}</p>}
              <div className="flex flex-wrap gap-2">
                {(me.role === "admin" || me.role === "moderator") && (
                  <Button href="/admin" tone="brass">
                    Newsroom (admin)
                  </Button>
                )}
                <Button tone="ghost" onClick={() => void signOut()}>
                  Sign out
                </Button>
              </div>
            </div>
          )}
        </section>

        <section className="mt-6 text-sm">
          {!confirmReset ? (
            <button onClick={() => setConfirmReset(true)} className="min-h-11 text-dim underline underline-offset-4">
              Erase everything on this phone
            </button>
          ) : (
            <div className="rounded-[6px] border border-tally/60 p-3">
              <p>This deletes every game, ending and achievement saved on this phone. It can&apos;t be undone.</p>
              <div className="mt-3 flex gap-2">
                <Button
                  onClick={() => {
                    resetSave();
                    setConfirmReset(false);
                  }}
                >
                  Erase it
                </Button>
                <Button tone="ghost" onClick={() => setConfirmReset(false)}>
                  Keep it
                </Button>
              </div>
            </div>
          )}
          <p className="mt-4">
            <Link href="/about" className="text-dim underline underline-offset-4">
              About, satire policy and privacy
            </Link>
          </p>
        </section>
      </div>
    </Shell>
  );
}
