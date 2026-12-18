"use client";
// Hidden: the hip and shoulder turn prototype (src/engine/turn.ts) run on this hitter's saved swings, and checked
// against a belt-phone recording (/lab/belt). Nothing here reaches the app, the score or the report.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePlayers } from "@/components/PlayerProvider";
import { Button, ButtonLink, Segmented, fmtDate, fmtTime } from "@/components/ui";
import { estimateTurn, type TurnEstimate, type TurnMethod } from "@/engine/turn";
import { agreement, isBeltFile, matchSwings, type BeltFile } from "@/lab/belt";
import { shareJson, stampName } from "@/lab/share";
import { db } from "@/lib/store/db";
import type { SwingRecord } from "@/lib/store/types";

const BELT_KEY = "gapper-belt-imported";
const METHODS: { value: TurnMethod; label: string }[] = [
  { value: "blend", label: "Blend" },
  { value: "shape", label: "Shape" },
  { value: "depth", label: "Depth" },
];
const VIEW = { side: "Side", behind: "Behind", front: "Front" } as const;

type Row = { rec: SwingRecord; est: TurnEstimate; peakWall: number };

/** Wall-clock time of a session-clock moment in a saved swing: the swing was saved right after its last frame. */
function wallOf(rec: SwingRecord, t: number) {
  const last = rec.pose[rec.pose.length - 1]?.t ?? t;
  return rec.at - (last - t);
}

function fmt(n: number | null | undefined, unit = "°") {
  return n === null || n === undefined || Number.isNaN(n) ? "–" : `${Math.round(n)}${unit}`;
}

export default function HipLab() {
  const { ready, player } = usePlayers();
  const [swings, setSwings] = useState<SwingRecord[] | null>(null);
  const [method, setMethod] = useState<TurnMethod>("blend");
  const [belt, setBelt] = useState<BeltFile | null>(null);
  const [byOrder, setByOrder] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [fileProblem, setFileProblem] = useState<string | null>(null);

  useEffect(() => {
    if (!player) return;
    db.swingsForPlayer(player.id)
      .then((xs) => setSwings(xs.slice(0, 120)))
      .catch(() => setSwings([]));
  }, [player]);

  // Read after mount (the page is prerendered without storage).
  useEffect(() => {
    void Promise.resolve().then(() => {
      try {
        const f = JSON.parse(localStorage.getItem(BELT_KEY) ?? "null");
        if (isBeltFile(f)) setBelt(f);
      } catch {
        /* nothing imported yet */
      }
    });
  }, []);

  const rows: Row[] = useMemo(
    () =>
      (swings ?? []).map((rec) => {
        const ph = rec.analysis.phases;
        const est = estimateTurn(rec.pose, {
          geom: rec.frameSize,
          hand: rec.hand,
          view: rec.view,
          phases: { launch: ph.launch, contact: ph.contact, footPlant: ph.footPlant, finish: ph.finish },
        });
        const peak = est.ok ? est.pelvis.summary.blend.peakT : ph.contact;
        return { rec, est, peakWall: wallOf(rec, peak) };
      }),
    [swings],
  );

  const match = useMemo(() => {
    if (!belt) return null;
    const usable = rows.filter((r) => r.est.ok);
    if (byOrder) {
      // The newest camera swings, oldest first, paired one-to-one with the belt swings.
      const cams = [...usable].sort((a, b) => a.peakWall - b.peakWall).slice(-belt.swings.length);
      const off = belt.swings.length - cams.length;
      return { shiftMs: null as number | null, pairs: cams.map((r, i) => ({ camId: r.rec.id, belt: i + off, gapMs: 0 })) };
    }
    return matchSwings(usable.map((r) => ({ id: r.rec.id, peakT: r.peakWall })), belt.swings);
  }, [belt, rows, byOrder]);

  const paired = useMemo(() => {
    if (!belt || !match) return [];
    const byId = new Map(rows.map((r) => [r.rec.id, r]));
    return match.pairs
      .map((p) => ({ row: byId.get(p.camId)!, belt: belt.swings[p.belt], gapMs: p.gapMs }))
      .filter((p) => p.row && p.belt && p.row.est.ok)
      .sort((a, b) => a.row.peakWall - b.row.peakWall);
  }, [belt, match, rows]);

  const stats = useMemo(() => {
    const get = (m: TurnMethod, k: "total" | "coil" | "maxOpen") =>
      agreement(
        paired.map((p) => (p.row.est.ok ? p.row.est.pelvis.summary[m][k] : NaN)),
        paired.map((p) => p.belt[k]),
      );
    return METHODS.map((m) => ({ method: m.value, label: m.label, total: get(m.value, "total"), coil: get(m.value, "coil"), maxOpen: get(m.value, "maxOpen") }));
  }, [paired]);

  async function importFile(file: File | undefined) {
    setFileProblem(null);
    if (!file) return;
    try {
      const f = JSON.parse(await file.text());
      if (!isBeltFile(f)) throw new Error("not a belt file");
      setBelt(f);
      localStorage.setItem(BELT_KEY, JSON.stringify(f));
    } catch {
      setFileProblem("That isn't a belt test file. Pick the file the belt phone shared (gapper-belt-….json).");
    }
  }

  function exportResults() {
    const data = {
      kind: "gapper-hip-lab",
      version: 1,
      exportedAt: Date.now(),
      matching: byOrder ? "order" : "clock",
      shiftMs: match?.shiftMs ?? null,
      beltSampleHz: belt?.sampleHz ?? null,
      stats,
      pairs: paired.map((p) => {
        const e = p.row.est;
        if (!e.ok) return null;
        const peak = e.pelvis.summary.blend.peakT;
        return {
          swingId: p.row.rec.id,
          at: p.row.rec.at,
          view: p.row.rec.view,
          hand: p.row.rec.hand,
          source: p.row.rec.source ?? "live",
          fps: Math.round(e.fps),
          gapMs: p.gapMs,
          camera: { pelvis: e.pelvis.summary, shoulders: e.shoulders.summary, separation: e.separation, disagreement: e.pelvis.disagreement },
          belt: { coil: p.belt.coil, maxOpen: p.belt.maxOpen, total: p.belt.total, peakRate: p.belt.peakRate },
          curves: {
            dt: e.t.map((t) => Math.round(t - peak)),
            depth: e.pelvis.series.depth.map((x) => Math.round(x)),
            shape: e.pelvis.series.shape.map((x) => Math.round(x)),
            shoulders: e.shoulders.series.blend.map((x) => Math.round(x)),
            belt: p.belt.series,
          },
        };
      }),
    };
    void shareJson(data, stampName("gapper-hip-lab", Date.now()), "Gapper hip turn lab results");
  }

  if (!ready) return null;
  if (!player)
    return (
      <div className="mx-auto max-w-xl py-10">
        <p className="text-chalk-2">Set up a hitter on this phone first.</p>
        <ButtonLink href="/start" className="mt-4">Set up your hitter</ButtonLink>
      </div>
    );

  const sel = rows.find((r) => r.rec.id === picked) ?? null;
  const selBelt = sel ? paired.find((p) => p.row.rec.id === sel.rec.id)?.belt ?? null : null;

  return (
    <div className="animate-rise pb-12">
      <p className="btn-label text-[12px] text-amber">Lab test · not part of the app</p>
      <h1 className="display mt-2 text-[2.15rem] leading-[1.02] md:text-[2.6rem]">Hip turn lab</h1>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-chalk-2">
        A prototype that reads hip and shoulder turn in degrees from {player.name}&apos;s saved swings. Players never see these
        numbers. To check them, record a set with the{" "}
        <Link href="/lab/belt" className="text-optic underline">belt sensor test</Link> on a second phone, then load its file here.
      </p>

      <div className="surface mt-6 rounded-2xl p-5">
        <p className="title text-chalk">Belt file</p>
        {belt ? (
          <p className="mt-1 text-[14px] text-chalk-2">
            {belt.swings.length} belt {belt.swings.length === 1 ? "swing" : "swings"} from {fmtDate(belt.startedAt)} {fmtTime(belt.startedAt)} ({belt.sampleHz} readings a second).
          </p>
        ) : (
          <p className="mt-1 text-[14px] text-chalk-2">None loaded yet.</p>
        )}
        <label className="press mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-line-2 px-4 text-[14px] text-chalk">
          Load a belt file
          <input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => importFile(e.target.files?.[0])} />
        </label>
        {fileProblem && <p className="mt-3 text-[14px] text-stitch">{fileProblem}</p>}
        {belt && match && (
          <div className="mt-4 space-y-2 text-[14px] text-chalk-2">
            <p>
              Matched {paired.length} of {belt.swings.length} belt {belt.swings.length === 1 ? "swing" : "swings"}
              {byOrder ? " by order (newest camera swings)." : `, phone clocks ${fmt((match.shiftMs ?? 0) / 1000, " s")} apart.`}
            </p>
            <button type="button" className="text-optic underline" onClick={() => setByOrder(!byOrder)}>
              {byOrder ? "Match by clock time instead" : "Match by order instead (for uploaded videos)"}
            </button>
          </div>
        )}
      </div>

      {paired.length > 0 && (
        <div className="surface mt-5 overflow-x-auto rounded-2xl p-5">
          <p className="title text-chalk">How close is the camera to the belt?</p>
          <p className="mt-1 text-[13px] text-chalk-3">Hip turn only. Average miss in degrees (lower is better), bias (+ = camera reads more), and how well they move together (r, 1 is perfect).</p>
          <table className="mt-3 w-full min-w-[30rem] text-left text-[14px]">
            <thead className="text-chalk-3">
              <tr>
                <th className="py-1 pr-3 font-normal">Method</th>
                <th className="py-1 pr-3 font-normal">Whole turn</th>
                <th className="py-1 pr-3 font-normal">Coil</th>
                <th className="py-1 pr-3 font-normal">Most open</th>
              </tr>
            </thead>
            <tbody className="text-chalk">
              {stats.map((s) => (
                <tr key={s.method} className="border-t border-line">
                  <td className="py-2 pr-3">{s.label}</td>
                  <td className="py-2 pr-3">±{fmt(s.total.mae)} · bias {fmt(s.total.bias)} · r {Number.isNaN(s.total.r) ? "–" : s.total.r.toFixed(2)}</td>
                  <td className="py-2 pr-3">±{fmt(s.coil.mae)}</td>
                  <td className="py-2 pr-3">±{fmt(s.maxOpen.mae)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Button className="mt-4" onClick={exportResults}>
            Share the results
          </Button>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="title text-chalk">Saved swings</p>
        <Segmented label="Method" value={method} options={METHODS} onChange={setMethod} />
      </div>
      {swings === null ? (
        <p className="mt-3 text-chalk-2">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="mt-3 text-chalk-2">No saved swings yet.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-[14px]">
            <thead className="text-chalk-3">
              <tr>
                <th className="py-1 pr-3 font-normal">Swing</th>
                <th className="py-1 pr-3 font-normal">View</th>
                <th className="py-1 pr-3 font-normal">Hips: whole turn</th>
                <th className="py-1 pr-3 font-normal">At contact</th>
                <th className="py-1 pr-3 font-normal">Shoulders</th>
                <th className="py-1 pr-3 font-normal">Methods apart</th>
                <th className="py-1 pr-3 font-normal">Belt</th>
              </tr>
            </thead>
            <tbody className="text-chalk">
              {rows.map((r) => {
                const b = paired.find((p) => p.row.rec.id === r.rec.id)?.belt;
                return (
                  <tr
                    key={r.rec.id}
                    className={`cursor-pointer border-t border-line hover:bg-night-3 ${picked === r.rec.id ? "bg-night-3" : ""}`}
                    onClick={() => setPicked(picked === r.rec.id ? null : r.rec.id)}
                  >
                    <td className="py-2 pr-3">
                      {fmtDate(r.rec.at)} {fmtTime(r.rec.at)} · #{r.rec.n}
                    </td>
                    <td className="py-2 pr-3">{VIEW[r.rec.view]}</td>
                    {r.est.ok ? (
                      <>
                        <td className="py-2 pr-3">{fmt(r.est.pelvis.summary[method].total)}</td>
                        <td className="py-2 pr-3">{fmt(r.est.pelvis.summary[method].atContact)}</td>
                        <td className="py-2 pr-3">{fmt(r.est.shoulders.summary[method].total)}</td>
                        <td className="py-2 pr-3">{fmt(r.est.pelvis.disagreement)}</td>
                      </>
                    ) : (
                      <td className="py-2 text-chalk-3" colSpan={4}>
                        {r.est.reason}
                      </td>
                    )}
                    <td className="py-2 pr-3">{b ? fmt(b.total) : "–"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {sel && sel.est.ok && <TurnChart est={sel.est} belt={selBelt} />}
    </div>
  );
}

/** The selected swing's hip curves (and the belt's, when matched), lined up on the fastest hip turn. */
function TurnChart({ est, belt }: { est: Extract<TurnEstimate, { ok: true }>; belt: BeltFile["swings"][number] | null }) {
  const W = 640;
  const H = 260;
  const X0 = -1500;
  const X1 = 1000;
  const peak = est.pelvis.summary.blend.peakT;
  const all = [...est.pelvis.series.depth, ...est.pelvis.series.shape, ...(belt ? belt.series.map((p) => p.a) : [])];
  const lo = Math.min(-40, ...all.filter(Number.isFinite));
  const hi = Math.max(160, ...all.filter(Number.isFinite));
  const x = (dt: number) => ((dt - X0) / (X1 - X0)) * W;
  const y = (a: number) => H - ((a - lo) / (hi - lo)) * H;
  const line = (pts: { dt: number; a: number }[]) =>
    pts
      .filter((p) => p.dt >= X0 && p.dt <= X1 && Number.isFinite(p.a))
      .map((p, i) => `${i ? "L" : "M"}${x(p.dt).toFixed(1)},${y(p.a).toFixed(1)}`)
      .join(" ");
  const cam = (xs: number[]) => line(est.t.map((t, i) => ({ dt: t - peak, a: xs[i] })));
  return (
    <div className="frame mt-5 rounded-2xl p-5">
      <p className="title text-chalk">Hip turn through the swing</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 h-auto w-full" role="img" aria-label="Hip turn curves">
        <line x1={0} x2={W} y1={y(0)} y2={y(0)} stroke="var(--color-line-2)" />
        <line x1={x(0)} x2={x(0)} y1={0} y2={H} stroke="var(--color-line-2)" strokeDasharray="3 4" />
        {belt && <path d={line(belt.series)} fill="none" stroke="var(--color-chalk)" strokeWidth={2.5} />}
        <path d={cam(est.pelvis.series.shape)} fill="none" stroke="var(--color-optic)" strokeWidth={2} />
        <path d={cam(est.pelvis.series.depth)} fill="none" stroke="var(--color-clay)" strokeWidth={2} strokeDasharray="5 4" />
        <path d={cam(est.shoulders.series.blend)} fill="none" stroke="var(--color-chalk-3)" strokeWidth={1.5} strokeDasharray="2 3" />
      </svg>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-chalk-2">
        {belt && <li><span className="text-chalk">━</span> Belt (truth)</li>}
        <li><span className="text-optic">━</span> Camera: shape</li>
        <li><span className="text-clay">╍</span> Camera: depth</li>
        <li><span className="text-chalk-3">┄</span> Shoulders (blend)</li>
        <li>0° = stance · dashed line = fastest hip turn · {Math.round(est.fps)} fps</li>
      </ul>
    </div>
  );
}
