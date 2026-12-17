"use client";
import { useEffect, useState, type ReactNode } from "react";
import { track } from "@/lib/analytics";
import { getSave } from "@/lib/store";
import { cloudEnabled } from "@/lib/supabase/client";
import type { Achievement } from "@/lib/progress";
import { FrontPage, renderCard, type Card } from "../FrontPage";
import { Report } from "../Report";
import { Button, Paras, Redacted } from "../ui";

export interface ResultsProps {
  card: Card;
  body: string;
  breakdown: { label: string; points: number }[];
  notes: { label: string; text: ReactNode; tone?: "good" | "bad" | "odd" }[];
  teaser: string | null;
  unlocked: Achievement[];
  xp: { gained: number; level: string; next: string | null; progress: number };
  runId: string;
  day?: string;
  verified: "pending" | "yes" | "no" | "offline";
  onReplay: () => void;
  altLabel?: string;
  onAlt?: () => void;
  /** Game-specific recap (the final map, the decision chain, the ending collection). */
  extra?: ReactNode;
}

const VERDICTS = [
  { id: "genius", label: "Genius" },
  { id: "lucky", label: "Got lucky" },
  { id: "reckless", label: "Reckless" },
  { id: "villain", label: "Villain arc" },
] as const;

function dateLabel(day?: string) {
  const d = day ? new Date(`${day}T12:00:00Z`) : new Date();
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

export function Results(p: ResultsProps) {
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const label = dateLabel(p.day);
  const shareUrl = typeof window === "undefined" ? "" : `${location.origin}/r/${p.card.scenario}/${p.card.ending}?s=${p.card.score}${p.card.character ? `&c=${p.card.character.id}` : ""}${p.day ? `&d=${p.day}` : ""}`;

  const share = async () => {
    track("share", { scenario: p.card.scenario });
    const text = `${p.card.splash} — ${p.card.score} points on WorldSwerve.`;
    try {
      const blob = await renderCard(p.card, label, shareUrl.replace(/^https?:\/\//, "").split("?")[0]);
      const file = blob ? new File([blob], "worldswerve.png", { type: "image/png" }) : null;
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text, url: shareUrl });
        return;
      }
      if (navigator.share) {
        await navigator.share({ text, url: shareUrl });
        return;
      }
      if (blob) {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "worldswerve.png";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        setShareMsg("Front page saved as an image.");
      }
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") setShareMsg("Sharing didn't work here. Try a screenshot.");
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareMsg("Link copied.");
      track("share", { scenario: p.card.scenario, via: "link" });
    } catch {
      setShareMsg(shareUrl);
    }
  };

  return (
    <div className="pb-10 pt-5">
      <FrontPage card={p.card} dateLabel={label} />

      <section className="rise mt-6" style={{ animationDelay: "500ms" }}>
        <div className="text-[0.7rem] font-extrabold tracking-[0.18em] text-dim">THE STORY</div>
        <div className="mt-2 space-y-3 text-[1.02rem] leading-relaxed text-paper-2">
          <Paras text={p.body} />
        </div>
      </section>

      {p.extra}

      {p.notes.length > 0 && (
        <section className="mt-6 grid gap-2.5">
          {p.notes.map((n, i) => (
            <div key={i} className={`rise rounded-[6px] border-l-[3px] bg-soot px-4 py-3 ${n.tone === "good" ? "border-phosphor" : n.tone === "bad" ? "border-tally" : "border-amber"}`} style={{ animationDelay: `${700 + i * 120}ms` }}>
              <div className="text-[0.66rem] font-extrabold tracking-[0.18em] text-dim">{n.label.toUpperCase()}</div>
              <div className="mt-0.5 text-[0.95rem]">{n.text}</div>
            </div>
          ))}
        </section>
      )}

      <section className="mt-6 rounded-[6px] border border-line">
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <span className="text-[0.7rem] font-extrabold tracking-[0.18em] text-dim">THE SCORE</span>
          <span className="text-[0.72rem] text-dim">{p.verified === "yes" ? "Checked by the server" : p.verified === "pending" ? "Checking…" : p.verified === "no" ? "Not counted online" : "Saved on this phone"}</span>
        </div>
        <dl className="px-4 py-2">
          {p.breakdown.map((b) => (
            <div key={b.label} className="flex justify-between py-1 text-[0.92rem]">
              <dt className="text-paper-2">{b.label}</dt>
              <dd className={`tabular-nums font-semibold ${b.points < 0 ? "text-tally" : ""}`}>{b.points > 0 ? `+${b.points}` : b.points}</dd>
            </div>
          ))}
          <div className="mt-1 flex justify-between border-t border-line pt-2 text-lg font-bold">
            <dt>Total</dt>
            <dd className="tabular-nums">{p.card.score}</dd>
          </div>
        </dl>
      </section>

      <section className="mt-4 rounded-[6px] border border-line px-4 py-3">
        <div className="flex items-baseline justify-between">
          <span className="text-[0.7rem] font-extrabold tracking-[0.18em] text-dim">+{p.xp.gained} XP · {p.xp.level.toUpperCase()}</span>
          {p.xp.next && <span className="text-[0.72rem] text-dim">next: {p.xp.next}</span>}
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-brass transition-[width] duration-700" style={{ width: `${Math.round(p.xp.progress * 100)}%` }} />
        </div>
        {p.unlocked.length > 0 && (
          <div className="mt-3 grid gap-1.5">
            {p.unlocked.map((a) => (
              <div key={a.id} className="rise flex items-center gap-3 rounded-[4px] border border-brass/60 px-3 py-2">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-brass text-[0.62rem] font-extrabold text-brass">NEW</span>
                <span>
                  <span className="block font-bold">{a.name}</span>
                  <span className="block text-[0.8rem] text-dim">{a.text}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <Community scenario={p.card.scenario} endingTitle={p.card.endingTitle} runId={p.runId} day={p.day} />

      {p.teaser && (
        <section className="mt-6 rounded-[6px] border border-dashed border-line px-4 py-3">
          <div className="text-[0.66rem] font-extrabold tracking-[0.18em] text-dim">ANOTHER ENDING IS OUT THERE</div>
          <p className="mt-1 text-[0.95rem] italic">
            <Redacted delay={1200}>{p.teaser}</Redacted>
          </p>
        </section>
      )}

      <div className="mt-6 grid gap-2.5">
        <Button onClick={share}>Share the front page</Button>
        <div className="grid grid-cols-2 gap-2.5">
          <Button tone="ghost" onClick={p.onReplay}>
            Play again
          </Button>
          {p.onAlt ? (
            <Button tone="ghost" onClick={p.onAlt}>
              {p.altLabel}
            </Button>
          ) : (
            <Button tone="ghost" onClick={copy}>
              Copy link
            </Button>
          )}
        </div>
        {p.onAlt && (
          <button onClick={copy} className="min-h-11 text-sm text-dim underline underline-offset-4">
            Copy link instead
          </button>
        )}
        {shareMsg && <p className="text-center text-sm text-paper-2 break-all">{shareMsg}</p>}
        <Button tone="ghost" href="/play">
          Pick another scenario
        </Button>
        {p.card.scenario.startsWith("u-") && <Report type="scenario" id={p.card.scenario} />}
      </div>
    </div>
  );
}

interface Stats {
  total: number;
  sameEnding: number; // share 0–100 of players who got the same ending
  verdicts: Record<string, number>;
  mine?: string;
}

/** Community comparison and the People's Verdict. Shows nothing invented: offline means an honest note. */
function Community({ scenario, endingTitle, runId, day }: { scenario: string; endingTitle: string; runId: string; day?: string }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "offline">(cloudEnabled ? "loading" : "offline");

  useEffect(() => {
    if (!cloudEnabled) return;
    let alive = true;
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/community/run?scenario=${encodeURIComponent(scenario)}&run=${encodeURIComponent(runId)}&anon=${getSave().anonId}${day ? `&day=${day}` : ""}`);
        if (!r.ok) throw new Error();
        const j = (await r.json()) as Stats;
        if (alive) {
          setStats(j);
          setState("ready");
        }
      } catch {
        if (alive) setState("offline");
      }
    }, 1200); // give the run a moment to be recorded
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [scenario, runId, day]);

  const vote = async (v: string) => {
    if (!stats) return;
    setStats({ ...stats, mine: v, verdicts: { ...stats.verdicts, [v]: (stats.verdicts[v] ?? 0) + (stats.mine === v ? 0 : 1) } });
    track("vote", { scenario });
    await fetch("/api/votes", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ run: runId, verdict: v, anon: getSave().anonId }) }).catch(() => {});
  };

  if (state === "offline")
    return (
      <section className="mt-6 rounded-[6px] border border-line px-4 py-3">
        <div className="text-[0.66rem] font-extrabold tracking-[0.18em] text-dim">HOW EVERYONE ELSE PLAYED IT</div>
        <p className="mt-1 text-[0.88rem] text-paper-2">Community numbers and the People&apos;s Verdict aren&apos;t switched on yet, so there&apos;s nothing to compare against. We won&apos;t make numbers up.</p>
      </section>
    );
  if (state === "loading" || !stats)
    return (
      <section className="mt-6 rounded-[6px] border border-line px-4 py-3">
        <div className="text-[0.66rem] font-extrabold tracking-[0.18em] text-dim">COUNTING THE VOTES…</div>
        <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-line" />
      </section>
    );

  const total = Object.values(stats.verdicts).reduce((a, b) => a + b, 0);
  return (
    <section className="mt-6 rounded-[6px] border border-line px-4 py-3">
      <div className="text-[0.66rem] font-extrabold tracking-[0.18em] text-dim">HOW EVERYONE ELSE PLAYED IT</div>
      {stats.total < 5 ? (
        <p className="mt-1 text-[0.9rem] text-paper-2">You&apos;re one of the first {stats.total || 1} to finish this. Check back as more people play.</p>
      ) : (
        <p className="mt-1 text-[0.95rem]">
          <b className="text-lg tabular-nums">{stats.sameEnding}%</b> of {stats.total.toLocaleString()} players also ended on “{endingTitle}”.
        </p>
      )}
      <div className="mt-4 text-[0.66rem] font-extrabold tracking-[0.18em] text-dim">THE PEOPLE&apos;S VERDICT</div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {VERDICTS.map((v) => {
          const n = stats.verdicts[v.id] ?? 0;
          const pct = total ? Math.round((n / total) * 100) : 0;
          return (
            <button key={v.id} onClick={() => vote(v.id)} aria-pressed={stats.mine === v.id} className={`relative overflow-hidden rounded-[4px] border px-3 py-2 text-left text-[0.88rem] font-semibold ${stats.mine === v.id ? "border-paper" : "border-line"}`}>
              {stats.mine && <span className="absolute inset-y-0 left-0 bg-paper/10" style={{ width: `${pct}%` }} />}
              <span className="relative flex justify-between">
                <span>{v.label}</span>
                {stats.mine && <span className="tabular-nums text-dim">{pct}%</span>}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
