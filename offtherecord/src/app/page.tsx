"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ModeArt, Wordmark } from "@/components/Art";
import { Portrait } from "@/components/Portrait";
import { Shell } from "@/components/Shell";
import { WorldMap, type Hotspot } from "@/components/game/WorldMap";
import { Button, MODE_LINE, MODE_NAME, Rule } from "@/components/ui";
import type { Mode } from "@/engine/types";
import { track } from "@/lib/analytics";
import { useLibrary } from "@/lib/library";
import { levelFor, streak, xpFor } from "@/lib/progress";
import { useHydrated, useSave } from "@/lib/store";

// Decorative pings on the title screen: where the scenarios in the library are set. Not real events.
const HOTSPOTS: Hotspot[] = [
  { id: "a", country: "iran", kind: "event" },
  { id: "b", country: "brazil", kind: "fire" },
  { id: "c", country: "india", kind: "event" },
  { id: "d", country: "united-states-of-america", kind: "you" },
  { id: "e", country: "nigeria", kind: "fire" },
  { id: "f", country: "japan", kind: "event" },
];

function Countdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const t0 = setTimeout(() => setNow(Date.now()), 0);
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => {
      clearTimeout(t0);
      clearInterval(t);
    };
  }, []);
  if (now === null) return null;
  const end = new Date();
  end.setUTCHours(24, 0, 0, 0);
  const mins = Math.max(0, Math.floor((end.getTime() - now) / 60000));
  return <span className="tabular-nums">Next crisis in {Math.floor(mins / 60)}h {mins % 60}m</span>;
}

export default function Home() {
  const lib = useLibrary();
  const save = useSave();
  const hydrated = useHydrated();
  const daily = lib.daily;
  const ds = lib.scenarios.find((s) => s.id === daily.scenario)!;
  const dc = daily.character ? lib.characters[daily.character] : null;
  const playedToday = save.runs.some((r) => r.day === daily.day);
  const xp = xpFor(save.runs);
  const level = levelFor(xp);
  const st = streak(save.runs, daily.day);
  const current = save.current ? lib.scenarios.find((s) => s.id === save.current!.scenario) : null;
  const firstTime = hydrated && save.runs.length === 0;

  useEffect(() => {
    track("visit", { returning: save.runs.length > 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Shell>
      {/* Title screen */}
      <section className="relative -mx-4 flex h-[64dvh] min-h-[430px] flex-col justify-end overflow-hidden md:mx-0 md:rounded-b-[10px]">
        <div className="pointer-events-none absolute inset-0 opacity-75">
          <WorldMap view={[0, 40, 1000, 440]} labels={false} hotspots={HOTSPOTS} className="h-full" />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(15_14_12/0.5)_0%,rgb(15_14_12/0)_35%,rgb(15_14_12/0.8)_68%,#0f0e0c_100%)]" />
        <div className="rise relative px-5 pb-6">
          <h1>
            <Wordmark size="lg" />
          </h1>
          <p className="display mt-3 max-w-md text-[1.25rem] leading-snug text-paper-2 italic">Change one decision. Swerve the world.</p>
          <div className="mt-5 grid gap-2 sm:flex sm:items-center">
            {hydrated && current && save.current ? (
              <Button href={`/play/${current.id}${save.current.daily ? "?daily=1" : ""}`} className="min-h-14 text-[1.05rem] uppercase">
                Continue · {current.title}
              </Button>
            ) : (
              <Button href={firstTime ? "/play/leader-swap" : `/play/${daily.scenario}?daily=1`} className="min-h-14 text-[1.05rem] uppercase">
                {firstTime ? "Play · 3 minutes" : playedToday ? "Replay today's crisis" : "Play today's crisis"}
              </Button>
            )}
            <span className="flex flex-wrap gap-2 text-[0.72rem] font-bold">
              <span className="rounded-full border border-line bg-black/70 px-2.5 py-1">{hydrated ? level.name.toUpperCase() : "ROOKIE"}</span>
              {hydrated && st > 0 && <span className="rounded-full border border-amber/60 bg-black/70 px-2.5 py-1 text-amber">{st}-DAY STREAK</span>}
              <span className="rounded-full border border-line bg-black/70 px-2.5 py-1 text-dim">NO SIGN-UP · SATIRE</span>
            </span>
          </div>
        </div>
      </section>

      {/* Today's crisis: the front page */}
      <section aria-labelledby="daily" className="rise mt-2" style={{ animationDelay: "80ms" }}>
        <Link href={`/play/${daily.scenario}?daily=1`} className="paper group relative block overflow-hidden rounded-[4px] shadow-[0_30px_60px_-30px_rgb(0_0_0/0.9)]" onClick={() => track("daily_play", { scenario: daily.scenario })}>
          <div className="flex items-center justify-between border-b-2 border-ink px-4 py-2">
            <span className="display text-lg font-bold italic">The Morning Record</span>
            <span className="flex items-center gap-2 text-[0.7rem] font-bold tracking-[0.18em] text-tally">
              <span className="tally" data-on />
              TODAY&apos;S CRISIS
            </span>
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-4 p-4 pb-5">
            <div>
              <h2 id="daily" className="display text-[2.1rem] leading-[1.02] font-extrabold">
                {daily.headline.replace(/^Today's Crisis:\s*/, "")}
              </h2>
              <p className="mt-3 text-[0.95rem] leading-snug text-ink/80">{ds.tagline}</p>
              <p className="mt-3 text-[0.8rem] font-semibold text-ink/60">
                {MODE_NAME[ds.mode]} · {ds.title}
                {dc ? ` · You play ${dc.name}` : ""}
              </p>
            </div>
            {dc ? (
              <div className="w-24 overflow-hidden rounded-[2px] bg-ink">
                <Portrait look={dc.look} size={96} label={dc.name} />
              </div>
            ) : (
              <ModeArt mode={ds.mode} className="w-24 rounded-[2px] bg-ink p-1" />
            )}
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-ink/20 px-4 py-3">
            <span className="text-[0.78rem] text-ink/70">Same crisis for everyone today.{hydrated ? " " : ""}{hydrated && <Countdown />}</span>
            <span className="rounded-[4px] bg-ink px-4 py-2.5 text-sm font-bold text-paper transition group-hover:bg-tally group-hover:text-ink">{playedToday ? "Play again" : "Play now"}</span>
          </div>
        </Link>
      </section>

      {/* Modes */}
      <section aria-labelledby="modes" className="mt-10">
        <div className="mb-4 flex items-end justify-between">
          <h2 id="modes" className="display text-[1.7rem] font-bold italic">
            Pick your poison
          </h2>
          <Link href="/play" className="text-sm font-semibold text-dim hover:text-paper">
            All scenarios →
          </Link>
        </div>
        <div className="grid gap-3">
          {(["whatif", "conspiracy", "chaos"] as Mode[]).map((m, i) => {
            const count = lib.scenarios.filter((s) => s.mode === m).length;
            return (
              <Link key={m} href={`/play?mode=${m}`} className={`m-${m} deal group relative grid grid-cols-[1fr_7.5rem] items-center overflow-hidden rounded-[6px] border border-line bg-soot transition hover:border-[var(--mode)]`} style={{ animationDelay: `${160 + i * 70}ms` }}>
                <span className="absolute inset-y-0 left-0 w-1 bg-[var(--mode)]" />
                <span className="py-4 pl-5">
                  <span className="kicker block">{count} scenarios</span>
                  <span className="display block text-[1.75rem] leading-tight font-bold">{MODE_NAME[m]}</span>
                  <span className="mt-1 block text-[0.88rem] text-paper-2">{MODE_LINE[m]}</span>
                </span>
                <ModeArt mode={m} className="h-24 w-full transition group-hover:scale-105" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Progress */}
      <section className="mt-10">
        <Rule />
        <div className="grid grid-cols-[1fr_auto] items-center gap-4 py-5">
          <div>
            <span className="kicker block">Your standing</span>
            <span className="display text-2xl font-bold">{hydrated ? level.name : "Rookie"}</span>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-line">
              <div className="h-full bg-brass transition-all" style={{ width: `${Math.round((hydrated ? level.progress : 0) * 100)}%` }} />
            </div>
            <p className="mt-2 text-[0.82rem] text-dim">
              {hydrated && level.next ? `${level.toNext} XP to ${level.next}` : "Top rank reached"}
              {hydrated && st > 0 ? ` · ${st}-day streak` : ""}
            </p>
          </div>
          <Link href="/profile" className="text-right">
            <span className="display block text-3xl font-bold tabular-nums">{hydrated ? save.runs.length : 0}</span>
            <span className="text-[0.75rem] text-dim">games on record</span>
          </Link>
        </div>
        <Rule />
      </section>

      {/* Featured */}
      <section className="mt-8 mb-10">
        <span className="kicker block">Featured this week</span>
        {(() => {
          const week = Math.floor(Date.parse(daily.day) / (7 * 86_400_000));
          const f = lib.scenarios[week % lib.scenarios.length];
          return (
            <Link href={`/play/${f.id}`} className={`m-${f.mode} mt-2 block rounded-[6px] border border-line p-4 hover:border-[var(--mode)]`}>
              <span className="display block text-[1.6rem] leading-tight font-bold">{f.title}</span>
              <span className="mt-1 block text-paper-2">{f.tagline}</span>
              <span className="mt-3 block text-[0.8rem] text-dim">
                {MODE_NAME[f.mode]} · {f.minutes} min · {f.difficulty === "intro" ? "Easy start" : f.difficulty === "hard" ? "Hard" : "Medium"}
              </span>
            </Link>
          );
        })()}
        <p className="mt-6 text-[0.72rem] leading-relaxed text-dim">
          WorldSwerve is satire and fiction. Real public figures appear as fictionalised characters in clearly labelled hypotheticals. Nothing here is news, a prediction or a real statement. Conspiracy cases use invented people and evidence only. <Link href="/about" className="underline">About</Link>
        </p>
      </section>
    </Shell>
  );
}
