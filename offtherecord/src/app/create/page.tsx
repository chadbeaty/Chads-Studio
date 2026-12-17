"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DecisionGame } from "@/components/game/DecisionGame";
import { Shell } from "@/components/Shell";
import { Button, Satire } from "@/components/ui";
import { newSeed } from "@/engine/rng";
import { finish, isOver, start, type SimState } from "@/engine/sim";
import type { Ending } from "@/engine/types";
import { api, useMe } from "@/lib/account";
import { track } from "@/lib/analytics";
import { blankDraft, checkDraft, TEMPLATES, type Draft } from "@/lib/builder";
import { useLibrary } from "@/lib/library";
import { cloudEnabled } from "@/lib/supabase/client";

const KEY = "otr:draft";
const TONES: Ending["tone"][] = ["triumph", "pyrrhic", "stalemate", "disaster", "absurd"];
const TONE_LABEL: Record<Ending["tone"], string> = { triumph: "Victory", pyrrhic: "Win at a cost", stalemate: "Stalemate", disaster: "Disaster", absurd: "Absolute chaos" };

type Choice = Draft["rounds"][number]["choices"][number];

function Effects({ keys, value, onChange }: { keys: { key: string; label: string }[]; value: Record<string, number>; onChange: (v: Record<string, number>) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {keys.map((k) => {
        const v = value[k.key] ?? 0;
        const set = (n: number) => onChange({ ...value, [k.key]: Math.max(-20, Math.min(20, n)) });
        return (
          <div key={k.key} className="flex items-center justify-between gap-1 rounded-[4px] border border-line px-2 py-1">
            <span className="truncate text-[0.74rem] text-paper-2">{k.label}</span>
            <span className="flex items-center">
              <button type="button" onClick={() => set(v - 5)} className="h-8 w-7 font-bold text-dim" aria-label={`Lower ${k.label}`}>
                −
              </button>
              <span className={`w-8 text-center text-sm font-bold tabular-nums ${v > 0 ? "text-phosphor" : v < 0 ? "text-tally" : "text-dim"}`}>{v > 0 ? `+${v}` : v}</span>
              <button type="button" onClick={() => set(v + 5)} className="h-8 w-7 font-bold text-dim" aria-label={`Raise ${k.label}`}>
                +
              </button>
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function Create() {
  const lib = useLibrary();
  const { me } = useMe();
  const real = useMemo(() => Object.values(lib.characters), [lib.characters]);
  const [d, setD] = useState<Draft>(() => blankDraft(["trump", "xi"]));
  const [loaded, setLoaded] = useState(false);
  const [preview, setPreview] = useState<SimState | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- load the saved draft once on mount
      if (raw) setD(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(d));
  }, [d, loaded]);

  const tpl = TEMPLATES[d.template];
  const keys = tpl.stats.map((s) => ({ key: s.key, label: s.label }));
  const check = useMemo(() => checkDraft(d, lib.characters, "u-preview"), [d, lib.characters]);
  const ctx = check.scenario ? { scenario: check.scenario, characters: lib.characters } : null;

  const up = (f: (x: Draft) => void) =>
    setD((cur) => {
      const n = structuredClone(cur);
      f(n);
      return n;
    });
  const setChoice = (ri: number, ci: number, f: (c: Choice) => void) => up((x) => f(x.rounds[ri].choices[ci]));

  const submit = async () => {
    setBusy(true);
    const r = await api<{ id: string }>("/api/submissions", { method: "POST", body: JSON.stringify({ draft: d }) });
    setBusy(false);
    if (r.ok) {
      track("create_submit", { template: d.template });
      setSent("Sent to the newsroom. A moderator reviews every scenario before it goes public. You'll see it under Community › Player-made once it's approved.");
    } else setSent(r.error);
  };

  if (preview && ctx) {
    const over = isOver(ctx, preview);
    const r = over ? finish(ctx, preview) : null;
    return (
      <Shell>
        <div className={`m-${ctx.scenario.mode} pt-4`}>
          <div className="flex items-center justify-between">
            <span className="kicker">TEST PLAY · NOT SAVED</span>
            <button onClick={() => setPreview(null)} className="min-h-11 text-sm text-dim underline underline-offset-4">
              Back to editing
            </button>
          </div>
          {r ? (
            <div className="rise mt-6 pb-10">
              <h2 className="display text-[2rem] leading-tight font-extrabold">{r.ending.splash}</h2>
              <p className="mt-1 font-bold text-tally">{r.ending.title}</p>
              <p className="mt-3 text-paper-2">{r.ending.body}</p>
              <p className="mt-3 text-sm text-dim">Score {r.score}</p>
              <div className="mt-6 grid grid-cols-2 gap-2">
                <Button onClick={() => setPreview(start(ctx, preview.character, newSeed()))}>Play again</Button>
                <Button tone="ghost" onClick={() => setPreview(null)}>
                  Keep editing
                </Button>
              </div>
            </div>
          ) : (
            <DecisionGame ctx={ctx} state={preview} daily={false} onState={setPreview} tag="TEST PLAY" onLeave={() => setPreview(null)} onRestart={() => setPreview(start(ctx, preview.character, newSeed()))} />
          )}
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="pt-6 pb-10">
        <div className="kicker">THE COPY DESK</div>
        <h1 className="display mt-1 text-[2.4rem] leading-none font-extrabold italic">Write a scenario</h1>
        <p className="mt-2 text-paper-2">Three to five decisions, two or three options each, a few endings. Test it, then send it to the newsroom. A moderator approves every one before anyone else sees it.</p>
        <div className="mt-4 rounded-[6px] border border-dashed border-line p-3 text-[0.85rem] text-paper-2">
          <b className="text-paper">House rules.</b> Keep it satire and obviously fictional. No real allegations, fake &ldquo;leaked&rdquo; documents, threats, slurs, sexual content, links or contact details. Public figures can look silly; they can&apos;t be accused of real crimes.
        </div>

        {/* 1. Basics */}
        <section className="mt-8 space-y-4">
          <h2 className="display text-xl font-bold">1 · The story</h2>
          <label className="block">
            <span className="label">Title</span>
            <input className="field" value={d.title} maxLength={60} onChange={(e) => up((x) => void (x.title = e.target.value))} placeholder="The Great Summit Mix-up" />
          </label>
          <label className="block">
            <span className="label">One-line pitch</span>
            <input className="field" value={d.tagline} maxLength={100} onChange={(e) => up((x) => void (x.tagline = e.target.value))} placeholder="Two leaders, one microphone, zero translators." />
          </label>
          <fieldset>
            <legend className="label">World type</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {Object.entries(TEMPLATES).map(([id, t]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={d.template === id}
                  onClick={() =>
                    up((x) => {
                      x.template = id as Draft["template"];
                      const ks = TEMPLATES[id].stats.map((s) => s.key);
                      for (const r of x.rounds) for (const c of r.choices) c.effects = Object.fromEntries(Object.entries(c.effects).filter(([k]) => ks.includes(k)));
                      for (const e of x.endings) if (e.stat && !ks.includes(e.stat)) e.stat = ks.find((k) => k !== "chaos") ?? ks[0];
                    })
                  }
                  className={`rounded-[6px] border p-3 text-left ${d.template === id ? "paper border-transparent" : "border-line"}`}
                >
                  <span className="block font-bold">{t.name}</span>
                  <span className={`block text-[0.8rem] ${d.template === id ? "text-ink/70" : "text-dim"}`}>{t.text}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-[0.76rem] text-dim">Tracks: {tpl.stats.map((s) => s.label).join(", ")}.</p>
          </fieldset>
          <fieldset>
            <legend className="label">Who can play it · first two face off</legend>
            <div className="flex flex-wrap gap-1.5">
              {real.map((c) => {
                const on = d.cast.includes(c.id);
                return (
                  <button key={c.id} type="button" aria-pressed={on} onClick={() => up((x) => void (x.cast = on ? x.cast.filter((y) => y !== c.id) : [...x.cast, c.id]))} className={`min-h-10 rounded-full border px-3 text-[0.82rem] font-semibold ${on ? "border-paper bg-paper text-ink" : "border-line text-paper-2"}`}>
                    {c.short}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <label className="block">
            <span className="label">Opening scene</span>
            <textarea className="field" value={d.hook} maxLength={700} onChange={(e) => up((x) => void (x.hook = e.target.value))} placeholder="Set the scene in two or three short paragraphs. Blank line between paragraphs." />
          </label>
          <label className="block">
            <span className="label">The player&apos;s goal</span>
            <input className="field" value={d.objective} maxLength={160} onChange={(e) => up((x) => void (x.objective = e.target.value))} placeholder="Get out of the summit with a deal and your dignity." />
          </label>
        </section>

        {/* 2. Decisions */}
        <section className="mt-10 space-y-6">
          <h2 className="display text-xl font-bold">2 · The decisions</h2>
          {d.rounds.map((r, ri) => (
            <div key={ri} className="rounded-[6px] border border-line p-3">
              <div className="flex items-center justify-between">
                <span className="kicker">DECISION {ri + 1}</span>
                {d.rounds.length > 3 && (
                  <button type="button" onClick={() => up((x) => void x.rounds.splice(ri, 1))} className="min-h-10 text-[0.8rem] text-dim underline">
                    Remove
                  </button>
                )}
              </div>
              <input className="field mt-2" value={r.headline} maxLength={90} onChange={(e) => up((x) => void (x.rounds[ri].headline = e.target.value))} placeholder="Headline: what just happened" />
              <textarea className="field mt-2" value={r.body} maxLength={500} onChange={(e) => up((x) => void (x.rounds[ri].body = e.target.value))} placeholder="The situation, in a few sentences. Use {me} and {them} for the two characters." />
              <div className="mt-3 space-y-3">
                {r.choices.map((c, ci) => (
                  <div key={ci} className="rounded-[4px] bg-soot p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[0.7rem] font-bold tracking-widest text-dim">OPTION {String.fromCharCode(65 + ci)}</span>
                      {r.choices.length > 2 && (
                        <button type="button" onClick={() => up((x) => void x.rounds[ri].choices.splice(ci, 1))} className="min-h-9 text-[0.78rem] text-dim underline">
                          Remove
                        </button>
                      )}
                    </div>
                    <input className="field mt-1.5" value={c.label} maxLength={48} onChange={(e) => setChoice(ri, ci, (y) => void (y.label = e.target.value))} placeholder="The move, in a few words" />
                    <input className="field mt-2" value={c.detail} maxLength={140} onChange={(e) => setChoice(ri, ci, (y) => void (y.detail = e.target.value))} placeholder="One sentence on what it means" />
                    <textarea className="field mt-2" value={c.result} maxLength={400} onChange={(e) => setChoice(ri, ci, (y) => void (y.result = e.target.value))} placeholder="What happens right after" />
                    <div className="mt-2">
                      <span className="label">Right away</span>
                      <Effects keys={keys} value={c.effects} onChange={(v) => setChoice(ri, ci, (y) => void (y.effects = v))} />
                    </div>
                    {c.later ? (
                      <div className="mt-3 rounded-[4px] border border-dashed border-brass/60 p-2">
                        <div className="flex items-center justify-between">
                          <span className="label !mb-0 !text-brass">Comes back later</span>
                          <button type="button" onClick={() => setChoice(ri, ci, (y) => void delete y.later)} className="min-h-9 text-[0.78rem] text-dim underline">
                            Remove
                          </button>
                        </div>
                        <input className="field mt-1.5" value={c.later.headline} maxLength={90} onChange={(e) => setChoice(ri, ci, (y) => void (y.later!.headline = e.target.value))} placeholder="Headline of the delayed consequence" />
                        <textarea className="field mt-2" value={c.later.text} maxLength={300} onChange={(e) => setChoice(ri, ci, (y) => void (y.later!.text = e.target.value))} placeholder="What it turns into, one decision later" />
                        <div className="mt-2">
                          <Effects keys={keys} value={c.later.effects} onChange={(v) => setChoice(ri, ci, (y) => void (y.later!.effects = v))} />
                        </div>
                      </div>
                    ) : (
                      <button type="button" onClick={() => setChoice(ri, ci, (y) => void (y.later = { headline: "", text: "", effects: {} }))} className="mt-2 min-h-10 text-[0.82rem] text-brass underline underline-offset-4">
                        + Add a delayed consequence
                      </button>
                    )}
                  </div>
                ))}
                {r.choices.length < 3 && (
                  <button type="button" onClick={() => up((x) => void x.rounds[ri].choices.push({ label: "", detail: "", result: "", effects: {} }))} className="min-h-10 text-[0.85rem] text-paper-2 underline underline-offset-4">
                    + Add a third option
                  </button>
                )}
              </div>
            </div>
          ))}
          {d.rounds.length < 5 && (
            <Button tone="ghost" onClick={() => up((x) => void x.rounds.push({ headline: "", body: "", choices: [0, 1].map(() => ({ label: "", detail: "", result: "", effects: {} })) }))}>
              Add a decision
            </Button>
          )}
        </section>

        {/* 3. Endings */}
        <section className="mt-10 space-y-4">
          <h2 className="display text-xl font-bold">3 · The endings</h2>
          <p className="text-[0.86rem] text-paper-2">Checked from the top. The first one whose condition is met wins; the last one is what happens otherwise.</p>
          {d.endings.map((e, ei) => {
            const last = ei === d.endings.length - 1;
            return (
              <div key={ei} className="rounded-[6px] border border-line p-3">
                <div className="flex items-center justify-between">
                  <span className="kicker">{last ? "OTHERWISE" : `ENDING ${ei + 1}`}</span>
                  {d.endings.length > 3 && (
                    <button type="button" onClick={() => up((x) => void x.endings.splice(ei, 1))} className="min-h-10 text-[0.8rem] text-dim underline">
                      Remove
                    </button>
                  )}
                </div>
                {!last && (
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-paper-2">When</span>
                    <select className="field !w-auto" value={e.stat ?? keys[0].key} onChange={(ev) => up((x) => void (x.endings[ei].stat = ev.target.value))}>
                      {keys.map((k) => (
                        <option key={k.key} value={k.key}>
                          {k.label}
                        </option>
                      ))}
                    </select>
                    <span className="text-paper-2">is at least</span>
                    <input type="number" min={0} max={100} className="field !w-20" value={e.min ?? 60} onChange={(ev) => up((x) => void (x.endings[ei].min = Math.max(0, Math.min(100, Number(ev.target.value) || 0))))} />
                  </div>
                )}
                <input className="field mt-2" value={e.title} maxLength={60} onChange={(ev) => up((x) => void (x.endings[ei].title = ev.target.value))} placeholder="Ending name" />
                <input className="field mt-2" value={e.splash} maxLength={90} onChange={(ev) => up((x) => void (x.endings[ei].splash = ev.target.value))} placeholder="Front-page headline, e.g. I WON THE SUMMIT… AND LOST MY SHOES." />
                <textarea className="field mt-2" value={e.body} maxLength={600} onChange={(ev) => up((x) => void (x.endings[ei].body = ev.target.value))} placeholder="How the story ends" />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {TONES.map((t) => (
                    <button key={t} type="button" aria-pressed={e.tone === t} onClick={() => up((x) => void (x.endings[ei].tone = t))} className={`min-h-9 rounded-full border px-3 text-[0.78rem] ${e.tone === t ? "border-tally bg-tally text-ink" : "border-line text-paper-2"}`}>
                      {TONE_LABEL[t]}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
          {d.endings.length < 4 && (
            <Button tone="ghost" onClick={() => up((x) => void x.endings.splice(x.endings.length - 1, 0, { title: "", splash: "", body: "", tone: "pyrrhic", stat: keys[0].key, min: 55 }))}>
              Add an ending
            </Button>
          )}
        </section>

        {/* 4. Check */}
        <section className="mt-10 rounded-[6px] border border-line p-4">
          <h2 className="display text-xl font-bold">4 · Check, test, send</h2>
          {check.ok ? (
            <p className="mt-2 text-[0.92rem] text-phosphor">Everything checks out. Test it before you send it.</p>
          ) : (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.86rem] text-amber">
              {check.problems.slice(0, 8).map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          )}
          <div className="mt-4 grid gap-2">
            <Button tone="paper" disabled={!ctx} onClick={() => ctx && setPreview(start(ctx, d.cast[0], newSeed()))}>
              Test play it
            </Button>
            {!cloudEnabled ? (
              <p className="text-[0.85rem] text-dim">Sending scenarios to the newsroom switches on once accounts are live. Your draft is saved on this phone.</p>
            ) : !me ? (
              <p className="text-[0.85rem] text-paper-2">
                <Link href="/signin" className="underline">
                  Sign in
                </Link>{" "}
                to send it for review.
              </p>
            ) : (
              <Button disabled={!check.ok || busy} onClick={submit}>
                {busy ? "Sending…" : "Send to the newsroom"}
              </Button>
            )}
            {sent && <p className="text-[0.88rem] text-paper-2">{sent}</p>}
            <button type="button" onClick={() => confirm("Start a blank scenario? This clears the current draft.") && setD(blankDraft(["trump", "xi"]))} className="min-h-10 text-[0.82rem] text-dim underline underline-offset-4">
              Start over
            </button>
          </div>
        </section>
        <div className="mt-6">
          <Satire text="Player scenarios are published with a satire label and the author's leaderboard name." />
        </div>
      </div>
    </Shell>
  );
}
