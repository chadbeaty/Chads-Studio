"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { act, CRED, leadOpen, questionOpen, truthMeter, type Accusation, type CaseAction, type CaseLog, type CaseState } from "@/engine/case";
import type { CaseScenario, Evidence, Person } from "@/engine/types";
import { buzz, muted, setMuted, sfx } from "@/lib/sfx";
import { Portrait, type Mood } from "../Portrait";
import { Satire } from "../ui";
import { LockIcon } from "./verbs";

// Conspiracy mode as a board game: evidence pinned to a light table, red string dragged between clues,
// suspects questioned face to face, exhibits stamped by the lab, and a clock of actions running down.

const KIND_LABEL: Record<Evidence["kind"], string> = { document: "DOCUMENT", photo: "PHOTO", record: "RECORD", testimony: "TESTIMONY", timeline: "TIMELINE", message: "MESSAGE" };
const TONE = { good: "#2f9e6a", mid: "#b7791f", bad: "#d1281f" };

function CredStamp({ e, big }: { e: Evidence; big?: boolean }) {
  const c = CRED[e.credibility];
  return (
    <span
      className={`stamp-in inline-block rounded-[2px] border-2 font-black tracking-widest uppercase ${big ? "px-3 py-1 text-[0.9rem]" : "px-1 py-px text-[0.52rem]"}`}
      style={{ color: TONE[c.tone], borderColor: TONE[c.tone] }}
    >
      {c.label}
    </span>
  );
}

function Meter({ value }: { value: number }) {
  const tone = value >= 65 ? "#7cf5b4" : value >= 40 ? "#ffb020" : "#ff3a2e";
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex gap-[2px]">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="h-3 w-[5px] rounded-[1px] transition-colors duration-500" style={{ background: i < Math.round(value / 10) ? tone : "#2b2722", boxShadow: i < Math.round(value / 10) ? `0 0 6px ${tone}` : undefined }} />
        ))}
      </div>
      <span className="w-6 text-[0.8rem] font-black tabular-nums" style={{ color: tone }}>
        {value}
      </span>
    </div>
  );
}

type Sheet = null | "field" | "call" | { person: string } | { file: string };

export function CaseGame({
  scenario: c,
  state,
  onState,
  onAccuse,
  onRestart,
  onLeave,
}: {
  scenario: CaseScenario;
  state: CaseState;
  onState: (s: CaseState) => void;
  onAccuse: (a: Accusation) => void;
  onRestart?: () => void;
  onLeave?: () => void;
}) {
  const evMap = useMemo(() => Object.fromEntries(c.evidence.map((e) => [e.id, e])), [c]);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [toast, setToast] = useState<CaseLog | null>(null);
  const [fresh, setFresh] = useState<string[]>([]);
  const [theory, setTheory] = useState(c.theories[0].id);
  const [exhibits, setExhibits] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [mute, setMute] = useState(() => muted());
  const [stories, setStories] = useState(state.actions.length === 0);
  const [answer, setAnswer] = useState<{ person: string; ask: string; text: string; mood: Mood; found: string[] } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(id);
  }, [toast]);

  const run = (a: CaseAction) => {
    try {
      const next = act(c, state, a);
      setError(null);
      const log = next.log[next.log.length - 1];
      onState(next);
      setFresh(log.found);
      if (log.kind === "miss") {
        sfx("bad");
        buzz(40);
      } else if (log.kind === "verify") {
        sfx("stamp");
        buzz(30);
      } else {
        sfx(log.found.length ? "good" : "tap");
      }
      return { next, log };
    } catch (e) {
      setError(e instanceof Error ? e.message : "That didn't work");
      sfx("bad");
      return null;
    }
  };

  const leads = c.leads.filter((l) => leadOpen(c, state, l.id));
  const unseen = c.evidence.length - state.found.length;
  const meter = truthMeter(c, state, theory);
  const out = state.actionsLeft <= 0;
  const file = sheet && typeof sheet === "object" && "file" in sheet ? evMap[sheet.file] : null;
  const person = sheet && typeof sheet === "object" && "person" in sheet ? c.people.find((p) => p.id === sheet.person) : null;

  return (
    <div className="m-conspiracy fixed inset-0 z-50 flex flex-col bg-black pt-[var(--safe-t)]">
      {/* HUD */}
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line/70 px-2">
        <button onClick={() => setMenu(true)} className="grid h-10 w-10 place-items-center rounded-[6px] text-paper-2 hover:bg-panel" aria-label="Pause menu">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
            <path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </button>
        <div className="min-w-0 flex-1">
          <div className="text-[0.58rem] font-extrabold tracking-[0.16em] text-dim">TIME TO DEADLINE</div>
          <div className="flex gap-[3px]" aria-label={`${state.actionsLeft} of ${c.budget} actions left`}>
            {Array.from({ length: c.budget }, (_, i) => (
              <span key={i} className={`h-2.5 flex-1 rounded-[2px] transition-colors ${i < state.actionsLeft ? "bg-cyan shadow-[0_0_6px_#7fd3e8]" : "bg-line"}`} />
            ))}
          </div>
        </div>
        <button onClick={() => setSheet("call")} className="rounded-[6px] border border-line px-2 py-1 text-left" aria-label="Truth meter: open your theory">
          <div className="text-[0.52rem] font-extrabold tracking-[0.16em] text-dim">TRUTH METER</div>
          <Meter value={meter} />
        </button>
        <button
          onClick={() => {
            setMuted(!mute);
            setMute(!mute);
          }}
          className="grid h-10 w-9 place-items-center text-dim"
          aria-label={mute ? "Sound on" : "Sound off"}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M4 10v4h3l5 4V6L7 10H4z" />
            {mute ? <path d="M16 9l5 6M21 9l-5 6" /> : <path d="M16 9a4 4 0 010 6" />}
          </svg>
        </button>
      </header>

      {/* Suspects rail */}
      <div className="scroll-x flex shrink-0 gap-2 border-b border-line/70 bg-soot px-3 py-2">
        {c.people.map((p) => {
          const open = p.questions.filter((q) => questionOpen(c, state, p.id, q.id)).length;
          return (
            <button
              key={p.id}
              onClick={() => {
                sfx("tap");
                setAnswer(null);
                setSheet({ person: p.id });
              }}
              className="flex shrink-0 items-center gap-2 rounded-full border border-line bg-black py-1 pr-3 pl-1 hover:border-cyan"
            >
              <span className="halftone h-9 w-9 overflow-hidden rounded-full bg-black">
                <Portrait look={p.look} size={36} label={p.name} />
              </span>
              <span className="text-left">
                <span className="block text-[0.8rem] leading-tight font-bold">{p.name.split(" ").slice(-1)[0]}</span>
                <span className={`block text-[0.62rem] font-bold ${open ? "text-cyan" : "text-dim"}`}>{open ? `${open} to ask` : "nothing new"}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* The board */}
      <Board
        c={c}
        state={state}
        fresh={fresh}
        unseen={unseen}
        stories={stories}
        onStories={() => setStories(!stories)}
        onOpen={(id) => {
          sfx("tap");
          setSheet({ file: id });
        }}
        onLink={(a, b) => {
          const r = run({ type: "link", a, b });
          if (r) setToast(r.log);
        }}
      />

      {error && (
        <p role="alert" className="absolute inset-x-3 bottom-24 z-30 rounded-[6px] border border-tally/60 bg-black px-3 py-2 text-sm text-tally" onClick={() => setError(null)}>
          {error}
        </p>
      )}

      {toast && (
        <div className="rise absolute inset-x-3 bottom-[calc(5.5rem+var(--safe-b))] z-30 rounded-[8px] border bg-black/95 p-3 shadow-[0_10px_30px_rgb(0_0_0/0.6)]" style={{ borderColor: toast.kind === "miss" ? "#36312a" : "#7fd3e8" }} onClick={() => setToast(null)} role="status">
          <div className={`text-[0.62rem] font-extrabold tracking-[0.16em] ${toast.kind === "miss" ? "text-dim" : "text-cyan"}`}>{{ lead: "FIELD WORK", ask: "ON THE RECORD", verify: "LAB CHECK", link: "THE STRING HOLDS", miss: "DEAD END" }[toast.kind]}</div>
          <div className="mt-0.5 text-[0.95rem] font-bold">{toast.title}</div>
          <p className="mt-0.5 text-[0.84rem] leading-snug text-paper-2">{toast.text}</p>
          {toast.found.length > 0 && <p className="mt-1 text-[0.78rem] font-bold text-cyan">Pinned to the board: {toast.found.map((id) => evMap[id].title).join(", ")}</p>}
          <span className="absolute top-2 right-3 text-dim">✕</span>
        </div>
      )}

      {/* Dock */}
      <nav className="grid shrink-0 grid-cols-[1fr_1.3fr] gap-2 border-t border-line bg-soot p-3 pb-[calc(0.75rem+var(--safe-b))]">
        <button
          onClick={() => {
            sfx("tap");
            setSheet("field");
          }}
          disabled={out}
          className="relative min-h-13 rounded-[8px] border border-cyan/50 font-bold text-cyan disabled:opacity-40"
        >
          Field work
          {leads.length > 0 && !out && <span className="absolute -top-1.5 -right-1.5 grid h-5 w-5 place-items-center rounded-full bg-cyan text-[0.7rem] font-black text-ink">{leads.length}</span>}
        </button>
        <button
          onClick={() => {
            sfx("commit");
            setSheet("call");
          }}
          className={`min-h-13 rounded-[8px] font-black tracking-wide uppercase transition ${out ? "animate-pulse bg-tally text-[#1a0503]" : "bg-paper text-ink"}`}
        >
          {out ? "Out of time: make the call" : "Make the call"}
        </button>
      </nav>

      {/* Sheets */}
      {sheet === "field" && (
        <Overlay title="Field work" sub="One hour each. Some leads only open once you hold the right evidence." onClose={() => setSheet(null)}>
          <div className="grid gap-2">
            {leads.length === 0 && <p className="text-[0.9rem] text-dim">No open leads. Question someone, connect what you have, or make the call.</p>}
            {leads.map((l, i) => (
              <button
                key={l.id}
                disabled={out}
                onClick={() => {
                  const r = run({ type: "lead", id: l.id });
                  if (r) {
                    setSheet(null);
                    setToast(r.log);
                  }
                }}
                className="deal flex items-start gap-3 rounded-[8px] border border-line bg-panel p-3 text-left hover:border-cyan disabled:opacity-40"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-cyan/60 text-cyan">
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <circle cx="10" cy="10" r="6" />
                    <path d="M15 15l5 5" />
                  </svg>
                </span>
                <span>
                  <span className="block font-bold">{l.label}</span>
                  <span className="block text-[0.85rem] text-paper-2">{l.detail}</span>
                </span>
                <span className="ml-auto shrink-0 text-[0.7rem] font-bold text-cyan">−1h</span>
              </button>
            ))}
          </div>
        </Overlay>
      )}

      {person && (
        <Interrogation
          c={c}
          p={person}
          state={state}
          answer={answer?.person === person.id ? answer : null}
          out={out}
          evMap={evMap}
          onAsk={(qid) => {
            const q = person.questions.find((x) => x.id === qid)!;
            const r = run({ type: "ask", person: person.id, q: qid });
            if (r) setAnswer({ person: person.id, ask: q.ask, text: q.answer, mood: q.requires ? "worried" : q.reveals ? "calm" : "smug", found: r.log.found });
          }}
          onClose={() => setSheet(null)}
        />
      )}

      {file && (
        <FileView
          e={file}
          checked={state.verified.includes(file.id)}
          canCheck={!out}
          onCheck={() => run({ type: "verify", id: file.id })}
          onClose={() => setSheet(null)}
        />
      )}

      {sheet === "call" && (
        <Overlay title="Make the call" sub="Pick what really happened, then pin one to three exhibits to it. Weak evidence won't hold. Planted evidence will sink you." onClose={() => setSheet(null)}>
          <div className="grid gap-2" role="radiogroup" aria-label="Theory">
            {c.theories.map((th) => {
              const on = theory === th.id;
              const sus = th.suspect ? c.people.find((p) => p.id === th.suspect) : undefined;
              return (
                <button
                  key={th.id}
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    sfx("tap");
                    setTheory(th.id);
                  }}
                  className={`flex items-center gap-3 rounded-[8px] border p-2.5 text-left transition ${on ? "paper border-transparent" : "border-line bg-panel"}`}
                >
                  {sus ? (
                    <span className="halftone h-12 w-10 shrink-0 overflow-hidden rounded-[4px] bg-black">
                      <Portrait look={sus.look} size={40} label={sus.name} mood={on ? "worried" : "calm"} />
                    </span>
                  ) : (
                    <span className={`grid h-12 w-10 shrink-0 place-items-center rounded-[4px] border text-[1.1rem] font-black ${on ? "border-ink/40" : "border-line text-dim"}`}>?</span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block text-[0.95rem] font-bold">{th.label}</span>
                    <span className={`block text-[0.8rem] leading-snug ${on ? "text-ink/75" : "text-paper-2"}`}>{th.summary}</span>
                  </span>
                  {on && <span className="text-[0.6rem] font-black tracking-widest text-tally">YOUR CALL</span>}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex items-center justify-between rounded-[8px] border border-line px-3 py-2">
            <span className="text-[0.74rem] text-paper-2">How well what you hold backs it</span>
            <Meter value={meter} />
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-[0.66rem] font-extrabold tracking-[0.16em] text-dim">PIN YOUR EXHIBITS</span>
            <span className="text-[0.8rem] font-black">{exhibits.length}/3</span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {state.found.map((id) => {
              const e = evMap[id];
              const on = exhibits.includes(id);
              return (
                <button
                  key={id}
                  aria-pressed={on}
                  onClick={() => {
                    sfx("tap");
                    setExhibits((x) => (on ? x.filter((y) => y !== id) : x.length >= 3 ? x : [...x, id]));
                  }}
                  className={`paper relative rounded-[4px] p-2 text-left transition ${on ? "outline-3 outline-tally" : "opacity-80"}`}
                >
                  {on && <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-tally shadow" />}
                  <span className="block text-[0.52rem] font-extrabold tracking-[0.14em] text-ink/55">{KIND_LABEL[e.kind]}</span>
                  <span className="block text-[0.8rem] leading-tight font-bold">{e.title}</span>
                  <span className="mt-1 block">{state.verified.includes(id) ? <CredStamp e={e} /> : <span className="text-[0.6rem] text-ink/50">not lab-checked</span>}</span>
                </button>
              );
            })}
          </div>
          <button
            disabled={exhibits.length === 0}
            onClick={() => {
              sfx("stamp");
              buzz(50);
              onAccuse({ theory, exhibits });
            }}
            className="mt-4 flex min-h-13 w-full items-center justify-center rounded-[8px] bg-tally text-[1.02rem] font-black tracking-wide text-[#1a0503] uppercase disabled:opacity-40"
          >
            {exhibits.length ? "Go to print" : "Pin at least one exhibit"}
          </button>
          {!out && <p className="mt-2 text-center text-[0.78rem] text-dim">You still have {state.actionsLeft} hour{state.actionsLeft === 1 ? "" : "s"}. Unused time scores.</p>}
        </Overlay>
      )}

      {menu && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/80 p-6" onClick={() => setMenu(false)}>
          <div className="rise w-full max-w-xs rounded-[10px] border border-line bg-soot p-4" onClick={(e) => e.stopPropagation()}>
            <div className="display text-2xl font-extrabold italic">Paused</div>
            <p className="mt-2 text-[0.85rem] text-dim">Your investigation is saved on this device.</p>
            <div className="mt-4 grid gap-2">
              <button onClick={() => setMenu(false)} className="min-h-12 rounded-[8px] bg-paper font-bold text-ink">
                Resume
              </button>
              {onRestart && (
                <button onClick={onRestart} className="min-h-12 rounded-[8px] border border-line font-bold">
                  Restart this case
                </button>
              )}
              {onLeave && (
                <button onClick={onLeave} className="min-h-12 rounded-[8px] border border-line font-bold text-dim">
                  Leave (saved)
                </button>
              )}
            </div>
            <div className="mt-4">
              <Satire text={c.disclaimer ?? ""} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── The board ───────────────────────── */

function Board({
  c,
  state,
  fresh,
  unseen,
  stories,
  onStories,
  onOpen,
  onLink,
}: {
  c: CaseScenario;
  state: CaseState;
  fresh: string[];
  unseen: number;
  stories: boolean;
  onStories: () => void;
  onOpen: (id: string) => void;
  onLink: (a: string, b: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<Record<string, { x: number; y: number }>>({});
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [drag, setDrag] = useState<{ from: string; x: number; y: number; over: string | null } | null>(null);
  const [armed, setArmed] = useState<string | null>(null);
  const evMap = Object.fromEntries(c.evidence.map((e) => [e.id, e]));

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const out: Record<string, { x: number; y: number }> = {};
      el.querySelectorAll<HTMLElement>("[data-pin]").forEach((n) => {
        const b = n.getBoundingClientRect();
        out[n.dataset.pin!] = { x: b.left - r.left + b.width / 2 + el.scrollLeft, y: b.top - r.top + b.height / 2 + el.scrollTop };
      });
      setPos(out);
      setSize({ w: el.scrollWidth, h: el.scrollHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const inner = el.firstElementChild;
    if (inner) ro.observe(inner);
    return () => ro.disconnect();
  }, [state.found.length, stories]);

  // Drag a string from a pin to another card. Releasing on a card connects; a tap arms the pin instead.
  const local = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return { x: e.clientX - r.left + box.current!.scrollLeft, y: e.clientY - r.top + box.current!.scrollTop };
  };
  const cardAt = (e: React.PointerEvent) => (document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-card]") as HTMLElement | null)?.dataset.card ?? null;

  const onDown = (id: string) => (e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    setDrag({ from: id, ...local(e), over: null });
    sfx("tap");
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const over = cardAt(e);
    setDrag({ ...drag, ...local(e), over: over && over !== drag.from ? over : null });
  };
  const onUp = (e: React.PointerEvent) => {
    if (!drag) return;
    const to = cardAt(e);
    const from = drag.from;
    setDrag(null);
    if (to && to !== from) {
      setArmed(null);
      onLink(from, to);
    } else if (!to || to === from) {
      // A tap on a pin: arm it, or connect to the armed one.
      if (armed && armed !== from) {
        setArmed(null);
        onLink(armed, from);
      } else setArmed(armed === from ? null : from);
    }
  };

  const tried = (a: string, b: string) => {
    const k = [a, b].sort().join("|");
    return state.links.includes(k) || state.misses.includes(k);
  };

  return (
    <div
      ref={box}
      className="lighttable relative min-h-0 flex-1 touch-pan-y overflow-y-auto"
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerLeave={() => setDrag(null)}
    >
      <div className="relative px-3 pt-3 pb-6">
        {/* The two stories, pinned top */}
        <button onClick={onStories} className="mb-3 w-full text-left">
          {stories ? (
            <div className="grid grid-cols-2 gap-2">
              <div className="paper -rotate-1 rounded-[3px] p-2.5 shadow-[0_6px_14px_-8px_rgb(0_0_0/0.6)]">
                <div className="text-[0.56rem] font-extrabold tracking-[0.16em] text-ink/60">OFFICIAL STORY</div>
                <p className="mt-0.5 text-[0.78rem] leading-snug">{c.official}</p>
              </div>
              <div className="rotate-1 rounded-[3px] border-2 border-dashed border-[#d1281f] bg-[#fff4ec] p-2.5 text-ink shadow-[0_6px_14px_-8px_rgb(0_0_0/0.6)]">
                <div className="text-[0.56rem] font-extrabold tracking-[0.16em] text-[#d1281f]">WHAT THE INTERNET SAYS</div>
                <p className="mt-0.5 text-[0.78rem] leading-snug">{c.hidden}</p>
              </div>
            </div>
          ) : (
            <span className="inline-block rounded-full bg-ink/80 px-3 py-1 text-[0.7rem] font-bold text-paper">Show the official story vs the internet&apos;s</span>
          )}
        </button>

        <p className="mb-2 text-center text-[0.72rem] font-semibold text-ink/70">
          {armed ? `Now tap another pin to connect it to “${evMap[armed].title}”` : "Drag red string from one pin to another card. Strings are free."}
        </p>

        <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
          {state.found.map((id, i) => {
            const e = evMap[id];
            const isNew = fresh.includes(id);
            const target = drag && drag.over === id;
            const done = drag && drag.from !== id && tried(drag.from, id);
            return (
              <div key={id} data-card={id} className="relative" style={{ transform: `rotate(${((i * 37) % 7) - 3}deg)` }}>
                <div className={`deal paper relative rounded-[3px] px-2.5 pt-4 pb-2.5 text-ink shadow-[0_8px_16px_-8px_rgb(0_0_0/0.7)] transition ${target ? "scale-105 outline-3 outline-[#d1281f]" : ""} ${isNew ? "outline-3 outline-cyan" : ""} ${done ? "opacity-50" : ""}`} style={{ animationDelay: `${i * 40}ms` }}>
                  <button onClick={() => onOpen(id)} className="block w-full text-left">
                    <span className="block text-[0.54rem] font-extrabold tracking-[0.16em] text-ink/55">{KIND_LABEL[e.kind]}</span>
                    <span className="mt-0.5 block text-[0.84rem] leading-tight font-bold">{e.title}</span>
                    <span className="mt-1 block text-[0.68rem] leading-snug text-ink/65">{e.source}</span>
                  </button>
                  <div className="mt-1.5 min-h-4">{state.verified.includes(id) ? <CredStamp e={e} /> : <span className="text-[0.58rem] font-semibold text-ink/45">not lab-checked</span>}</div>
                  {isNew && <span className="absolute -top-2 right-1 rounded-[2px] bg-cyan px-1 text-[0.54rem] font-black text-ink">NEW</span>}
                </div>
                {/* the pin: drag handle */}
                <button
                  data-pin={id}
                  onPointerDown={onDown(id)}
                  aria-label={`String from ${e.title}`}
                  aria-pressed={armed === id}
                  className="absolute -top-2.5 left-1/2 z-20 grid h-9 w-9 -translate-x-1/2 touch-none place-items-center"
                >
                  <span className={`block h-4 w-4 rounded-full border-2 border-black/40 shadow-[0_2px_3px_rgb(0_0_0/0.5)] ${armed === id || drag?.from === id ? "scale-125 bg-[#ff3a2e]" : "bg-[#d1281f]"}`} />
                </button>
              </div>
            );
          })}
          {Array.from({ length: Math.min(unseen, 6) }, (_, i) => (
            <div key={`unk-${i}`} className="grid min-h-[5.5rem] place-items-center rounded-[3px] border-2 border-dashed border-ink/25 text-center">
              <span className="text-[0.66rem] font-bold text-ink/45">
                ?<br />
                still out there
              </span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-center text-[0.72rem] font-semibold text-ink/60">
          {state.links.length} string{state.links.length === 1 ? "" : "s"} holding · {state.misses.length} dead end{state.misses.length === 1 ? "" : "s"} · {unseen} clue{unseen === 1 ? "" : "s"} not found
        </p>
      </div>

      <svg className="pointer-events-none absolute top-0 left-0 z-10" width={size.w} height={size.h} aria-hidden>
        <defs>
          <filter id="string-shadow">
            <feDropShadow dx="0" dy="2" stdDeviation="1.2" floodOpacity="0.45" />
          </filter>
        </defs>
        {state.misses.map((k) => {
          const [a, b] = k.split("|");
          if (!pos[a] || !pos[b]) return null;
          return <line key={k} x1={pos[a].x} y1={pos[a].y} x2={pos[b].x} y2={pos[b].y} stroke="rgb(23 20 15 / 0.25)" strokeWidth={1.5} strokeDasharray="4 5" />;
        })}
        {state.links.map((k) => {
          const [a, b] = k.split("|");
          if (!pos[a] || !pos[b]) return null;
          const mx = (pos[a].x + pos[b].x) / 2;
          const my = (pos[a].y + pos[b].y) / 2 + 18;
          return <path key={k} d={`M${pos[a].x},${pos[a].y} Q${mx},${my} ${pos[b].x},${pos[b].y}`} stroke="#d1281f" strokeWidth={2.6} fill="none" filter="url(#string-shadow)" className="roll" />;
        })}
        {drag && pos[drag.from] && (
          <path d={`M${pos[drag.from].x},${pos[drag.from].y} Q${(pos[drag.from].x + drag.x) / 2},${(pos[drag.from].y + drag.y) / 2 + 20} ${drag.x},${drag.y}`} stroke="#ff3a2e" strokeWidth={2.6} fill="none" strokeDasharray={drag.over ? undefined : "6 4"} />
        )}
      </svg>
    </div>
  );
}

/* ───────────────────────── Interrogation ───────────────────────── */

function Typed({ text }: { text: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setN((x) => (x >= text.length ? x : x + 2)), 18);
    return () => clearInterval(id);
  }, [text]);
  return (
    <span onClick={() => setN(text.length)}>
      {text.slice(0, n)}
      {n < text.length && <span className="animate-pulse">▍</span>}
    </span>
  );
}

function Interrogation({
  c,
  p,
  state,
  answer,
  out,
  evMap,
  onAsk,
  onClose,
}: {
  c: CaseScenario;
  p: Person;
  state: CaseState;
  answer: { ask: string; text: string; mood: Mood; found: string[] } | null;
  out: boolean;
  evMap: Record<string, Evidence>;
  onAsk: (q: string) => void;
  onClose: () => void;
}) {
  const open = p.questions.filter((q) => questionOpen(c, state, p.id, q.id));
  const locked = p.questions.filter((q) => !state.asked.includes(`${p.id}.${q.id}`) && !questionOpen(c, state, p.id, q.id));
  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-black pt-[var(--safe-t)]">
      <header className="flex h-12 shrink-0 items-center justify-between px-3">
        <span className="text-[0.64rem] font-extrabold tracking-[0.18em] text-cyan">INTERVIEW ROOM · ON THE RECORD</span>
        <button onClick={onClose} className="grid h-10 w-10 place-items-center text-paper-2" aria-label="Leave the interview">
          ✕
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-4">
        <div className="flex items-end gap-3">
          <div className="halftone w-32 shrink-0 overflow-hidden rounded-[8px] border border-line bg-black">
            <Portrait look={p.look} size={128} label={p.name} mood={answer?.mood ?? "calm"} />
          </div>
          <div className="pb-1">
            <div className="display text-[1.5rem] leading-none font-black">{p.name}</div>
            <div className="mt-1 text-[0.76rem] font-bold text-cyan">{p.role}</div>
            <p className="mt-1.5 text-[0.8rem] leading-snug text-paper-2">{p.bio}</p>
          </div>
        </div>

        {answer && (
          <div className="mt-4">
            <p className="ml-auto w-fit max-w-[85%] rounded-[12px] rounded-br-[2px] bg-cyan px-3 py-2 text-[0.88rem] font-semibold text-ink">{answer.ask}</p>
            <div key={answer.text} className="rise relative mt-2 max-w-[92%] rounded-[12px] rounded-bl-[2px] bg-paper px-3 py-2.5 text-[0.95rem] leading-snug text-ink">
              <Typed text={answer.text} />
            </div>
            {answer.found.length > 0 && <p className="mt-2 text-[0.8rem] font-bold text-cyan">New on your board: {answer.found.map((id) => evMap[id].title).join(", ")}</p>}
          </div>
        )}

        <div className="mt-5 text-[0.62rem] font-extrabold tracking-[0.16em] text-dim">ASK · ONE HOUR EACH</div>
        <div className="mt-2 grid gap-2 pb-4">
          {open.length === 0 && <p className="text-[0.86rem] text-dim">Nothing more to ask {p.name.split(" ")[0]} right now.</p>}
          {open.map((q) => (
            <button key={q.id} disabled={out} onClick={() => onAsk(q.id)} className="flex items-center gap-2 rounded-[10px] border border-cyan/40 bg-panel px-3 py-2.5 text-left text-[0.92rem] font-semibold hover:border-cyan disabled:opacity-40">
              <span className="flex-1">“{q.ask}”</span>
              <span className="shrink-0 text-[0.7rem] font-bold text-cyan">−1h</span>
            </button>
          ))}
          {locked.map((q) => (
            <div key={q.id} className="flex items-center gap-2 rounded-[10px] border border-dashed border-line px-3 py-2.5 text-[0.86rem] text-dim">
              <LockIcon />
              <span className="flex-1">A sharper question opens once you hold {q.requires?.map((id) => (state.found.includes(id) ? evMap[id].title : "the right evidence")).join(" and ")}.</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Evidence file ───────────────────────── */

function FileView({ e, checked, canCheck, onCheck, onClose }: { e: Evidence; checked: boolean; canCheck: boolean; onCheck: () => void; onClose: () => void }) {
  const [scanning, setScanning] = useState(false);
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/75 p-3 sm:items-center" role="dialog" aria-modal aria-label={e.title} onClick={onClose}>
      <div className="rise relative max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-[6px] bg-paper text-ink" onClick={(x) => x.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 border-b border-ink/20 p-4">
          <div>
            <div className="text-[0.62rem] font-extrabold tracking-[0.18em] text-ink/60">
              {KIND_LABEL[e.kind]} · {e.source}
            </div>
            <h3 className="display mt-1 text-[1.4rem] leading-tight font-bold">{e.title}</h3>
          </div>
          <button onClick={onClose} className="min-h-11 min-w-11 rounded-[4px] border border-ink/30 text-sm font-bold" aria-label="Close">
            ✕
          </button>
        </div>
        <div className="p-4">
          <p className="text-[0.92rem]">{e.summary}</p>
          <div className="relative mt-3 overflow-hidden rounded-[3px] border border-ink/20 bg-[#e6dcc6] p-3 font-[family-name:var(--font-courier)] text-[0.86rem] leading-relaxed">
            <div className="mb-2 text-[0.62rem] font-bold tracking-widest text-tally">FICTIONAL · PART OF A GAME · NOT A REAL DOCUMENT</div>
            {e.lines.map((l, i) => (
              <p key={i}>{l}</p>
            ))}
            {scanning && <div className="scan pointer-events-none absolute inset-x-0 h-8 bg-[linear-gradient(180deg,transparent,rgb(127_211_232/0.55),transparent)]" />}
          </div>
          {checked && !scanning ? (
            <div className="mt-4 flex flex-col items-start gap-2">
              <CredStamp e={e} big />
              <p className="text-[0.88rem]">{e.verdict}</p>
            </div>
          ) : (
            <button
              disabled={!canCheck || scanning}
              onClick={() => {
                setScanning(true);
                sfx("roll");
                setTimeout(() => {
                  onCheck();
                  setScanning(false);
                }, 1100);
              }}
              className="mt-4 flex min-h-12 w-full items-center justify-center rounded-[6px] bg-ink font-bold text-paper disabled:opacity-40"
            >
              {scanning ? "Lab is checking…" : canCheck ? "Send to the lab · 1 hour" : "Out of time"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Overlay({ title, sub, onClose, children }: { title: string; sub?: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-black pt-[var(--safe-t)]" role="dialog" aria-modal aria-label={title}>
      <header className="flex shrink-0 items-start justify-between gap-3 px-4 pt-3">
        <div>
          <h2 className="display text-[1.7rem] leading-none font-black italic">{title}</h2>
          {sub && <p className="mt-1 text-[0.82rem] leading-snug text-paper-2">{sub}</p>}
        </div>
        <button onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-[6px] text-paper-2 hover:bg-panel" aria-label="Back to the board">
          ✕
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-[calc(1rem+var(--safe-b))]">{children}</div>
    </div>
  );
}
