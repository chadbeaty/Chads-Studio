"use client";
import { useState } from "react";
import { TRAIT_LABELS } from "@/content/characters";
import type { Character, DecisionScenario, TraitKey } from "@/engine/types";
import { relationOf, counterpartFor } from "@/engine/sim";
import { sfx } from "@/lib/sfx";
import { Portrait } from "../Portrait";

const SHOW: TraitKey[] = ["influence", "negotiation", "risk", "perception", "leverage", "strategy", "chaos"];

/** Player select: the chosen credential big in the middle, the person across the table beside it, the roster along the bottom. */
export function CharacterPicker({ scenario, characters, onPick, onBack }: { scenario: DecisionScenario; characters: Record<string, Character>; onPick: (id: string) => void; onBack?: () => void }) {
  const cast = scenario.cast.map((id) => characters[id]).filter(Boolean);
  const [sel, setSel] = useState(cast[0]?.id);
  const c = characters[sel];
  const them = characters[counterpartFor(scenario, sel)];
  const rel = c && them ? relationOf(c, them) : "neutral";
  const only = scenario.rounds.flatMap((r) => r.beats.flatMap((b) => b.choices.filter((x) => x.requires && "char" in x.requires && x.requires.char.includes(sel)))).length;

  return (
    <div className={`fixed inset-0 z-50 flex flex-col bg-black pt-[var(--safe-t)] m-${scenario.mode}`}>
      <header className="flex h-12 shrink-0 items-center gap-2 px-2">
        {onBack && (
          <button onClick={onBack} className="grid h-10 w-10 place-items-center rounded-[6px] text-paper-2 hover:bg-panel" aria-label="Back">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
              <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
        <h2 className="display text-[1.5rem] font-black italic">Choose your player</h2>
      </header>

      {c && (
        <div key={c.id} className="min-h-0 flex-1 overflow-y-auto px-4">
          {/* Face-off */}
          <div className="relative mx-auto grid max-w-md grid-cols-[1fr_auto_0.62fr] items-end gap-2 pt-2">
            <div className="halftone rise overflow-hidden rounded-[8px] border-2 border-[var(--mode)] bg-black">
              <Portrait look={c.look} size={220} label={c.name} mood="smug" />
            </div>
            <div className="display self-center pb-6 text-[1.6rem] font-black text-tally italic">vs</div>
            {them ? (
              <div className="rise text-center" style={{ animationDelay: "0.1s" }}>
                <div className="halftone overflow-hidden rounded-[8px] border border-line bg-black opacity-85">
                  <Portrait look={them.look} size={130} label={them.name} mood={rel === "rival" ? "angry" : rel === "ally" ? "pleased" : "calm"} />
                </div>
                <div className="mt-1 truncate text-[0.72rem] font-bold">{them.short}</div>
                <div className={`text-[0.6rem] font-extrabold tracking-[0.14em] ${rel === "rival" ? "text-tally" : rel === "ally" ? "text-phosphor" : "text-dim"}`}>{rel === "rival" ? "RIVAL" : rel === "ally" ? "ALLY" : "ACROSS THE TABLE"}</div>
              </div>
            ) : (
              <span />
            )}
          </div>

          <div className="mx-auto max-w-md">
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <div className="display text-[1.8rem] leading-none font-black">{c.name}</div>
              <span className="text-[0.6rem] font-extrabold tracking-[0.16em] text-tally">SATIRE</span>
            </div>
            <div className="mt-0.5 text-[0.75rem] font-bold tracking-[0.12em] text-[var(--mode)] uppercase">{c.title}</div>

            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
              {SHOW.map((t) => (
                <div key={t} className="flex items-center gap-2">
                  <span className="w-[5.6rem] shrink-0 truncate text-[0.7rem] text-paper-2">{TRAIT_LABELS[t]}</span>
                  <div className="h-[6px] flex-1 overflow-hidden rounded-full bg-line">
                    <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${c.traits[t]}%`, background: c.traits[t] >= 75 ? "#7cf5b4" : c.traits[t] >= 45 ? "#c2a15a" : "#ff3a2e" }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 rounded-[8px] border border-brass/50 bg-[rgb(194_161_90/0.08)] px-3 py-2">
              <div className="text-[0.64rem] font-extrabold tracking-[0.16em] text-brass">★ SPECIAL · {c.ability.name.toUpperCase()}</div>
              <p className="mt-0.5 text-[0.86rem] leading-snug">{c.ability.text}</p>
            </div>
            <p className="mt-2 text-[0.8rem] leading-snug text-dim">
              <span className="text-phosphor">+</span> {c.strengths.join(", ")} <span className="ml-1 text-tally">−</span> {c.weaknesses.join(", ")}
              {only > 0 && <span className="text-brass"> · {only} move{only > 1 ? "s" : ""} only {c.short} can make</span>}
            </p>
          </div>
        </div>
      )}

      <div className="shrink-0 border-t border-line bg-soot pb-[calc(0.75rem+var(--safe-b))]">
        <div className="scroll-x flex gap-2 px-3 pt-3" role="radiogroup" aria-label="Character">
          {cast.map((x) => (
            <button
              key={x.id}
              role="radio"
              aria-checked={sel === x.id}
              aria-label={x.name}
              onClick={() => {
                sfx("tap");
                setSel(x.id);
              }}
              className={`halftone w-[3.6rem] shrink-0 overflow-hidden rounded-[6px] border-2 bg-black transition ${sel === x.id ? "-translate-y-1 border-[var(--mode)]" : "border-transparent opacity-60 hover:opacity-100"}`}
            >
              <Portrait look={x.look} size={56} label={x.name} />
            </button>
          ))}
        </div>
        {c && (
          <div className="px-3 pt-3">
            <button
              onClick={() => {
                sfx("commit");
                onPick(c.id);
              }}
              className="flex min-h-13 w-full items-center justify-center rounded-[10px] bg-tally text-[1.05rem] font-black tracking-[0.04em] text-[#1a0503] uppercase transition active:scale-[0.98]"
            >
              Play as {c.short}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
