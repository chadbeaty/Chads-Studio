"use client";
import { useState } from "react";
import { TRAIT_LABELS } from "@/content/characters";
import type { Character, DecisionScenario, TraitKey } from "@/engine/types";
import { relationOf, counterpartFor } from "@/engine/sim";
import { Portrait } from "../Portrait";
import { Button } from "../ui";

const SHOW: TraitKey[] = ["influence", "negotiation", "risk", "perception", "leverage", "strategy", "chaos"];

/** Character select: a row of press credentials, one open at a time. */
export function CharacterPicker({ scenario, characters, onPick }: { scenario: DecisionScenario; characters: Record<string, Character>; onPick: (id: string) => void }) {
  const cast = scenario.cast.map((id) => characters[id]).filter(Boolean);
  const [sel, setSel] = useState(cast[0]?.id);
  const c = characters[sel];
  const them = characters[counterpartFor(scenario, sel)];
  const rel = c && them ? relationOf(c, them) : "neutral";
  // Which options in this scenario only this character can take?
  const exclusive = scenario.rounds.flatMap((r) => r.beats.flatMap((b) => b.choices.filter((x) => x.requires))).length;

  return (
    <div className="rise">
      <h2 className="display text-[2rem] leading-none font-bold italic">Who are you?</h2>
      <p className="mt-2 text-[0.92rem] text-paper-2">Each character plays differently: their numbers scale your moves, unlock options and decide who sits across the table.</p>
      <div className="scroll-x -mx-4 mt-5 flex snap-x gap-3 px-4 pb-2" role="radiogroup" aria-label="Character">
        {cast.map((x) => (
          <button
            key={x.id}
            role="radio"
            aria-checked={sel === x.id}
            onClick={() => setSel(x.id)}
            className={`w-[6.4rem] shrink-0 snap-start overflow-hidden rounded-[6px] border text-left transition ${sel === x.id ? "border-tally bg-panel" : "border-line bg-soot opacity-75 hover:opacity-100"}`}
          >
            <div className="halftone">
              <Portrait look={x.look} size={102} label={x.name} />
            </div>
            <div className="px-2 pt-1 pb-2">
              <div className="truncate text-[0.82rem] font-bold">{x.short}</div>
              <div className="truncate text-[0.68rem] text-dim">{x.title}</div>
            </div>
          </button>
        ))}
      </div>

      {c && (
        <section key={c.id} className="rise mt-4 overflow-hidden rounded-[6px] border border-line bg-soot">
          {/* lanyard credential */}
          <div className="flex items-center justify-between bg-paper px-4 py-1.5 text-ink">
            <span className="text-[0.66rem] font-extrabold tracking-[0.2em]">PRESS · ALL ACCESS</span>
            <span className="text-[0.66rem] font-bold tracking-[0.2em] text-tally">SATIRE</span>
          </div>
          <div className="grid grid-cols-[7.5rem_1fr] gap-4 p-4">
            <div className="halftone self-start rounded-[3px] bg-black">
              <Portrait look={c.look} size={120} label={c.name} />
            </div>
            <div>
              <div className="display text-[1.6rem] leading-tight font-bold">{c.name}</div>
              <div className="kicker">{c.title}</div>
              <p className="mt-2 text-[0.88rem] leading-snug text-paper-2">{c.bio}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-2.5 px-4">
            {SHOW.map((t) => (
              <div key={t}>
                <div className="flex justify-between text-[0.74rem] text-paper-2">
                  <span>{TRAIT_LABELS[t]}</span>
                  <span className="tabular-nums">{c.traits[t]}</span>
                </div>
                <div className="mt-1 h-1 rounded-full bg-line">
                  <div className="h-full rounded-full bg-brass" style={{ width: `${c.traits[t]}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 border-t border-line px-4 py-3">
            <div className="text-[0.72rem] font-bold tracking-[0.16em] text-tally">SPECIAL ABILITY · {c.ability.name.toUpperCase()}</div>
            <p className="mt-1 text-[0.9rem]">{c.ability.text}</p>
          </div>
          <div className="grid grid-cols-2 gap-4 border-t border-line px-4 py-3 text-[0.82rem]">
            <div>
              <div className="text-dim">Strong at</div>
              {c.strengths.join(", ")}
            </div>
            <div>
              <div className="text-dim">Weak at</div>
              {c.weaknesses.join(", ")}
            </div>
          </div>
          {them && (
            <p className="border-t border-line px-4 py-3 text-[0.84rem] text-paper-2">
              Across the table: <b className="text-paper">{them.name}</b>
              {rel === "rival" ? ", a rival. Expect resistance." : rel === "ally" ? ", an ally. Doors open that stay shut for others." : "."}
              {exclusive > 0 && " Some options only open for certain characters."}
            </p>
          )}
          <div className="p-4 pt-1">
            <Button onClick={() => onPick(c.id)} className="w-full">
              Play as {c.short}
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
