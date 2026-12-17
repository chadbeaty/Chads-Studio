"use client";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { CaseGame } from "@/components/game/CaseGame";
import { ColdOpen } from "@/components/game/ColdOpen";
import { CharacterPicker } from "@/components/game/CharacterPicker";
import { DecisionGame } from "@/components/game/DecisionGame";
import { EndingSlots, WorldRecap } from "@/components/game/Recap";
import { Results, type ResultsProps } from "@/components/game/Results";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui";
import { accuse, startCase, type Accusation, type CaseState } from "@/engine/case";
import { newSeed } from "@/engine/rng";
import { fill, finish, isOver, start, type Ctx, type SimState } from "@/engine/sim";
import { isCase, type CaseScenario, type DecisionScenario } from "@/engine/types";
import { track } from "@/lib/analytics";
import { useLibrary } from "@/lib/library";
import { ACHIEVEMENTS, endingsByScenario, levelFor, lockFor, xpFor } from "@/lib/progress";
import { getSave, save, useHydrated, useSave } from "@/lib/store";
import { accessToken, cloudEnabled } from "@/lib/supabase/client";
import type { RunRecord } from "@/lib/types";
import { decisionTags } from "@/lib/verify";

type Phase = "intro" | "cast" | "play" | "result";

async function submit(run: RunRecord): Promise<{ v: "yes" | "no" | "offline"; tags?: RunRecord["tags"] }> {
  if (!cloudEnabled) return { v: "offline" };
  try {
    const token = await accessToken();
    const r = await fetch("/api/runs", {
      method: "POST",
      headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ run, anon: getSave().anonId }),
    });
    if (!r.ok) return { v: r.status >= 500 ? "offline" : "no" };
    const j = (await r.json()) as { verified: boolean; tags?: RunRecord["tags"] };
    return { v: j.verified ? "yes" : "no", tags: j.tags };
  } catch {
    return { v: "offline" };
  }
}

function award(runs: RunRecord[], run: RunRecord) {
  const before = ACHIEVEMENTS.filter((a) => a.earned(runs)).map((a) => a.id);
  const after = [...runs, run];
  const unlocked = ACHIEVEMENTS.filter((a) => !before.includes(a.id) && a.earned(after));
  const xp0 = xpFor(runs);
  const xp1 = xpFor(after);
  const lvl = levelFor(xp1);
  return { unlocked, xp: { gained: xp1 - xp0, level: lvl.name, next: lvl.next, progress: lvl.progress } };
}

function PlayScenario() {
  const { id } = useParams<{ id: string }>();
  const q = useSearchParams();
  const router = useRouter();
  const lib = useLibrary();
  const saved = useSave();
  const hydrated = useHydrated();
  const scenario = lib.scenarios.find((s) => s.id === id);

  const wantsDaily = q.get("daily") === "1" && lib.daily.scenario === id;
  const playedDaily = saved.runs.some((r) => r.day === lib.daily.day);
  const daily = wantsDaily && !playedDaily ? lib.daily : null;

  const [phase, setPhase] = useState<Phase>("intro");
  const [sim, setSim] = useState<SimState | null>(null);
  const [cs, setCs] = useState<CaseState | null>(null);
  const [result, setResult] = useState<Omit<ResultsProps, "onReplay" | "onAlt" | "altLabel" | "verified"> | null>(null);
  const [verified, setVerified] = useState<ResultsProps["verified"]>("offline");
  const [predictions, setPredictions] = useState<Record<number, string>>({});
  const resumed = useRef(false);

  // Pick up a game left half-way.
  useEffect(() => {
    if (!hydrated || resumed.current || !scenario) return;
    resumed.current = true;
    const cur = getSave().current;
    if (!cur || cur.scenario !== scenario.id || (cur.daily ?? null) !== (daily?.day ?? null)) return;
    if (cur.sim && !isCase(scenario)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time resume from the device save after hydration
      setSim(cur.sim);
      setPhase("play");
    } else if (cur.case && isCase(scenario)) {
      setCs(cur.case);
      setPhase("play");
    }
  }, [hydrated, scenario, daily]);

  const ctx: Ctx | null = useMemo(() => (scenario && !isCase(scenario) ? { scenario, characters: lib.characters } : null), [scenario, lib.characters]);

  if (!scenario)
    return (
      <div className="py-16 text-center">
        <h1 className="display text-3xl font-bold italic">No such story.</h1>
        <p className="mt-2 text-paper-2">That scenario isn&apos;t in the library.</p>
        <Button href="/play" className="mt-6">
          See what&apos;s playing
        </Button>
      </div>
    );

  const lock = hydrated && !wantsDaily && !(saved.current?.scenario === scenario.id) ? lockFor(scenario.difficulty, xpFor(saved.runs)) : null;
  if (lock && phase === "intro")
    return (
      <div className="py-16 text-center">
        <div className="kicker">LOCKED</div>
        <h1 className="display mt-2 text-3xl font-bold italic">{scenario.title}</h1>
        <p className="mt-2 text-paper-2">{lock}. A couple of games does it.</p>
        <Button href="/play" className="mt-6">
          Pick an open scenario
        </Button>
      </div>
    );

  const persist = (patch: { sim?: SimState; case?: CaseState } | null) =>
    save((s) => {
      s.current = patch ? { scenario: scenario.id, daily: daily?.day, ...patch, at: new Date().toISOString() } : null;
    });

  const begin = (characterId?: string) => {
    save((s) => {
      s.intro = true;
    });
    const firstGame = getSave().runs.length === 0;
    track("game_start", { scenario: scenario.id, mode: scenario.mode, daily: Boolean(daily), first: firstGame });
    if (isCase(scenario)) {
      const s = startCase(scenario);
      setCs(s);
      persist({ case: s });
    } else {
      const s = start(ctx!, characterId!, daily?.seed ?? newSeed());
      setSim(s);
      persist({ sim: s });
    }
    setPredictions({});
    setPhase("play");
    window.scrollTo({ top: 0 });
  };

  const record = (run: RunRecord, view: Omit<ResultsProps, "onReplay" | "onAlt" | "altLabel" | "verified" | "unlocked" | "xp" | "runId" | "day">) => {
    const runs = getSave().runs;
    const { unlocked, xp } = award(runs, run);
    save((s) => {
      s.runs.push(run);
      s.current = null;
    });
    track("game_complete", { scenario: scenario.id, mode: scenario.mode, ending: run.ending, score: run.score, daily: Boolean(run.day), nth: runs.length + 1 });
    const opened = lib.scenarios.filter((x) => lockFor(x.difficulty, xpFor(runs)) && !lockFor(x.difficulty, xpFor([...runs, run])));
    const notes = opened.length ? [...view.notes, { label: "Unlocked", text: `New scenario${opened.length > 1 ? "s" : ""}: ${opened.map((x) => x.title).join(", ")}`, tone: "good" as const }] : view.notes;
    setResult({ ...view, notes, unlocked, xp, runId: run.id, day: run.day });
    setPhase("result");
    window.scrollTo({ top: 0 });
    if (cloudEnabled) {
      setVerified("pending");
      void submit(run).then(({ v, tags }) => {
        setVerified(v);
        if (v === "yes")
          save((s) => {
            const r = s.runs.find((x) => x.id === run.id);
            if (r) {
              r.verified = true;
              if (tags) r.tags = tags;
            }
          });
      });
    } else setVerified("offline");
  };

  const seen = endingsByScenario(saved.runs)[scenario.id]?.seen ?? [];

  const onSim = (s: SimState) => {
    setSim(s);
    if (!isOver(ctx!, s)) return persist({ sim: s });
    const r = finish(ctx!, s, seen);
    const me = lib.characters[s.character];
    const sc = scenario as DecisionScenario;
    const tags = decisionTags(sc, s, r);
    const run: RunRecord = {
      id: crypto.randomUUID(),
      scenario: sc.id,
      mode: sc.mode,
      character: s.character,
      seed: s.seed,
      picks: s.picks,
      ending: r.ending.id,
      tone: r.ending.tone,
      splash: r.ending.splash,
      score: r.score,
      day: daily?.day,
      at: new Date().toISOString(),
      tags,
      predictions: Object.keys(predictions).length ? Object.entries(predictions).map(([round, guess]) => ({ round: Number(round), guess })) : undefined,
    };
    const t = (x: string) => fill(x, ctx!, s);
    const notes: ResultsProps["notes"] = [];
    if (r.best) notes.push({ label: "Best decision", text: t(r.best.label), tone: "good" });
    if (r.worst) notes.push({ label: "Biggest mistake", text: t(r.worst.label), tone: "bad" });
    if (r.surprise) notes.push({ label: "Most surprising consequence", text: `${t(r.surprise.headline)}. ${t(r.surprise.text)}`, tone: "odd" });
    if (r.secret) notes.push({ label: r.secret.done ? "Secret objective: done" : "Secret objective: missed", text: t(r.secret.text), tone: r.secret.done ? "good" : "bad" });
    record(run, {
      card: { scenario: sc.id, ending: r.ending.id, title: sc.title, splash: t(r.ending.splash), endingTitle: t(r.ending.title), tone: r.ending.tone, score: r.score, character: me, mode: sc.mode, day: daily?.day },
      body: t(r.ending.bodyBy?.[s.character] ?? r.ending.body),
      breakdown: r.breakdown.map((b) => ({ ...b, label: t(b.label) })),
      notes,
      teaser: r.teaser ? t(r.teaser.teaser) : null,
      extra: (
        <>
          <WorldRecap ctx={ctx!} state={s} />
          <EndingSlots endings={sc.endings.map((e) => ({ ...e, title: t(e.title), teaser: t(e.teaser) }))} seen={seen} current={r.ending.id} />
        </>
      ),
    });
  };

  const onCase = (s: CaseState) => {
    setCs(s);
    persist({ case: s });
  };

  const onAccuse = (a: Accusation) => {
    const c = scenario as CaseScenario;
    const r = accuse(c, cs!, a, seen);
    const solved = r.ending.id === c.endings[0].id;
    const run: RunRecord = {
      id: crypto.randomUUID(),
      scenario: c.id,
      mode: "conspiracy",
      seed: 0,
      actions: cs!.actions,
      accusation: a,
      ending: r.ending.id,
      tone: r.ending.tone,
      splash: r.ending.splash,
      score: r.score,
      day: daily?.day,
      at: new Date().toISOString(),
      tags: solved ? ["solved"] : [],
    };
    const theory = (id: string) => c.theories.find((x) => x.id === id)?.label ?? id;
    const evTitle = (id: string) => c.evidence.find((x) => x.id === id)?.title ?? id;
    const notes: ResultsProps["notes"] = [
      { label: "Your call", text: theory(a.theory), tone: a.theory === r.correctTheory ? "good" : "bad" },
      ...(a.theory !== r.correctTheory && r.correctTheory ? [{ label: "What really happened", text: theory(r.correctTheory), tone: "odd" as const }] : []),
      { label: "Exhibits that held up", text: `${r.solid} of ${a.exhibits.length}`, tone: r.solid ? ("good" as const) : ("bad" as const) },
      ...(r.tainted.length ? [{ label: "Planted or misleading evidence you cited", text: r.tainted.map(evTitle).join(", "), tone: "bad" as const }] : []),
    ];
    record(run, {
      card: { scenario: c.id, ending: r.ending.id, title: c.title, splash: r.ending.splash, endingTitle: r.ending.title, tone: r.ending.tone, score: r.score, character: null, mode: "conspiracy", day: daily?.day },
      body: r.ending.body,
      breakdown: r.breakdown,
      notes,
      teaser: r.teaser?.teaser ?? null,
      extra: <EndingSlots endings={c.endings} seen={seen} current={r.ending.id} />,
    });
  };

  const restart = () => {
    track("replay", { scenario: scenario.id });
    persist(null);
    setResult(null);
    setSim(null);
    setCs(null);
    if (isCase(scenario)) begin();
    else if (sim) begin(sim.character);
    else setPhase("cast");
  };

  const fixedChar = daily?.character;
  const modeClass = `m-${scenario.mode}`;

  return (
    <div className={modeClass}>
      {phase === "intro" && (
        <ColdOpen
          scenario={scenario}
          daily={Boolean(daily)}
          seen={seen.length}
          firstTime={!saved.intro}
          practice={wantsDaily && playedDaily}
          fixed={fixedChar ? lib.characters[fixedChar] : undefined}
          onGo={() => (isCase(scenario) ? begin() : fixedChar ? begin(fixedChar) : setPhase("cast"))}
        />
      )}

      {phase === "cast" && ctx && <CharacterPicker scenario={ctx.scenario} characters={lib.characters} onPick={(c) => begin(c)} onBack={() => setPhase("intro")} />}

      {phase === "play" && sim && ctx && !isOver(ctx, sim) && (
        <DecisionGame
          key={`${sim.seed}-${sim.character}`}
          ctx={ctx}
          state={sim}
          daily={Boolean(daily)}
          onState={onSim}
          predictions={predictions}
          onPredict={(round, guess) => {
            setPredictions((p) => ({ ...p, [round]: guess }));
            track("predict", { scenario: scenario.id, round });
          }}
          onRestart={restart}
          onLeave={() => router.push("/play")}
        />
      )}

      {phase === "play" && cs && isCase(scenario) && <CaseGame scenario={scenario} state={cs} onState={onCase} onAccuse={onAccuse} onRestart={restart} onLeave={() => router.push("/play")} />}

      {phase === "result" && result && (
        <Results
          {...result}
          verified={verified}
          onReplay={restart}
          altLabel={isCase(scenario) ? undefined : "New character"}
          onAlt={
            isCase(scenario)
              ? undefined
              : () => {
                  track("replay", { scenario: scenario.id, swap: true });
                  setResult(null);
                  setSim(null);
                  router.replace(`/play/${scenario.id}`);
                  setPhase("cast");
                  window.scrollTo({ top: 0 });
                }
          }
        />
      )}
    </div>
  );
}

export default function Page() {
  return (
    <Shell>
      <Suspense>
        <PlayScenario />
      </Suspense>
    </Shell>
  );
}
