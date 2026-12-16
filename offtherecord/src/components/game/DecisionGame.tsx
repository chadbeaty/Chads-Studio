"use client";
import { useMemo, useState } from "react";
import { canUseAbility, choose, currentBeat, fill, useForesight as foresight, type Ctx, type LogEntry, type SimState } from "@/engine/sim";
import { Portrait } from "../Portrait";
import { Button, Meter, Redacted, Satire, Tally } from "../ui";

interface Props {
  ctx: Ctx;
  state: SimState;
  daily: boolean;
  onState: (s: SimState) => void;
  onPredict?: (round: number, guess: string) => void;
  predictions?: Record<number, string>;
}

function Meters({ ctx, state, deltas, compact }: { ctx: Ctx; state: SimState; deltas?: Record<string, number>; compact?: boolean }) {
  return (
    <div className={`grid gap-x-4 gap-y-3 ${compact ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2"}`}>
      {ctx.scenario.stats.map((d) => (
        <Meter key={d.key} def={{ ...d, label: fill(d.label, ctx, state), hint: fill(d.hint, ctx, state) }} value={state.stats[d.key]} delta={deltas?.[d.key]} compact={compact} />
      ))}
    </div>
  );
}

const KIND: Record<LogEntry["kind"], string> = {
  choice: "YOUR MOVE",
  event: "DELAYED CONSEQUENCE",
  wildcard: "WILDCARD",
  leak: "OFF THE RECORD · LEAKED",
  buried: "OFF THE RECORD · BURIED",
  ability: "SPECIAL ABILITY",
};

export function DecisionGame({ ctx, state, daily, onState, onPredict, predictions = {} }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [offRecord, setOffRecord] = useState(false);
  const [ability, setAbility] = useState(false);
  const [reveal, setReveal] = useState<{ entries: LogEntry[]; deltas: Record<string, number>; next: SimState } | null>(null);
  const [showMeters, setShowMeters] = useState(false);
  const me = ctx.characters[state.character];
  const them = ctx.characters[state.counterpart];
  const view = useMemo(() => currentBeat(ctx, state), [ctx, state]);
  const t = (s: string) => fill(s, ctx, state);

  if (reveal) {
    const { entries, deltas, next } = reveal;
    const last = next.round >= ctx.scenario.rounds.length;
    const roundOf = (origin: string) => ctx.scenario.rounds.findIndex((r) => r.id === origin.split(".")[0]);
    return (
      <div className="pb-8">
        <div className="space-y-3 pt-5">
          {entries.map((e, i) => (
            <section
              key={i}
              className={`rise overflow-hidden rounded-[6px] border ${e.kind === "choice" ? "border-line bg-soot" : e.kind === "leak" ? "border-tally bg-[rgb(255_58_46/0.08)]" : e.kind === "wildcard" ? "border-amber/60 bg-[rgb(255_176_32/0.06)]" : e.kind === "event" ? "border-brass/60 bg-[rgb(194_161_90/0.07)]" : "border-line bg-soot"}`}
              style={{ animationDelay: `${i * 450}ms` }}
            >
              <div className="flex items-center justify-between px-4 pt-3">
                <span className={`text-[0.68rem] font-extrabold tracking-[0.18em] ${e.kind === "leak" ? "text-tally" : e.kind === "wildcard" ? "text-amber" : e.kind === "event" ? "text-brass" : "text-dim"}`}>{KIND[e.kind]}</span>
                {e.butterfly && e.kind !== "choice" && roundOf(e.origin) >= 0 && <span className="text-[0.68rem] text-dim">from decision {roundOf(e.origin) + 1}</span>}
              </div>
              <h3 className="display px-4 pt-1 text-[1.45rem] leading-tight font-bold">{t(e.headline)}</h3>
              <p className="px-4 pt-1.5 pb-3 text-[0.98rem] leading-relaxed text-paper-2">
                <Redacted delay={i * 450 + 200}>{e.text}</Redacted>
              </p>
              {e.applied.length > 0 && (
                <div className="flex flex-wrap gap-1.5 border-t border-line/60 px-4 py-2.5">
                  {e.applied.map((a) => {
                    const d = ctx.scenario.stats.find((x) => x.key === a.stat)!;
                    return (
                      <span key={a.stat} className={`rounded-[3px] px-2 py-0.5 text-[0.75rem] font-semibold ${a.impact >= 0 ? "bg-[rgb(124_245_180/0.12)] text-phosphor" : "bg-[rgb(255_58_46/0.14)] text-tally"}`}>
                        {t(d.label)} {a.delta > 0 ? `+${a.delta}` : a.delta}
                      </span>
                    );
                  })}
                </div>
              )}
              {e.hidden && e.hidden.length > 0 && <p className="border-t border-line/60 px-4 py-2 text-[0.78rem] text-dim">Held back from the public: {e.hidden.map((h) => `${t(ctx.scenario.stats.find((x) => x.key === h.stat)!.label)} ${h.delta > 0 ? "+" : ""}${h.delta}`).join(", ")}. For now.</p>}
            </section>
          ))}
        </div>
        <section className="rise mt-5 rounded-[6px] border border-line bg-black/40 p-4" style={{ animationDelay: `${entries.length * 450}ms` }}>
          <div className="mb-3 text-[0.68rem] font-extrabold tracking-[0.18em] text-dim">THE WORLD NOW</div>
          <Meters ctx={ctx} state={next} deltas={deltas} />
        </section>
        <div className="sticky bottom-[calc(4.8rem+var(--safe-b))] mt-5 md:bottom-4">
          <Button
            className="w-full"
            onClick={() => {
              setReveal(null);
              onState(next);
              window.scrollTo({ top: 0 });
            }}
          >
            {last ? "Read the front page" : "Next decision"}
          </Button>
        </div>
      </div>
    );
  }

  if (!view) return null;
  const { beat, choices, index, total } = view;
  const speaker = beat.speaker === "me" ? me : beat.speaker === "them" ? them : beat.speaker ? ctx.characters[beat.speaker] : null;
  const quote = beat.quoteBy?.[state.character] ?? beat.quote;
  const abilityReady = canUseAbility(ctx, state);
  const sel = choices.find((c) => c.choice.id === selected);
  const offAllowed = !state.offRecordUsed && (sel ? sel.choice.offRecord !== false : true);

  const commit = () => {
    if (!sel) return;
    const before = state;
    const next = choose(ctx, state, { choice: sel.choice.id, offRecord: offRecord && offAllowed ? true : undefined, ability: ability && abilityReady && me.ability.kind !== "foresight" ? true : undefined });
    const entries = next.log.slice(before.log.length);
    const deltas: Record<string, number> = {};
    for (const k of Object.keys(next.stats)) if (next.stats[k] !== before.stats[k]) deltas[k] = next.stats[k] - before.stats[k];
    setReveal({ entries, deltas, next });
    setSelected(null);
    setOffRecord(false);
    setAbility(false);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="pb-8">
      {/* Progress: pages of the night */}
      <div className="flex items-center gap-3 pt-4">
        <div className="flex flex-1 gap-1" aria-label={`Decision ${index + 1} of ${total}`}>
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={`h-1 flex-1 rounded-full ${i < index ? "bg-paper-2" : i === index ? "bg-tally" : "bg-line"}`} />
          ))}
        </div>
        <span className="text-[0.75rem] tabular-nums text-dim">
          {index + 1}/{total}
        </span>
      </div>

      <section key={beat.id + index} className="rise pt-5">
        <div className="kicker">{t(beat.kicker)}</div>
        <h2 className="display mt-1 text-[2.15rem] leading-[1.02] font-bold">{t(beat.headline)}</h2>
        <p className="mt-3 text-[1.02rem] leading-relaxed text-paper-2">{t(beat.bodyBy?.[state.character] ?? beat.body)}</p>
        {quote && (
          <figure className="mt-4 grid grid-cols-[3.4rem_1fr] items-center gap-3 rounded-[6px] border-l-2 border-tally bg-soot p-3">
            <div className="halftone overflow-hidden rounded-[3px] bg-black">{speaker ? <Portrait look={speaker.look} size={54} label={speaker.name} /> : <div className="grid h-[68px] place-items-center text-xs font-bold text-dim">{beat.speaker}</div>}</div>
            <blockquote>
              <p className="display text-[1.08rem] leading-snug italic">“{t(quote)}”</p>
              <figcaption className="mt-1 text-[0.74rem] text-dim">{speaker?.name ?? beat.speaker}</figcaption>
            </blockquote>
          </figure>
        )}
      </section>

      {/* World meters, folded to save space */}
      <button onClick={() => setShowMeters((v) => !v)} className="mt-4 flex w-full items-center justify-between rounded-[6px] border border-line px-3 py-2.5 text-left" aria-expanded={showMeters}>
        <span className="text-[0.72rem] font-extrabold tracking-[0.18em] text-dim">THE WORLD</span>
        <span className="flex gap-1.5">
          {ctx.scenario.stats.map((d) => (
            <span key={d.key} className="h-2 w-5 rounded-[2px]" style={{ background: (() => { const q = d.good === "high" ? state.stats[d.key] : d.good === "low" ? 100 - state.stats[d.key] : 100 - 2 * Math.abs(state.stats[d.key] - 50); return q >= 60 ? "var(--color-phosphor)" : q >= 30 ? "var(--color-amber)" : "var(--color-tally)"; })() }} />
          ))}
        </span>
        <span className="text-xs text-dim">{showMeters ? "Hide" : "Show"}</span>
      </button>
      {showMeters && (
        <div className="rise mt-2 rounded-[6px] border border-line bg-black/40 p-3">
          <Meters ctx={ctx} state={state} compact />
        </div>
      )}

      {/* Choices */}
      <fieldset className="mt-5">
        <legend className="mb-2 text-[0.72rem] font-extrabold tracking-[0.18em] text-dim">YOUR MOVE</legend>
        <div className="grid gap-2.5">
          {choices.map((c, i) => {
            const on = selected === c.choice.id;
            return (
              <button
                key={c.choice.id}
                disabled={!c.available}
                onClick={() => setSelected(c.choice.id)}
                aria-pressed={on}
                className={`deal relative rounded-[6px] border p-4 text-left transition ${!c.available ? "border-dashed border-line opacity-45" : on ? "paper border-transparent" : "border-line bg-soot hover:border-paper-2"}`}
                style={{ animationDelay: `${120 + i * 70}ms` }}
              >
                {c.exclusive && <span className={`absolute top-3 right-3 rounded-[2px] px-1.5 py-0.5 text-[0.6rem] font-extrabold tracking-widest ${on ? "bg-ink text-paper" : "bg-brass text-ink"}`}>EXCLUSIVE</span>}
                <span className="display block pr-16 text-[1.25rem] leading-tight font-bold">{t(c.choice.label)}</span>
                <span className={`mt-1 block text-[0.9rem] leading-snug ${on ? "text-ink/80" : "text-paper-2"}`}>{t(c.choice.detail)}</span>
                {c.available && c.choice.tradeoff && <span className={`mt-2 block text-[0.8rem] italic ${on ? "text-ink/65" : "text-dim"}`}>{t(c.choice.tradeoff)}</span>}
                {!c.available && <span className="mt-2 block text-[0.8rem] font-semibold text-dim">Locked: {t(c.lockedReason ?? "")}</span>}
                {c.foresight && (
                  <span className={`mt-2 block text-[0.8rem] ${on ? "text-ink" : "text-cyan"}`}>
                    <b>Foresight:</b> {c.foresight.length ? c.foresight.map(t).join("; ") : "no delayed consequences."}
                  </span>
                )}
                {daily && onPredict && c.available && (
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      onPredict(index, c.choice.id);
                    }}
                    onKeyDown={(ev) => {
                      if (ev.key === "Enter") {
                        ev.stopPropagation();
                        onPredict(index, c.choice.id);
                      }
                    }}
                    className={`mt-3 inline-block rounded-full border px-2.5 py-1 text-[0.7rem] font-bold ${predictions[index] === c.choice.id ? "border-cyan bg-cyan text-ink" : on ? "border-ink/40 text-ink/70" : "border-line text-dim"}`}
                  >
                    {predictions[index] === c.choice.id ? "Your majority prediction" : "Predict the majority picks this"}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Off the record and ability */}
      <div className="mt-4 grid gap-2.5">
        <button
          onClick={() => setOffRecord((v) => !v)}
          disabled={!offAllowed}
          aria-pressed={offRecord}
          className={`flex items-center justify-between rounded-[6px] border px-4 py-3 text-left transition disabled:opacity-40 ${offRecord ? "border-tally bg-[rgb(255_58_46/0.08)]" : "border-line"}`}
        >
          <span>
            <span className="block text-[0.95rem] font-bold">{state.offRecordUsed ? "Off the record: used" : "Go off the record"}</span>
            <span className="block text-[0.78rem] text-dim">{sel && sel.choice.offRecord === false ? "This move can't be hidden." : "Once per game. Public reactions are held back… unless it leaks later."}</span>
          </span>
          <Tally on={!offRecord} label={offRecord ? "OFF AIR" : "ON AIR"} />
        </button>
        {me.ability.kind !== "deniable" && (
          <button
            onClick={() => {
              if (me.ability.kind === "foresight") {
                if (abilityReady) onState(foresight(ctx, state));
              } else setAbility((v) => !v);
            }}
            disabled={!abilityReady}
            aria-pressed={ability}
            className={`flex items-center justify-between rounded-[6px] border px-4 py-3 text-left transition disabled:opacity-40 ${ability ? "border-brass bg-[rgb(194_161_90/0.1)]" : "border-line"}`}
          >
            <span>
              <span className="block text-[0.95rem] font-bold">
                {me.ability.name}
                {!abilityReady && " · used"}
              </span>
              <span className="block text-[0.78rem] text-dim">{me.ability.text}</span>
            </span>
            <span className={`ml-3 h-5 w-9 shrink-0 rounded-full p-0.5 transition ${ability ? "bg-brass" : "bg-line"}`}>
              <span className={`block h-4 w-4 rounded-full bg-paper transition ${ability ? "translate-x-4" : ""}`} />
            </span>
          </button>
        )}
        {me.ability.kind === "deniable" && <p className="text-[0.78rem] text-dim">{me.ability.name}: {me.ability.text}</p>}
      </div>

      <div className="sticky bottom-[calc(4.8rem+var(--safe-b))] mt-5 md:bottom-4">
        <Button className="w-full" disabled={!sel} onClick={commit}>
          {sel ? (offRecord && offAllowed ? "Make the call, off the record" : "Make the call") : "Choose a move"}
        </Button>
      </div>
      <div className="mt-6">
        <Satire text={ctx.scenario.disclaimer ?? ""} />
      </div>
    </div>
  );
}
