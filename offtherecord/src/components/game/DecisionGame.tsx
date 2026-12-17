"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { roll } from "@/engine/rng";
import {
  actorsIn,
  canUseAbility,
  choose,
  currentBeat,
  fill,
  FREEZE,
  hasIntel,
  preview,
  quality,
  useForesight as foresight,
  useIntel as spendIntel,
  type Ctx,
  type LogEntry,
  type SimState,
} from "@/engine/sim";
import type { Actor, StatDef } from "@/engine/types";
import { buzz, muted, setMuted, sfx } from "@/lib/sfx";
import { Portrait, type Mood } from "../Portrait";
import { Satire } from "../ui";
import { EyeIcon, FlameIcon, LockIcon, VERB, VerbIcon } from "./verbs";
import { STANCE, stanceOf, WorldMap, type Hotspot } from "./WorldMap";

interface Props {
  ctx: Ctx;
  state: SimState;
  daily: boolean;
  onState: (s: SimState) => void;
  onPredict?: (round: number, guess: string) => void;
  predictions?: Record<number, string>;
  onRestart?: () => void;
  onLeave?: () => void;
  /** A small label in the top bar, e.g. TEST PLAY in the scenario builder. */
  tag?: string;
}

const short = (label: string) => label.split(/\s+/)[0].replace(/[^\w'-]/g, "");

/** Which actor a log entry is about, if any, for map pings and portraits. */
function entryActor(ctx: Ctx, e: LogEntry): string | undefined {
  if (e.actor) return e.actor;
  return undefined;
}

/* ───────────────────────── HUD meters ───────────────────────── */

function Gauge({ def, value, delta, label }: { def: StatDef; value: number; delta?: number; label: string }) {
  const q = quality(def, value);
  const tone = q >= 60 ? "#7cf5b4" : q >= 30 ? "#ffb020" : "#ff3a2e";
  const better = delta !== undefined && quality(def, value) - quality(def, value - delta) >= 0;
  return (
    <div className="relative min-w-0 flex-1 px-1.5 pt-1 pb-1.5" title={def.hint}>
      <div className="truncate text-[0.56rem] font-bold tracking-[0.04em] text-dim uppercase">{label}</div>
      <div className="flex items-center gap-1.5">
        <span className={`w-[1.45rem] text-[0.95rem] leading-none font-extrabold tabular-nums ${q < 15 ? "animate-pulse" : ""}`} style={{ color: tone }}>
          {value}
        </span>
        <div className="h-[5px] flex-1 overflow-hidden rounded-full bg-[#2b2722]">
          <div className="h-full rounded-full transition-[width,background] duration-700" style={{ width: `${value}%`, background: tone, boxShadow: `0 0 8px ${tone}` }} />
        </div>
      </div>
      {delta ? (
        <span key={`${def.key}-${value}-${delta}`} className={`float-up pointer-events-none absolute right-1 -bottom-4 z-10 text-[0.8rem] font-black ${better ? "text-phosphor" : "text-tally"}`}>
          {delta > 0 ? `+${delta}` : delta}
        </span>
      ) : null}
    </div>
  );
}

/* ───────────────────────── Odds needle ───────────────────────── */

function OddsRoll({ chance, at, won, onDone }: { chance: number; at: number; won: boolean; onDone: () => void }) {
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    sfx("roll");
    const t = setTimeout(() => {
      setLanded(true);
      sfx(won ? "win" : "lose");
      buzz(won ? 20 : 60);
      onDone();
    }, 1500);
    return () => clearTimeout(t);
  }, [won, onDone]);
  return (
    <div className="mt-3">
      <div className="mb-1 flex justify-between text-[0.66rem] font-bold tracking-[0.14em] text-dim">
        <span>ODDS {Math.round(chance * 100)}%</span>
        {landed && <span className={`stamp-in ${won ? "text-phosphor" : "text-tally"}`}>{won ? "IT WORKED" : "CALLED OUT"}</span>}
      </div>
      <div className="relative h-7 overflow-hidden rounded-[4px] bg-[#2b1715]">
        <div className="absolute inset-y-0 left-0 bg-[rgb(124_245_180/0.25)]" style={{ width: `${chance * 100}%` }} />
        <div className="absolute inset-y-0 border-r-2 border-dashed border-phosphor/70" style={{ left: `${chance * 100}%` }} />
        <div className="needle absolute inset-y-0 w-[3px] bg-paper shadow-[0_0_10px_#fff]" style={{ ["--to" as string]: `${at * 100}%` }} />
      </div>
    </div>
  );
}

/* ───────────────────────── Main ───────────────────────── */

type Seq = { prev: SimState; next: SimState; entries: LogEntry[]; shown: number; rolling: boolean };

export function DecisionGame({ ctx, state, daily, onState, onPredict, predictions = {}, onRestart, onLeave, tag }: Props) {
  const { scenario } = ctx;
  const me = ctx.characters[state.character];
  const them = ctx.characters[state.counterpart];
  const actors = useMemo(() => actorsIn(ctx, state), [ctx, state]);
  const view = useMemo(() => currentBeat(ctx, state), [ctx, state]);
  const t = useCallback((s: string) => fill(s, ctx, state), [ctx, state]);

  const [briefed, setBriefed] = useState(state.picks.length > 0);
  const [selected, setSelected] = useState<string | null>(null);
  const [offRecord, setOffRecord] = useState(false);
  const [ability, setAbility] = useState(false);
  const [more, setMore] = useState(false);
  const [inspect, setInspect] = useState<string | null>(null);
  const [seq, setSeq] = useState<Seq | null>(null);
  const [menu, setMenu] = useState(false);
  const [firesOpen, setFiresOpen] = useState(false);
  const [mute, setMute] = useState(() => muted());
  const [left, setLeft] = useState(scenario.timer ?? 0);
  const feedRef = useRef<HTMLDivElement>(null);

  // Reset the decision UI whenever a new decision comes up.
  const [round, setRound] = useState(state.round);
  if (round !== state.round) {
    setRound(state.round);
    setSelected(null);
    setOffRecord(false);
    setAbility(false);
    setMore(false);
    setLeft(scenario.timer ?? 0);
  }

  const intelOn = hasIntel(state);

  /* ── What the screen shows right now: the live state, or the state part-way through the consequences ── */
  const shownStats = useMemo(() => {
    if (!seq) return state.stats;
    const st = { ...seq.prev.stats };
    for (const e of seq.entries.slice(0, seq.shown)) for (const a of e.applied) st[a.stat] = Math.max(0, Math.min(100, (st[a.stat] ?? 0) + a.delta));
    return st;
  }, [seq, state.stats]);
  const shownStance = useMemo(() => {
    if (!seq) return state.actors;
    const st = { ...seq.prev.actors };
    for (const e of seq.entries.slice(0, seq.shown)) for (const w of e.swings ?? []) st[w.actor] = Math.max(0, Math.min(100, (st[w.actor] ?? 50) + w.delta));
    return st;
  }, [seq, state.actors]);
  const current = seq && seq.shown > 0 ? seq.entries[seq.shown - 1] : null;
  const deltas = useMemo(() => {
    const d: Record<string, number> = {};
    for (const a of current?.applied ?? []) d[a.stat] = a.delta;
    return d;
  }, [current]);
  const flash = useMemo(() => {
    const f: Record<string, string> = {};
    if (seq && current) for (const w of current.swings ?? []) f[w.actor] = `${seq.shown}`;
    return f;
  }, [seq, current]);
  const firesNow = seq ? (seq.shown >= seq.entries.length ? seq.next.fires : seq.prev.fires) : state.fires;

  const hotspots: Hotspot[] = useMemo(() => {
    const out: Hotspot[] = [];
    const base = scenario.youAt === "host" ? them?.home?.[0] : me.home?.[0];
    const where = (actorId?: string) => actors.find((a) => a.id === actorId)?.countries[0] ?? base;
    if (scenario.youAt && base) out.push({ id: "you", country: base, kind: "you", label: "You are here" });
    for (const f of firesNow) {
      const ev = scenario.events.find((e) => e.id === f);
      const c = where(ev?.actor);
      if (c) out.push({ id: `fire-${f}`, country: c, kind: "fire" });
    }
    if (current) {
      const c = where(entryActor(ctx, current));
      if (c && current.kind !== "fire") out.push({ id: `ev-${seq?.shown}`, country: c, kind: "event" });
    }
    const per: Record<string, number> = {};
    return out.map((h) => ({ ...h, stack: (per[h.country] = (per[h.country] ?? -1) + 1) }));
  }, [firesNow, scenario.events, scenario.youAt, actors, me.home, them, current, ctx, seq?.shown]);

  /* ── Countdown (Chaos) ── */
  const timed = Boolean(scenario.timer) && briefed && !seq && !menu && Boolean(view);
  const commitRef = useRef<(id: string) => void>(() => {});
  useEffect(() => {
    if (!timed) return;
    if (left <= 0) {
      commitRef.current(FREEZE);
      return;
    }
    const id = setTimeout(() => {
      setLeft((x) => x - 1);
      if (left <= 6) sfx("tick");
    }, 1000);
    return () => clearTimeout(id);
  }, [timed, left]);

  /* ── Committing a move ── */
  const commit = (choiceId: string) => {
    if (!view) return;
    const next = choose(ctx, state, { choice: choiceId, offRecord: offRecord || undefined, ability: ability || undefined, intel: state.intelRounds.includes(state.round) || undefined });
    const entries = next.log.slice(state.log.length);
    sfx(choiceId === FREEZE ? "alarm" : "commit");
    buzz(choiceId === FREEZE ? 80 : 25);
    const rolling = Boolean(entries[0]?.roll);
    setSeq({ prev: state, next, entries, shown: rolling ? 0 : 1, rolling });
    setSelected(null);
    setInspect(null);
  };
  useEffect(() => {
    commitRef.current = commit;
  });

  // Play the consequences out one at a time, with the map and meters moving in step.
  useEffect(() => {
    if (!seq || seq.rolling || seq.shown >= seq.entries.length) return;
    const id = setTimeout(() => {
      const e = seq.entries[seq.shown];
      sfx(e.kind === "reaction" ? "alarm" : e.kind === "wildcard" || e.kind === "leak" ? "whoosh" : e.applied.reduce((a, x) => a + x.impact, 0) >= 0 ? "good" : "bad");
      if (e.kind === "reaction" || e.kind === "leak") buzz(40);
      setSeq((s) => (s ? { ...s, shown: s.shown + 1 } : s));
    }, 1100);
    return () => clearTimeout(id);
  }, [seq]);

  useEffect(() => {
    feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: "smooth" });
  }, [seq?.shown]);

  const finishSeq = () => {
    if (!seq) return;
    if (seq.shown < seq.entries.length) {
      setSeq({ ...seq, rolling: false, shown: seq.entries.length });
      return;
    }
    sfx("tap");
    const next = seq.next;
    setSeq(null);
    onState(next);
  };

  /* ── Mood of the person across the table ── */
  const mood: Mood = useMemo(() => {
    const led = actors.find((a) => a.leader === state.counterpart);
    if (led) {
      const st = stanceOf(shownStance[led.id] ?? led.start);
      return st === "hostile" ? "angry" : st === "wary" ? "worried" : st === "neutral" ? "calm" : st === "friendly" ? "pleased" : "smug";
    }
    const last = [...state.log].reverse().find((l) => l.kind === "choice");
    if (!last) return "calm";
    const imp = last.applied.reduce((a, x) => a + x.impact, 0);
    return imp > 20 ? "worried" : imp < -20 ? "smug" : "calm";
  }, [actors, state.counterpart, state.log, shownStance]);

  const inspected = actors.find((a) => a.id === inspect);
  const secret = state.secret ? scenario.secrets?.find((x) => x.id === state.secret) : undefined;
  const sel = view?.choices.find((c) => c.choice.id === selected);
  const abilityReady = canUseAbility(ctx, state);
  const fireCount = firesNow.length;

  /* ─────────────── Render ─────────────── */
  return (
    <div className={`fixed inset-0 z-50 flex flex-col bg-black pt-[var(--safe-t)] m-${scenario.mode}`}>
      {/* HUD bar */}
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line/70 px-2">
        <button onClick={() => setMenu(true)} className="grid h-10 w-10 place-items-center rounded-[6px] text-paper-2 hover:bg-panel" aria-label="Pause menu">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
            <path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </button>
        <div className="flex min-w-0 flex-1 items-center gap-1.5" aria-label={`Decision ${Math.min(state.round + 1, scenario.rounds.length)} of ${scenario.rounds.length}`}>
          {scenario.rounds.map((r, i) => (
            <span key={r.id} className={`h-1.5 flex-1 rounded-full transition ${i < state.round ? "bg-[var(--mode)]" : i === state.round ? "bg-paper animate-pulse" : "bg-line"}`} />
          ))}
        </div>
        {tag && <span className="rounded-[3px] bg-amber px-1.5 py-0.5 text-[0.6rem] font-black tracking-wider text-ink">{tag}</span>}
        <span className="flex items-center gap-1 rounded-full border border-line px-2 py-1 text-[0.75rem] font-bold text-cyan" title="Intel left">
          <EyeIcon size={14} /> {state.intel}
        </span>
        {(fireCount > 0 || scenario.fires?.length) && (
          <button
            onClick={() => setFiresOpen(!firesOpen)}
            className={`flex items-center gap-1 rounded-full border px-2 py-1 text-[0.75rem] font-bold ${fireCount ? "border-amber/60 text-amber" : "border-line text-dim"}`}
            aria-label={`${fireCount} fires burning`}
            aria-expanded={firesOpen}
          >
            <FlameIcon size={14} /> {fireCount}
          </button>
        )}
        {scenario.timer ? (
          <span className={`relative grid h-9 w-9 place-items-center text-[0.8rem] font-black tabular-nums ${left <= 5 && timed ? "text-tally" : "text-paper"}`} aria-label={`${left} seconds left`}>
            <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
              <circle cx="18" cy="18" r="15" fill="none" stroke="#36312a" strokeWidth="3" />
              <circle cx="18" cy="18" r="15" fill="none" stroke={left <= 5 ? "#ff3a2e" : "#ffb020"} strokeWidth="3" strokeDasharray={94.2} strokeDashoffset={94.2 * (1 - left / (scenario.timer || 1))} className="transition-[stroke-dashoffset] duration-1000 ease-linear" />
            </svg>
            {left}
          </span>
        ) : null}
        <button
          onClick={() => {
            setMuted(!mute);
            setMute(!mute);
            if (mute) sfx("tap");
          }}
          className="grid h-10 w-10 place-items-center rounded-[6px] text-dim hover:bg-panel"
          aria-label={mute ? "Sound on" : "Sound off"}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M4 10v4h3l5 4V6L7 10H4z" />
            {mute ? <path d="M16 9l5 6M21 9l-5 6" /> : <path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11" />}
          </svg>
        </button>
      </header>
      {firesOpen && (
        <div className="rise absolute top-[calc(3.2rem+var(--safe-t))] right-2 z-20 w-[min(20rem,calc(100%-1rem))] rounded-[8px] border border-amber/50 bg-black/95 p-3 shadow-[0_10px_30px_rgb(0_0_0/0.6)]">
          <div className="flex items-center justify-between text-[0.66rem] font-extrabold tracking-[0.16em] text-amber">
            FIRES BURNING · EACH COSTS YOU EVERY TURN
            <button onClick={() => setFiresOpen(false)} className="text-dim" aria-label="Close">
              ✕
            </button>
          </div>
          {firesNow.length === 0 && <p className="mt-2 text-[0.85rem] text-dim">Nothing burning. Enjoy it.</p>}
          <ul className="mt-2 space-y-2">
            {firesNow.map((f) => {
              const ev = scenario.events.find((e) => e.id === f);
              const fixes = view?.choices.filter((c) => c.douses?.includes(ev?.fire?.label ?? "")) ?? [];
              return (
                <li key={f} className="text-[0.84rem]">
                  <b className="flex items-center gap-1 text-paper">
                    <FlameIcon size={12} /> {ev?.fire?.label}
                  </b>
                  <span className="text-tally">
                    {ev?.fire?.penalty.map((p) => `${short(t(scenario.stats.find((x) => x.key === p.stat)?.label ?? p.stat))} ${p.delta > 0 ? "+" : ""}${p.delta}`).join(" · ")} a turn
                  </span>
                  {fixes.length > 0 && <span className="block text-phosphor">Put it out now: {fixes.map((c) => t(c.choice.label)).join(" or ")}</span>}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col md:grid md:grid-cols-[1fr_minmax(380px,460px)]">
        {/* The world */}
        <section className="relative flex min-h-[160px] flex-1 flex-col md:min-h-0">
          <div className="flex shrink-0 divide-x divide-line/60 border-b border-line/60 bg-soot/80">
            {scenario.stats.map((d) => (
              <Gauge key={d.key} def={d} value={shownStats[d.key]} delta={deltas[d.key]} label={short(t(d.label))} />
            ))}
          </div>
          <div className="relative min-h-0 flex-1 overflow-hidden">
            <WorldMap
              view={scenario.theater}
              actors={actors}
              stance={shownStance}
              home={me.home}
              hotspots={hotspots}
              flash={flash}
              selected={inspect}
              onSelect={(id) => {
                if (id) sfx("tap");
                setInspect(id);
              }}
              className="h-full"
            />
            {view && !seq && (
              <div className="pointer-events-none absolute top-2 left-2 rounded-[4px] bg-black/80 px-2 py-1 text-[0.64rem] font-extrabold tracking-[0.16em] text-[var(--mode)]">{t(view.beat.kicker)}</div>
            )}
            {current && current.swings && current.swings.length > 0 && (
              <div key={seq?.shown} className="pointer-events-none absolute top-2 right-2 flex max-w-[60%] flex-wrap justify-end gap-1">
                {current.swings.filter((w) => Math.abs(w.delta) >= 2).map((w) => {
                  const a = actors.find((x) => x.id === w.actor);
                  return (
                    <span key={w.actor} className={`rise rounded-[3px] border bg-black/85 px-1.5 py-0.5 text-[0.7rem] font-bold ${w.delta > 0 ? "border-phosphor/50 text-phosphor" : "border-tally/60 text-tally"}`}>
                      {a?.name} {w.delta > 0 ? "▲" : "▼"} {Math.abs(w.delta)}
                    </span>
                  );
                })}
              </div>
            )}
            {inspected && <ActorCard actor={inspected} value={shownStance[inspected.id] ?? inspected.start} ctx={ctx} onClose={() => setInspect(null)} />}
            {!inspected && actors.length > 0 && !seq && briefed && (
              <p className="pointer-events-none absolute bottom-2 left-2 text-[0.66rem] text-dim">Tap a country to see what it wants</p>
            )}
          </div>
        </section>

        {/* The table */}
        <section className="relative flex h-[58dvh] shrink-0 flex-col border-t border-line bg-soot md:h-auto md:border-t-0 md:border-l">
          {!briefed ? (
            <Briefing ctx={ctx} state={state} actors={actors} onInspect={setInspect} onGo={() => { sfx("commit"); setBriefed(true); }} secret={secret ? t(secret.text) : null} />
          ) : seq ? (
            <div className="flex min-h-0 flex-1 flex-col">
              <div ref={feedRef} className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 pt-3 pb-2">
                {seq.entries.map((e, i) =>
                  i === 0 && seq.rolling ? (
                    <EntryCard key={i} e={e} ctx={ctx} state={seq.next} actors={actors} first>
                      <OddsRoll chance={e.roll!.chance} at={roll(seq.prev.seed, `odds:${seq.prev.round}`)} won={e.roll!.won} onDone={() => setTimeout(() => setSeq((s) => (s ? { ...s, rolling: false, shown: 1 } : s)), 700)} />
                    </EntryCard>
                  ) : i < seq.shown ? (
                    <EntryCard key={i} e={e} ctx={ctx} state={seq.next} actors={actors} first={i === 0} />
                  ) : null,
                )}
                {seq.shown < seq.entries.length && !seq.rolling && (
                  <div className="flex items-center gap-2 px-1 py-2 text-[0.72rem] font-bold tracking-[0.16em] text-dim">
                    <span className="h-2 w-2 animate-ping rounded-full bg-[var(--mode)]" /> THE WORLD IS RESPONDING
                  </div>
                )}
              </div>
              <div className="shrink-0 border-t border-line p-3 pb-[calc(0.75rem+var(--safe-b))]">
                <button onClick={finishSeq} className="flex min-h-13 w-full items-center justify-center rounded-[8px] bg-[var(--mode)] text-[1rem] font-extrabold tracking-wide text-ink transition active:scale-[0.98]">
                  {seq.shown < seq.entries.length ? "Skip ahead" : seq.next.round >= scenario.rounds.length ? "See how it ends ▸" : "Next decision ▸"}
                </button>
              </div>
            </div>
          ) : view ? (
            <div className="flex min-h-0 flex-1 flex-col">
              <div key={state.round} className="min-h-0 flex-1 overflow-y-auto">
                {/* Crisis card */}
                <div className="flex gap-3 px-3 pt-3">
                  <div className="halftone relative h-[84px] w-[68px] shrink-0 overflow-hidden rounded-[6px] border border-line bg-black">
                    {(view.beat.speaker ?? "them") === "me" ? (
                      <Portrait look={me.look} size={68} label={me.name} mood="calm" />
                    ) : them ? (
                      <Portrait look={them.look} size={68} label={them.name} mood={mood} />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="display text-[1.4rem] leading-[1.05] font-extrabold">{t(view.beat.headline)}</h2>
                    {view.beat.quote && (
                      <p className="mt-1 text-[0.9rem] leading-snug text-paper-2 italic">
                        <b className="not-italic text-dim">{((view.beat.speaker ?? "them") === "me" ? me : them)?.short}:</b> “{t(view.beat.quoteBy?.[state.character] ?? view.beat.quote)}”
                      </p>
                    )}
                    <button onClick={() => setMore(!more)} className="mt-1 text-[0.75rem] font-bold tracking-wide text-[var(--mode)]">
                      {more ? "Hide briefing" : "Full briefing"}
                    </button>
                  </div>
                </div>
                {more && <p className="rise px-3 pt-2 text-[0.92rem] leading-relaxed text-paper-2">{t(view.beat.bodyBy?.[state.character] ?? view.beat.body)}</p>}

                {/* Intel */}
                <div className="flex items-center justify-between gap-2 px-3 pt-3">
                  <span className="text-[0.66rem] font-extrabold tracking-[0.18em] text-dim">{scenario.timer ? "BEAT THE CLOCK" : "YOUR MOVE"}</span>
                  {intelOn ? (
                    <span className="flex items-center gap-1 text-[0.72rem] font-bold text-cyan">
                      <EyeIcon size={14} /> INTEL ON: exact effects shown
                    </span>
                  ) : (
                    <button
                      disabled={state.intel <= 0}
                      onClick={() => {
                        sfx("whoosh");
                        onState(spendIntel(ctx, state));
                      }}
                      className="flex items-center gap-1.5 rounded-full border border-cyan/50 px-2.5 py-1 text-[0.72rem] font-bold text-cyan transition hover:bg-[rgb(127_211_232/0.1)] disabled:opacity-35"
                    >
                      <EyeIcon size={14} /> Use intel ({state.intel})
                    </button>
                  )}
                </div>

                {/* Action tiles */}
                <div className="grid grid-cols-2 gap-2 px-3 pt-2 pb-3">
                  {view.choices.map((cv, i) => {
                    const c = cv.choice;
                    const verb = c.verb ?? "move";
                    const on = selected === c.id;
                    const pv = intelOn && cv.available ? preview(ctx, state, c.id) : null;
                    return (
                      <button
                        key={c.id}
                        disabled={!cv.available}
                        onClick={() => {
                          sfx("tap");
                          setSelected(on ? null : c.id);
                        }}
                        className={`tile relative flex min-h-[118px] flex-col rounded-[8px] border p-2.5 text-left transition ${on ? "tile-on border-[color:var(--v)] bg-[#2a261f]" : "border-line bg-panel hover:border-paper-2/50"} ${selected && !on ? "opacity-55" : ""} disabled:opacity-40`}
                        style={{ ["--v" as string]: VERB[verb].color }}
                        aria-pressed={on}
                      >
                        <span className="flex items-center justify-between gap-1">
                          <span className="flex items-center gap-1.5">
                            <VerbIcon verb={verb} size={18} />
                            <span className="text-[0.6rem] font-extrabold tracking-[0.14em] uppercase" style={{ color: VERB[verb].color }}>
                              {VERB[verb].label}
                            </span>
                          </span>
                          {daily && <span className="text-[0.62rem] font-black text-dim">{String.fromCharCode(65 + i)}</span>}
                          {cv.chance !== undefined && <span className="rounded-[3px] bg-[rgb(127_211_232/0.15)] px-1 text-[0.66rem] font-black text-cyan">{Math.round(cv.chance * 100)}%</span>}
                        </span>
                        <span className="mt-1.5 text-[0.95rem] leading-tight font-bold">{t(c.label)}</span>
                        {cv.exclusive && <span className="mt-1 w-fit rounded-[2px] bg-brass/20 px-1 text-[0.58rem] font-extrabold tracking-wider text-brass">ONLY YOU</span>}
                        {cv.douses && <span className="mt-1 flex items-center gap-1 text-[0.68rem] font-bold text-amber"><FlameIcon size={12} /> Puts out {cv.douses.join(", ")}</span>}
                        {!cv.available && <span className="mt-1 text-[0.7rem] text-dim"><LockIcon size={12} /> {cv.lockedReason}</span>}
                        <span className="mt-auto flex flex-wrap gap-x-2 gap-y-0.5 pt-1.5">
                          {pv
                            ? pv.applied.map((a) => {
                                const d = scenario.stats.find((x) => x.key === a.stat)!;
                                return (
                                  <span key={a.stat} className={`text-[0.68rem] font-bold ${a.impact >= 0 ? "text-phosphor" : "text-tally"}`}>
                                    {short(t(d.label))} {a.delta > 0 ? "+" : ""}
                                    {a.delta}
                                  </span>
                                );
                              })
                            : c.effects.map((e) => {
                                const d = scenario.stats.find((x) => x.key === e.stat)!;
                                const n = Math.abs(e.delta) >= 15 ? 3 : Math.abs(e.delta) >= 8 ? 2 : 1;
                                return (
                                  <span key={e.stat} className="flex items-center gap-0.5 text-[0.66rem] font-semibold text-dim">
                                    {short(t(d.label))}
                                    <span className="tracking-[-0.1em] text-paper-2">{"●".repeat(n)}</span>
                                  </span>
                                );
                              })}
                        </span>
                        {pv && pv.swings.length > 0 && (
                          <span className="mt-0.5 flex flex-wrap gap-x-2 text-[0.64rem] font-semibold">
                            {pv.swings.map((w) => (
                              <span key={w.actor} className={w.delta > 0 ? "text-phosphor/80" : "text-tally/80"}>
                                {actors.find((a) => a.id === w.actor)?.name} {w.delta > 0 ? "▲" : "▼"}
                                {Math.abs(w.delta)}
                              </span>
                            ))}
                          </span>
                        )}
                        {cv.foresight && cv.foresight.length > 0 && <span className="mt-1 text-[0.64rem] leading-snug text-cyan">Later: {cv.foresight.map(t).join("; ")}</span>}
                      </button>
                    );
                  })}
                </div>

                {daily && onPredict && (
                  <div className="flex items-center gap-2 px-3 pb-3">
                    <span className="text-[0.62rem] font-extrabold tracking-[0.14em] text-dim">PREDICT THE MAJORITY</span>
                    {view.choices
                      .filter((c) => c.available)
                      .map((cv) => {
                        const i = view.choices.indexOf(cv);
                        const on = predictions[state.round] === cv.choice.id;
                        return (
                          <button key={cv.choice.id} onClick={() => onPredict(state.round, cv.choice.id)} className={`h-8 w-8 rounded-full border text-[0.75rem] font-black ${on ? "border-amber bg-amber text-ink" : "border-line text-dim"}`} aria-pressed={on} aria-label={`Predict most players pick ${cv.choice.label}`}>
                            {String.fromCharCode(65 + i)}
                          </button>
                        );
                      })}
                  </div>
                )}
              </div>

              {/* Commit bar */}
              <div className="shrink-0 border-t border-line bg-black/60 p-3 pb-[calc(0.75rem+var(--safe-b))]">
                {sel ? (
                  <>
                    <p className="text-[0.82rem] leading-snug text-paper-2">
                      <b className="text-paper">{t(sel.choice.detail)}</b> {sel.choice.tradeoff ? <span className="text-dim">{t(sel.choice.tradeoff)}</span> : null}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {sel.choice.offRecord !== false && (
                        <button
                          disabled={state.offRecordUsed}
                          onClick={() => {
                            sfx("tap");
                            setOffRecord(!offRecord);
                          }}
                          className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.72rem] font-bold disabled:opacity-35 ${offRecord ? "border-tally bg-[rgb(255_58_46/0.15)] text-tally" : "border-line text-dim"}`}
                          aria-pressed={offRecord}
                        >
                          <span className="tally" data-on={offRecord} /> Off the record{state.offRecordUsed ? " (used)" : ""}
                        </button>
                      )}
                      {me.ability.kind !== "deniable" && me.ability.kind !== "foresight" && (
                        <button
                          disabled={!abilityReady}
                          onClick={() => {
                            sfx("tap");
                            setAbility(!ability);
                          }}
                          className={`rounded-full border px-2.5 py-1 text-[0.72rem] font-bold disabled:opacity-35 ${ability ? "border-brass bg-brass/20 text-brass" : "border-line text-dim"}`}
                          aria-pressed={ability}
                          title={me.ability.text}
                        >
                          ★ {me.ability.name}
                          {state.abilityUsed ? " (used)" : ""}
                        </button>
                      )}
                      {me.ability.kind === "foresight" && abilityReady && !intelOn && (
                        <button
                          onClick={() => {
                            sfx("whoosh");
                            onState(foresight(ctx, state));
                          }}
                          className="rounded-full border border-brass px-2.5 py-1 text-[0.72rem] font-bold text-brass"
                          title={me.ability.text}
                        >
                          ★ {me.ability.name}: free intel
                        </button>
                      )}
                    </div>
                    <button
                      onClick={() => commit(sel.choice.id)}
                      className="commit mt-2.5 flex min-h-13 w-full items-center justify-center gap-2 rounded-[8px] text-[1.02rem] font-extrabold tracking-[0.06em] text-ink uppercase transition active:scale-[0.97]"
                      style={{ background: VERB[sel.choice.verb ?? "move"].color }}
                    >
                      <VerbIcon verb={sel.choice.verb ?? "move"} size={20} /> {VERB[sel.choice.verb ?? "move"].label}
                    </button>
                  </>
                ) : (
                  <p className="py-2 text-center text-[0.85rem] text-dim">Pick a move. Dots show what it touches{intelOn ? "" : ", not which way"}.</p>
                )}
              </div>
            </div>
          ) : null}
        </section>
      </div>

      {menu && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/80 p-6" onClick={() => setMenu(false)}>
          <div className="rise w-full max-w-xs rounded-[10px] border border-line bg-soot p-4" onClick={(e) => e.stopPropagation()}>
            <div className="display text-2xl font-extrabold italic">Paused</div>
            {secret && (
              <p className="mt-2 rounded-[6px] border border-dashed border-tally/60 p-2 text-[0.85rem]">
                <b className="text-tally">Secret objective:</b> {t(secret.text)}
              </p>
            )}
            <p className="mt-2 text-[0.85rem] text-dim">Your game is saved on this device.</p>
            <div className="mt-4 grid gap-2">
              <button onClick={() => setMenu(false)} className="min-h-12 rounded-[8px] bg-paper font-bold text-ink">
                Resume
              </button>
              {onRestart && (
                <button onClick={onRestart} className="min-h-12 rounded-[8px] border border-line font-bold">
                  Restart this scenario
                </button>
              )}
              {onLeave && (
                <button onClick={onLeave} className="min-h-12 rounded-[8px] border border-line font-bold text-dim">
                  Leave (saved)
                </button>
              )}
            </div>
            <div className="mt-4">
              <Satire text="Satire. Fictionalised characters in invented situations." />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── Pieces ───────────────────────── */

function ActorCard({ actor, value, ctx, onClose }: { actor: Actor; value: number; ctx: Ctx; onClose: () => void }) {
  const st = stanceOf(value);
  const leader = actor.leader ? ctx.characters[actor.leader] : undefined;
  return (
    <div className="rise absolute inset-x-2 bottom-2 flex gap-3 rounded-[8px] border bg-black/92 p-3" style={{ borderColor: STANCE[st].color }}>
      {leader && (
        <div className="halftone h-14 w-11 shrink-0 overflow-hidden rounded-[4px] bg-black">
          <Portrait look={leader.look} size={44} label={leader.name} mood={st === "hostile" ? "angry" : st === "wary" ? "worried" : st === "ally" ? "pleased" : "calm"} />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <b className="text-[0.95rem]">{actor.name}</b>
          <span className="text-[0.7rem] font-extrabold tracking-[0.14em]" style={{ color: STANCE[st].color }}>
            {STANCE[st].label.toUpperCase()} · {value}
          </span>
        </div>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#2b2722]">
          <div className="h-full transition-[width] duration-700" style={{ width: `${value}%`, background: STANCE[st].color }} />
        </div>
        <p className="mt-1.5 text-[0.8rem] leading-snug text-paper-2">{actor.wants}</p>
        <p className="mt-1 text-[0.68rem] text-dim">
          Reacts to:{" "}
          {Object.entries(actor.cares)
            .map(([k, v]) => `${ctx.scenario.stats.find((d) => d.key === k)?.label ?? k} ${v > 0 ? "up" : "down"}`)
            .join(", ")}
        </p>
      </div>
      <button onClick={onClose} className="self-start text-dim" aria-label="Close">
        ✕
      </button>
    </div>
  );
}

const KIND: Record<LogEntry["kind"], { label: string; color: string }> = {
  choice: { label: "YOUR MOVE", color: "var(--mode)" },
  event: { label: "CONSEQUENCE", color: "#c2a15a" },
  wildcard: { label: "BREAKING", color: "#ffb020" },
  leak: { label: "LEAKED", color: "#ff3a2e" },
  buried: { label: "STAYED BURIED", color: "#7cf5b4" },
  ability: { label: "SPECIAL ABILITY", color: "#c2a15a" },
  reaction: { label: "RESPONDS", color: "#ff3a2e" },
  fire: { label: "STILL BURNING", color: "#ffb020" },
  freeze: { label: "YOU FROZE", color: "#ff3a2e" },
};

function EntryCard({ e, ctx, state, actors, first, children }: { e: LogEntry; ctx: Ctx; state: SimState; actors: Actor[]; first?: boolean; children?: React.ReactNode }) {
  const t = (s: string) => fill(s, ctx, state);
  const actor = actors.find((a) => a.id === e.actor);
  const roundOf = (origin: string) => ctx.scenario.rounds.findIndex((r) => r.id === origin.split(".")[0]);
  const from = e.butterfly && e.kind !== "choice" ? roundOf(e.origin) : -1;
  const leader = actor?.leader ? ctx.characters[actor.leader] : undefined;
  const kind = KIND[e.kind];
  const label = e.kind === "reaction" && actor ? `${actor.name.toUpperCase()} RESPONDS` : e.kind === "choice" && e.roll && !e.roll.won ? "YOUR MOVE · IT BACKFIRED" : kind.label;
  const color = e.kind === "reaction" && actor ? STANCE[stanceOf(state.actors[actor.id] ?? 50)].color : kind.color;
  if (e.kind === "fire")
    return (
      <div className="deal flex items-start gap-2 rounded-[6px] border border-amber/40 bg-[rgb(255_176_32/0.06)] px-3 py-2">
        <span className="mt-0.5 text-amber">
          <FlameIcon size={14} />
        </span>
        <div className="min-w-0 flex-1">
          <b className="text-[0.86rem] text-amber">{t(e.headline)}</b>
          <span className="ml-1.5 text-[0.75rem] text-dim">still burning</span>
        </div>
        <span className="flex shrink-0 flex-wrap justify-end gap-x-1.5">
          {e.applied.map((a) => (
            <span key={a.stat} className={`text-[0.72rem] font-bold ${a.impact >= 0 ? "text-phosphor" : "text-tally"}`}>
              {short(t(ctx.scenario.stats.find((x) => x.key === a.stat)!.label))} {a.delta > 0 ? "+" : ""}
              {a.delta}
            </span>
          ))}
        </span>
      </div>
    );
  return (
    <article className={`deal overflow-hidden rounded-[8px] border bg-panel ${e.kind === "choice" ? "border-[var(--mode)]/60" : "border-line"}`} style={{ borderLeftColor: color, borderLeftWidth: 4 }}>
      {from >= 0 && (
        <div className="flex items-center gap-2 bg-[rgb(194_161_90/0.12)] px-3 py-1 text-[0.64rem] font-extrabold tracking-[0.14em] text-brass">
          <svg viewBox="0 0 24 12" width="22" height="11" aria-hidden>
            <path d="M1 6 C6 0 9 12 12 6 S18 0 23 6" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          BUTTERFLY EFFECT · FROM DECISION {from + 1}
        </div>
      )}
      <div className="flex gap-3 p-3">
        {leader && e.kind === "reaction" && (
          <div className="halftone h-14 w-11 shrink-0 overflow-hidden rounded-[4px] bg-black">
            <Portrait look={leader.look} size={44} label={leader.name} mood="angry" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="text-[0.64rem] font-extrabold tracking-[0.16em]" style={{ color }}>
            {label}
          </div>
          <h3 className={`display mt-0.5 leading-tight font-extrabold ${first ? "text-[1.3rem]" : "text-[1.12rem]"}`}>{t(e.headline)}</h3>
          {!children && <p className="mt-1 text-[0.86rem] leading-snug text-paper-2">{e.text}</p>}
          {children}
          {!children && (e.applied.length > 0 || (e.swings?.some((w) => Math.abs(w.delta) >= 2) ?? false)) && (
            <div className="mt-2 flex flex-wrap gap-1">
              {e.applied.map((a) => (
                <span key={a.stat} className={`rounded-[3px] px-1.5 py-0.5 text-[0.7rem] font-bold ${a.impact >= 0 ? "bg-[rgb(124_245_180/0.12)] text-phosphor" : "bg-[rgb(255_58_46/0.14)] text-tally"}`}>
                  {short(t(ctx.scenario.stats.find((x) => x.key === a.stat)!.label))} {a.delta > 0 ? `+${a.delta}` : a.delta}
                </span>
              ))}
              {e.swings?.filter((w) => Math.abs(w.delta) >= 2).map((w) => (
                <span key={w.actor} className="rounded-[3px] border border-line px-1.5 py-0.5 text-[0.7rem] font-semibold text-paper-2">
                  {actors.find((a) => a.id === w.actor)?.name ?? w.actor} {w.delta > 0 ? "▲" : "▼"}
                  {Math.abs(w.delta)}
                </span>
              ))}
            </div>
          )}
          {e.lit && <p className="mt-1.5 flex items-center gap-1 text-[0.75rem] font-bold text-amber"><FlameIcon size={12} /> New fire: {ctx.scenario.events.find((x) => x.id === e.lit)?.fire?.label}</p>}
          {e.doused && <p className="mt-1.5 text-[0.75rem] font-bold text-phosphor">Fire out: {e.doused.map((d) => ctx.scenario.events.find((x) => x.id === d)?.fire?.label ?? d).join(", ")}</p>}
          {e.hidden && e.hidden.length > 0 && <p className="mt-1.5 text-[0.72rem] text-dim">Kept off the record for now: {e.hidden.map((h) => `${short(t(ctx.scenario.stats.find((x) => x.key === h.stat)!.label))} ${h.delta > 0 ? "+" : ""}${h.delta}`).join(", ")}</p>}
        </div>
      </div>
    </article>
  );
}

function Briefing({ ctx, state, actors, onInspect, onGo, secret }: { ctx: Ctx; state: SimState; actors: Actor[]; onInspect: (id: string) => void; onGo: () => void; secret: string | null }) {
  const { scenario } = ctx;
  const me = ctx.characters[state.character];
  const t = (s: string) => fill(s, ctx, state);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <div className="flex items-center gap-2">
          <span className="text-[0.64rem] font-extrabold tracking-[0.18em] text-[var(--mode)]">INTEL BRIEFING</span>
          <span className="h-px flex-1 bg-line" />
        </div>
        <p className="mt-2 text-[1.02rem] leading-snug font-semibold">{t(scenario.objective)}</p>

        {actors.length > 0 && (
          <>
            <div className="mt-3 text-[0.62rem] font-extrabold tracking-[0.16em] text-dim">ON THE BOARD · TAP TO INSPECT</div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {actors.map((a) => {
                const st = stanceOf(state.actors[a.id] ?? a.start);
                return (
                  <button key={a.id} onClick={() => onInspect(a.id)} className="flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[0.76rem] font-semibold hover:border-paper-2">
                    <span className="h-2 w-2 rounded-full" style={{ background: STANCE[st].color }} />
                    {a.name}
                    <span className="text-dim">{STANCE[st].label}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        <div className="mt-3 text-[0.62rem] font-extrabold tracking-[0.16em] text-dim">WHAT YOU&apos;RE MANAGING</div>
        <ul className="mt-1 space-y-1 text-[0.82rem] text-paper-2">
          {scenario.stats.map((d) => (
            <li key={d.key}>
              <b className="text-paper">{t(d.label)}.</b> {t(d.hint)}
            </li>
          ))}
        </ul>

        <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
          <div className="rounded-[6px] border border-line p-2">
            <div className="text-lg font-black">{scenario.rounds.length}</div>
            <div className="text-[0.62rem] font-bold tracking-wider text-dim">DECISIONS</div>
          </div>
          <div className="rounded-[6px] border border-cyan/40 p-2 text-cyan">
            <div className="text-lg font-black">{state.intel}</div>
            <div className="text-[0.62rem] font-bold tracking-wider">INTEL</div>
          </div>
          <div className="rounded-[6px] border border-line p-2">
            <div className="text-lg font-black">{scenario.timer ? `${scenario.timer}s` : "1×"}</div>
            <div className="text-[0.62rem] font-bold tracking-wider text-dim">{scenario.timer ? "PER CALL" : "OFF THE RECORD"}</div>
          </div>
        </div>
        <p className="mt-2 text-[0.76rem] leading-snug text-dim">
          <b className="text-brass">{me.ability.name}:</b> {me.ability.text}
        </p>
        {state.fires.length > 0 && (
          <p className="mt-2 flex items-center gap-1.5 text-[0.8rem] font-semibold text-amber">
            <FlameIcon size={14} /> Already burning: {state.fires.map((f) => scenario.events.find((e) => e.id === f)?.fire?.label).join(", ")}. Each one costs you every turn until you deal with it.
          </p>
        )}
        {secret && (
          <p className="mt-2 rounded-[6px] border border-dashed border-tally/60 p-2 text-[0.82rem]">
            <b className="text-tally">Secret objective:</b> {secret}
          </p>
        )}
      </div>
      <div className="shrink-0 border-t border-line p-3 pb-[calc(0.75rem+var(--safe-b))]">
        <button onClick={onGo} className="flex min-h-13 w-full items-center justify-center rounded-[8px] bg-tally text-[1.02rem] font-extrabold tracking-wide text-[#1a0503] transition active:scale-[0.98]">
          Take the first call ▸
        </button>
      </div>
    </div>
  );
}
