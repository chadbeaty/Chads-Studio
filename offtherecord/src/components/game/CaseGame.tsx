"use client";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { act, CRED, leadOpen, questionOpen, truthMeter, type Accusation, type CaseAction, type CaseState } from "@/engine/case";
import type { CaseScenario, Evidence } from "@/engine/types";
import { Portrait } from "../Portrait";
import { Button, Redacted, Satire } from "../ui";

type Tab = "desk" | "table" | "call";

const KIND_LABEL: Record<Evidence["kind"], string> = { document: "DOCUMENT", photo: "PHOTO", record: "RECORD", testimony: "TESTIMONY", timeline: "TIMELINE", message: "MESSAGE" };
const TONE_CLASS = { good: "border-phosphor text-phosphor", mid: "border-amber text-amber", bad: "border-tally text-tally" };

function CredStamp({ e }: { e: Evidence }) {
  const c = CRED[e.credibility];
  return <span className={`stamp inline-block -rotate-3 rounded-[2px] border-2 px-1.5 py-0.5 text-[0.6rem] font-extrabold tracking-widest uppercase ${TONE_CLASS[c.tone]}`}>{c.label}</span>;
}

function TruthMeter({ value }: { value: number }) {
  const lit = Math.round(value / 5);
  const tone = value >= 65 ? "good" : value >= 40 ? "mid" : "bad";
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[0.68rem] font-extrabold tracking-[0.18em] text-dim">TRUTH METER</span>
        <span className="text-lg font-bold tabular-nums">{value}</span>
      </div>
      <div className="leds mt-1" aria-hidden>
        {Array.from({ length: 20 }, (_, i) => (
          <span key={i} className="led" data-lit={i < lit ? tone : undefined} />
        ))}
      </div>
      <p className="mt-1 text-[0.7rem] text-dim">How well the evidence you hold backs this theory. Unchecked evidence counts a little; a lab check shows what it&apos;s really worth.</p>
    </div>
  );
}

export function CaseGame({ scenario: c, state, onState, onAccuse }: { scenario: CaseScenario; state: CaseState; onState: (s: CaseState) => void; onAccuse: (a: Accusation) => void }) {
  const [tab, setTab] = useState<Tab>("desk");
  const [open, setOpen] = useState<string | null>(null);
  const [pair, setPair] = useState<string[]>([]);
  const [theory, setTheory] = useState(c.theories[0].id);
  const [exhibits, setExhibits] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [lastLog, setLastLog] = useState(0);
  const evMap = useMemo(() => Object.fromEntries(c.evidence.map((e) => [e.id, e])), [c]);

  const run = (a: CaseAction) => {
    try {
      const next = act(c, state, a);
      setError(null);
      setLastLog(state.log.length);
      onState(next);
      return next;
    } catch (e) {
      setError(e instanceof Error ? e.message : "That didn't work");
      return null;
    }
  };

  const leads = c.leads.filter((l) => leadOpen(c, state, l.id));
  const fresh = state.log.slice(lastLog);
  const meter = truthMeter(c, state, theory);
  const opened = open ? evMap[open] : null;

  return (
    <div className="pb-8">
      {/* Budget and tabs */}
      <div className="sticky top-[3.6rem] z-20 -mx-4 border-b border-line bg-[rgb(15_14_12/0.94)] px-4 pt-3 pb-2">
        <div className="flex items-center justify-between">
          <span className="text-[0.72rem] font-extrabold tracking-[0.18em] text-dim">ACTIONS LEFT</span>
          <span className="flex gap-1" aria-label={`${state.actionsLeft} of ${c.budget} actions left`}>
            {Array.from({ length: c.budget }, (_, i) => (
              <span key={i} className={`h-3 w-3 rounded-full border ${i < state.actionsLeft ? "border-cyan bg-cyan" : "border-line"}`} />
            ))}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-1 rounded-[6px] bg-soot p-1" role="tablist">
          {(
            [
              ["desk", "The desk"],
              ["table", `Light table · ${state.found.length}`],
              ["call", "Make the call"],
            ] as [Tab, string][]
          ).map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`min-h-10 rounded-[4px] text-[0.82rem] font-bold ${tab === id ? "bg-paper text-ink" : "text-paper-2"}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-[6px] border border-tally/60 px-3 py-2 text-sm text-tally">
          {error}
        </p>
      )}

      {/* What just happened */}
      {fresh.length > 0 && (
        <div className="mt-4 space-y-2">
          {fresh.map((l, i) => (
            <section key={i} className={`rise rounded-[6px] border p-3 ${l.kind === "miss" ? "border-line" : l.kind === "verify" ? "border-brass/60" : "border-cyan/50"}`}>
              <div className="text-[0.66rem] font-extrabold tracking-[0.18em] text-dim">{{ lead: "LEAD FOLLOWED", ask: "ON THE RECORD", verify: "LAB CHECK", link: "CONNECTION", miss: "DEAD END" }[l.kind]}</div>
              <h3 className="mt-0.5 font-bold">{l.title}</h3>
              <p className="mt-1 text-[0.92rem] leading-relaxed text-paper-2">
                <Redacted>{l.text}</Redacted>
              </p>
              {l.found.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {l.found.map((id) => (
                    <button key={id} onClick={() => setOpen(id)} className="rounded-[3px] bg-cyan/15 px-2 py-0.5 text-[0.75rem] font-semibold text-cyan">
                      New: {evMap[id].title}
                    </button>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      )}

      {tab === "desk" && (
        <div className="rise">
          <section className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-[6px] border border-line p-3">
              <div className="text-[0.66rem] font-extrabold tracking-[0.18em] text-dim">OFFICIAL STORY</div>
              <p className="mt-1 text-[0.92rem] leading-relaxed">{c.official}</p>
            </div>
            <div className="rounded-[6px] border border-dashed border-tally/60 p-3">
              <div className="text-[0.66rem] font-extrabold tracking-[0.18em] text-tally">WHAT THE INTERNET SAYS</div>
              <p className="mt-1 text-[0.92rem] leading-relaxed">{c.hidden}</p>
            </div>
          </section>

          <h3 className="mt-6 text-[0.72rem] font-extrabold tracking-[0.18em] text-dim">LEADS · 1 ACTION EACH</h3>
          <div className="mt-2 grid gap-2">
            {leads.length === 0 && <p className="text-sm text-dim">No open leads. Find more evidence, ask around, or make the call.</p>}
            {leads.map((l) => (
              <button key={l.id} disabled={state.actionsLeft <= 0} onClick={() => run({ type: "lead", id: l.id })} className="deal rounded-[6px] border border-line bg-soot p-3 text-left hover:border-cyan disabled:opacity-40">
                <span className="block font-bold">{l.label}</span>
                <span className="block text-[0.86rem] text-paper-2">{l.detail}</span>
              </button>
            ))}
          </div>

          <h3 className="mt-6 text-[0.72rem] font-extrabold tracking-[0.18em] text-dim">PEOPLE · 1 ACTION PER QUESTION</h3>
          <div className="mt-2 grid gap-3">
            {c.people.map((p) => {
              const qs = p.questions.filter((q) => questionOpen(c, state, p.id, q.id));
              return (
                <div key={p.id} className="rounded-[6px] border border-line p-3">
                  <div className="flex items-center gap-3">
                    <div className="halftone w-12 shrink-0 overflow-hidden rounded-[3px] bg-black">
                      <Portrait look={p.look} size={48} label={p.name} />
                    </div>
                    <div>
                      <div className="font-bold">{p.name}</div>
                      <div className="text-[0.78rem] text-dim">{p.role}</div>
                    </div>
                  </div>
                  <p className="mt-2 text-[0.85rem] text-paper-2">{p.bio}</p>
                  <div className="mt-2 grid gap-1.5">
                    {qs.length === 0 && <p className="text-[0.8rem] text-dim">Nothing more to ask right now.</p>}
                    {qs.map((q) => (
                      <button key={q.id} disabled={state.actionsLeft <= 0} onClick={() => run({ type: "ask", person: p.id, q: q.id })} className="rounded-[4px] border border-line px-3 py-2 text-left text-[0.88rem] hover:border-cyan disabled:opacity-40">
                        “{q.ask}”
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "table" && (
        <Board
          c={c}
          state={state}
          pair={pair}
          onTap={(id) => setPair((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 2 ? [p[1], id] : [...p, id]))}
          onOpen={setOpen}
          onConnect={() => {
            if (pair.length === 2 && run({ type: "link", a: pair[0], b: pair[1] })) setPair([]);
          }}
        />
      )}

      {tab === "call" && (
        <div className="rise mt-5">
          <h3 className="display text-[1.6rem] leading-tight font-bold italic">What really happened?</h3>
          <p className="mt-1 text-[0.9rem] text-paper-2">Pick a theory, then cite one to three exhibits. Weak evidence won&apos;t hold. Planted evidence will sink you.</p>
          <div className="mt-4 grid gap-2" role="radiogroup" aria-label="Theory">
            {c.theories.map((t) => (
              <button key={t.id} role="radio" aria-checked={theory === t.id} onClick={() => setTheory(t.id)} className={`rounded-[6px] border p-3 text-left ${theory === t.id ? "paper border-transparent" : "border-line"}`}>
                <span className="block font-bold">{t.label}</span>
                <span className={`block text-[0.85rem] ${theory === t.id ? "text-ink/75" : "text-paper-2"}`}>{t.summary}</span>
              </button>
            ))}
          </div>
          <div className="mt-4 rounded-[6px] border border-line p-3">
            <TruthMeter value={meter} />
          </div>
          <h4 className="mt-5 text-[0.72rem] font-extrabold tracking-[0.18em] text-dim">EXHIBITS · {exhibits.length}/3</h4>
          <div className="mt-2 grid gap-1.5">
            {state.found.map((id) => {
              const e = evMap[id];
              const on = exhibits.includes(id);
              return (
                <button
                  key={id}
                  aria-pressed={on}
                  onClick={() => setExhibits((x) => (on ? x.filter((y) => y !== id) : x.length >= 3 ? x : [...x, id]))}
                  className={`flex items-center justify-between gap-2 rounded-[4px] border px-3 py-2 text-left text-[0.9rem] ${on ? "border-cyan bg-cyan/10" : "border-line"}`}
                >
                  <span>{e.title}</span>
                  {state.verified.includes(id) ? <CredStamp e={e} /> : <span className="text-[0.68rem] text-dim">unchecked</span>}
                </button>
              );
            })}
          </div>
          <div className="sticky bottom-[calc(4.8rem+var(--safe-b))] mt-5 md:bottom-4">
            <Button className="w-full" disabled={exhibits.length === 0} onClick={() => onAccuse({ theory, exhibits })}>
              {exhibits.length ? "Go to print" : "Cite at least one exhibit"}
            </Button>
          </div>
        </div>
      )}

      {/* Evidence file */}
      {opened && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 sm:items-center" role="dialog" aria-modal aria-label={opened.title} onClick={() => setOpen(null)}>
          <div className="rise max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-[6px] bg-paper text-ink" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3 border-b border-ink/20 p-4">
              <div>
                <div className="text-[0.62rem] font-extrabold tracking-[0.18em] text-ink/60">
                  {KIND_LABEL[opened.kind]} · {opened.source}
                </div>
                <h3 className="display mt-1 text-[1.4rem] leading-tight font-bold">{opened.title}</h3>
              </div>
              <button onClick={() => setOpen(null)} className="min-h-11 min-w-11 rounded-[4px] border border-ink/30 text-sm font-bold" aria-label="Close">
                ✕
              </button>
            </div>
            <div className="p-4">
              <p className="text-[0.92rem]">{opened.summary}</p>
              <div className="mt-3 rounded-[3px] border border-ink/20 bg-[#e6dcc6] p-3 font-[family-name:var(--font-courier)] text-[0.86rem] leading-relaxed">
                <div className="mb-2 text-[0.62rem] font-bold tracking-widest text-tally">FICTIONAL · PART OF A GAME · NOT A REAL DOCUMENT</div>
                {opened.lines.map((l, i) => (
                  <p key={i}>{l}</p>
                ))}
              </div>
              {state.verified.includes(opened.id) ? (
                <div className="mt-3 flex items-start gap-3">
                  <CredStamp e={opened} />
                  <p className="text-[0.85rem]">{opened.verdict}</p>
                </div>
              ) : (
                <Button
                  tone="brass"
                  className="mt-4 w-full"
                  disabled={state.actionsLeft <= 0}
                  onClick={() => {
                    run({ type: "verify", id: opened.id });
                  }}
                >
                  Send to the lab · 1 action
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="mt-8">
        <Satire text={c.disclaimer ?? ""} />
      </div>
    </div>
  );
}

/** The light table: evidence laid out, linked by grease-pencil lines. */
function Board({ c, state, pair, onTap, onOpen, onConnect }: { c: CaseScenario; state: CaseState; pair: string[]; onTap: (id: string) => void; onOpen: (id: string) => void; onConnect: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<Record<string, { x: number; y: number }>>({});
  const [size, setSize] = useState({ w: 0, h: 0 });
  const evMap = Object.fromEntries(c.evidence.map((e) => [e.id, e]));

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const out: Record<string, { x: number; y: number }> = {};
      el.querySelectorAll<HTMLElement>("[data-ev]").forEach((n) => {
        const b = n.getBoundingClientRect();
        out[n.dataset.ev!] = { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2 };
      });
      setPos(out);
      setSize({ w: r.width, h: r.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [state.found.length]);

  const lines = [
    ...state.links.map((k) => ({ k, ok: true })),
    ...state.misses.map((k) => ({ k, ok: false })),
  ];

  return (
    <div className="rise mt-5">
      <p className="text-[0.88rem] text-paper-2">Tap two pieces of evidence and connect them. Connections are free; the wrong ones just don&apos;t hold. Tap a card&apos;s title to read the file.</p>
      <div ref={box} className="lighttable relative mt-3 grid grid-cols-2 gap-3 rounded-[6px] p-3 sm:grid-cols-3">
        <svg className="pointer-events-none absolute inset-0 z-10" width={size.w} height={size.h} aria-hidden>
          {lines.map(({ k, ok }) => {
            const [a, b] = k.split("|");
            if (!pos[a] || !pos[b]) return null;
            return <line key={k} className={ok ? "grease" : undefined} x1={pos[a].x} y1={pos[a].y} x2={pos[b].x} y2={pos[b].y} stroke={ok ? "#ff3a2e" : "rgba(23,20,15,0.25)"} strokeWidth={ok ? 4 : 2} strokeDasharray={ok ? undefined : "6 6"} strokeLinecap="round" />;
          })}
        </svg>
        {state.found.map((id, i) => {
          const e = evMap[id];
          const on = pair.includes(id);
          const checked = state.verified.includes(id);
          return (
            <div key={id} data-ev={id} style={{ transform: `rotate(${((i * 37) % 7) - 3}deg)` }}>
            <div className={`deal relative rounded-[3px] bg-paper p-2.5 text-ink shadow-[0_6px_14px_-8px_rgb(0_0_0/0.6)] ${on ? "outline-3 outline-cyan" : ""}`} style={{ animationDelay: `${i * 50}ms` }}>
              <button onClick={() => onOpen(id)} className="block w-full text-left">
                <span className="block text-[0.58rem] font-extrabold tracking-[0.16em] text-ink/55">{KIND_LABEL[e.kind]}</span>
                <span className="mt-0.5 block text-[0.86rem] leading-tight font-bold underline decoration-ink/30 underline-offset-2">{e.title}</span>
              </button>
              <div className="mt-2 flex items-center justify-between gap-1">
                {checked ? <CredStamp e={e} /> : <span className="text-[0.62rem] text-ink/50">unchecked</span>}
                <button onClick={() => onTap(id)} aria-pressed={on} className={`relative z-20 min-h-9 rounded-full border px-2.5 text-[0.7rem] font-bold ${on ? "border-cyan bg-cyan text-ink" : "border-ink/30"}`}>
                  {on ? "Picked" : "Pick"}
                </button>
              </div>
            </div>
            </div>
          );
        })}
      </div>
      <div className="sticky bottom-[calc(4.8rem+var(--safe-b))] mt-4 md:bottom-4">
        <Button tone="paper" className="w-full" disabled={pair.length !== 2} onClick={onConnect}>
          {pair.length === 2 ? "Connect these two" : `Pick ${2 - pair.length} more`}
        </Button>
      </div>
      <p className="mt-3 text-[0.78rem] text-dim">
        {state.links.length} connection{state.links.length === 1 ? "" : "s"} made · {state.misses.length} dead end{state.misses.length === 1 ? "" : "s"}
      </p>
    </div>
  );
}
