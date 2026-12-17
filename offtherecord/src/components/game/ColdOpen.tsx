"use client";
import Link from "next/link";
import { useState } from "react";
import { isCase, type Character, type Scenario } from "@/engine/types";
import { ModeArt } from "../Art";
import { Portrait } from "../Portrait";
import { Report } from "../Report";
import { MODE_NAME, Paras, Satire } from "../ui";
import { sfx } from "@/lib/sfx";
import { WorldMap } from "./WorldMap";

/** The cold open: a full-screen title card over the live theatre of the crisis. One line of story, one button. */
export function ColdOpen({
  scenario,
  daily,
  seen,
  firstTime,
  practice,
  fixed,
  onGo,
}: {
  scenario: Scenario;
  daily: boolean;
  seen: number;
  firstTime: boolean;
  practice: boolean;
  fixed?: Character;
  onGo: () => void;
}) {
  const [story, setStory] = useState(false);
  const paras = scenario.hook.split(/\n\n+/);
  const caseFile = isCase(scenario);
  const how = caseFile
    ? ["Pin evidence and string it together", "Grill witnesses, send exhibits to the lab", "Name who did it before the clock runs out"]
    : scenario.timer
      ? [`${scenario.timer} seconds a call. Freeze and the world decides`, "Fires keep burning until you put them out", "Bluff for big swings. It can backfire"]
      : ["Pick a move. Dots show what it touches", "Countries react on their own", "Old decisions come back for you"];

  return (
    <div className={`fixed inset-0 z-50 flex flex-col overflow-hidden bg-black m-${scenario.mode}`}>
      <div className="pointer-events-none absolute inset-0 opacity-70">
        {!caseFile && scenario.theater ? (
          <WorldMap view={scenario.theater} actors={scenario.actors} labels={false} className="h-full" />
        ) : (
          <div className="halftone grid h-full place-items-center">
            <ModeArt mode={scenario.mode} className="h-[60%] w-[60%] text-[var(--mode)] opacity-30" />
          </div>
        )}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(15_14_12/0.55)_0%,rgb(15_14_12/0.1)_30%,rgb(15_14_12/0.85)_58%,#0f0e0c_75%)]" />

      <header className="relative flex items-center justify-between px-3 pt-[calc(0.6rem+var(--safe-t))]">
        <Link href="/play" className="grid h-10 w-10 place-items-center rounded-[6px] text-paper-2 hover:bg-panel" aria-label="All scenarios">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
            <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
        <span className="flex items-center gap-2 rounded-full bg-black/70 px-3 py-1 text-[0.68rem] font-extrabold tracking-[0.18em] text-[var(--mode)]">
          <span className="tally" data-on="true" />
          {daily ? "TODAY'S CRISIS" : MODE_NAME[scenario.mode].toUpperCase()}
        </span>
      </header>

      <div className="relative mt-auto w-full max-w-xl self-center overflow-y-auto px-5 pb-[calc(1rem+var(--safe-b))]">
        <h1 className="display title-glow rise text-[2.9rem] leading-[0.92] font-black italic">{scenario.title}</h1>
        <p className="rise mt-2 text-[1.02rem] text-paper-2 italic" style={{ animationDelay: "0.15s" }}>
          {scenario.tagline}
        </p>
        <div className="rise mt-4 border-l-2 border-[var(--mode)] pl-3 text-[0.98rem] leading-snug" style={{ animationDelay: "0.3s" }}>
          <p>{paras[0]}</p>
          {story && (
            <div className="mt-2 space-y-2 text-paper-2">
              <Paras text={paras.slice(1).join("\n\n")} />
            </div>
          )}
          {paras.length > 1 && (
            <button onClick={() => setStory(!story)} className="mt-1 text-[0.78rem] font-bold text-[var(--mode)]">
              {story ? "Less" : "The full story"}
            </button>
          )}
        </div>

        <div className="rise mt-4 flex flex-wrap items-center gap-2 text-[0.74rem] font-bold" style={{ animationDelay: "0.45s" }}>
          <span className="rounded-full border border-line bg-black/60 px-2.5 py-1">{scenario.minutes} MIN</span>
          <span className="rounded-full border border-line bg-black/60 px-2.5 py-1">{caseFile ? `${scenario.budget} ACTIONS` : `${scenario.rounds.length} CALLS`}</span>
          <span className="flex items-center gap-1 rounded-full border border-line bg-black/60 px-2.5 py-1" title={`${seen} of ${scenario.endings.length} endings found`}>
            ENDINGS
            {scenario.endings.map((e, i) => (
              <span key={e.id} className={`h-2 w-2 rounded-[1px] ${i < seen ? "bg-[var(--mode)]" : "border border-dim/60"}`} />
            ))}
          </span>
        </div>

        {firstTime && (
          <ol className="rise mt-4 grid gap-1.5" style={{ animationDelay: "0.6s" }}>
            {how.map((h, i) => (
              <li key={h} className="flex items-center gap-2.5 text-[0.86rem] text-paper-2">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--mode)] text-[0.68rem] font-black text-ink">{i + 1}</span>
                {h}
              </li>
            ))}
          </ol>
        )}

        {practice && <p className="mt-3 text-[0.84rem] text-amber">You&apos;ve already filed today&apos;s crisis. This run is practice.</p>}
        {fixed && (
          <div className="mt-3 flex items-center gap-3">
            <div className="halftone h-12 w-10 overflow-hidden rounded-[3px] bg-black">
              <Portrait look={fixed.look} size={40} label={fixed.name} />
            </div>
            <p className="text-[0.86rem]">
              Everyone plays today as <b>{fixed.name}</b>.
            </p>
          </div>
        )}

        <button
          onClick={() => {
            sfx("commit");
            onGo();
          }}
          className="rise mt-5 flex min-h-14 w-full items-center justify-center rounded-[10px] bg-tally text-[1.1rem] font-black tracking-[0.04em] text-[#1a0503] uppercase shadow-[0_0_32px_-6px_#ff3a2e] transition active:scale-[0.98]"
          style={{ animationDelay: "0.7s" }}
        >
          {caseFile ? "Open the file" : fixed ? `Play as ${fixed.short}` : "Choose your player"}
        </button>
        <div className="mt-3 opacity-80">
          <Satire text={scenario.disclaimer ?? ""} />
        </div>
        {scenario.id.startsWith("u-") && (
          <div className="mt-2">
            <Report type="scenario" id={scenario.id} />
          </div>
        )}
      </div>
    </div>
  );
}
