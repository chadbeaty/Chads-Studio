"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { update, useHydrated, useWorkspace, todayIso } from "@/lib/store";
import { conceptsForDay, postingNiches } from "@/lib/today";
import { BASE_FORMAT, BASE_HOOK, patternStats, type PatternStat } from "@/lib/content";
import { aiStatus, askAi } from "@/lib/ai-client";
import { num } from "@/lib/economics";
import type { Concept, Niche, Platform, VideoMetrics } from "@/lib/types";
import { Copy, Empty, PageHead } from "@/components/ui";

export default function Page() {
  return (
    <Suspense>
      <Studio />
    </Suspense>
  );
}

const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * 86_400_000).toISOString().slice(0, 10);
const PLATFORM_LABEL: Record<Platform, string> = { tiktok: "TikTok", instagram: "Reels", youtube: "Shorts" };

function saveConcept(c: Concept) {
  update((w) => ({ ...w, concepts: w.concepts.some((x) => x.id === c.id) ? w.concepts.map((x) => (x.id === c.id ? c : x)) : [...w.concepts, c] }));
}

function Studio() {
  const w = useWorkspace();
  const hydrated = useHydrated();
  const params = useSearchParams();
  const router = useRouter();
  const view = params.get("view") ?? "today";
  const day = params.get("day") ?? todayIso();
  const nicheId = params.get("niche");
  if (!hydrated) return null;

  const posting = postingNiches(w);
  const go = (p: Record<string, string | null>) => {
    const q = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(p)) {
      if (v === null) q.delete(k);
      else q.set(k, v);
    }
    router.replace(`/studio?${q.toString()}`);
  };
  const shown = nicheId ? posting.filter((n) => n.id === nicheId) : posting;

  return (
    <>
      <PageHead title="Studio">
        {w.settings.conceptsPerDay} concepts a day for every account that&apos;s posting. About 60% lean on formats that have earned orders, the rest test something new. Log results so tomorrow gets smarter.
      </PageHead>
      <div className="btns" style={{ marginBottom: 12 }}>
        {[["today", "Concepts"], ["posted", "Posted & results"], ["working", "What's working"]].map(([k, l]) => (
          <button key={k} className="pill" aria-pressed={view === k} onClick={() => go({ view: k === "today" ? null : k })}>{l}</button>
        ))}
        <span style={{ width: 12 }} />
        <button className="pill" aria-pressed={!nicheId} onClick={() => go({ niche: null })}>All accounts</button>
        {posting.map((n) => <button key={n.id} className="pill" aria-pressed={nicheId === n.id} onClick={() => go({ niche: n.id })}>{n.name}</button>)}
      </div>

      {posting.length === 0 ? (
        <Empty title="No accounts posting yet">
          <p style={{ margin: 0 }}>Concepts start once a niche version reaches “Listing & warm-up” or later. Set the stage on its <Link href="/products">product page</Link>.</p>
        </Empty>
      ) : view === "posted" ? (
        <Posted niches={shown} />
      ) : view === "working" ? (
        <Working niches={shown} />
      ) : (
        <>
          <div className="btns chalk-text" style={{ marginBottom: 10 }}>
            <button className="btn line small chalk" onClick={() => go({ day: addDays(day, -1) })}>← Day before</button>
            <b>{new Date(day + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}</b>
            {day !== todayIso() && <button className="btn line small chalk" onClick={() => go({ day: null })}>Today</button>}
            <button className="btn line small chalk" onClick={() => go({ day: addDays(day, 1) })}>Next day →</button>
          </div>
          {shown.map((n) => <NicheDay key={n.id} niche={n} day={day} />)}
        </>
      )}
    </>
  );
}

function NicheDay({ niche, day }: { niche: Niche; day: string }) {
  const w = useWorkspace();
  const list = conceptsForDay(w, niche, day);
  const brand = w.brands.find((b) => b.nicheId === niche.id);
  const baseline = w.baselines.find((b) => b.id === niche.baselineId);
  const [ai, setAi] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => { aiStatus().then((s) => setAi(s.enabled)); }, []);
  const left = list.filter((c) => c.status === "idea" || c.status === "filmed").length;

  return (
    <section style={{ marginBottom: 26 }}>
      <h2 className="chalk-label">{niche.name}{brand?.name ? ` · ${brand.name}` : ""} <small>{left} to go</small></h2>
      <div className="concepts">
        {list.map((c) => <ConceptCard key={c.id} c={c} />)}
      </div>
      {ai && (
        <div className="btns" style={{ marginTop: 10 }}>
          <button className="btn chalk small" disabled={busy} onClick={async () => {
            setBusy(true); setErr("");
            try {
              const winners = patternStats(w.concepts.filter((x) => x.nicheId === niche.id), "formatId").filter((s) => s.orders > 0).slice(0, 5).map((s) => BASE_FORMAT[s.key]?.name ?? s.key);
              const r = await askAi<{ concepts: Omit<Concept, "id">[] }>({ task: "concepts", product: baseline?.name ?? "", niche: niche.audience || niche.name, pain: niche.pain, customization: niche.customization, brandVoice: brand?.voice ?? "", winners, count: 4 });
              const stamp = Date.now().toString(36);
              update((x) => ({ ...x, concepts: [...x.concepts, ...r.concepts.map((k, i) => ({
                id: `${niche.id}-${day}-ai-${stamp}-${i}`, nicheId: niche.id, day, formatId: "ai", hookId: "ai", angle: k.angle, hook: k.hook, beats: k.beats,
                firstFrame: k.firstFrame, onScreenText: k.onScreenText, cta: k.cta, lengthSec: k.lengthSec, source: "ai" as const, status: "idea" as const, platform: null, postedUrl: "", postedOn: null, metrics: null,
              }))] }));
            } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
          }}>
            {busy ? "Writing…" : "Write 4 more with AI"}
          </button>
          {err && <span className="small" style={{ color: "var(--hl)" }}>{err}</span>}
        </div>
      )}
    </section>
  );
}

function ConceptCard({ c }: { c: Concept }) {
  const [posting, setPosting] = useState(false);
  const [platform, setPlatform] = useState<Platform>("tiktok");
  const [url, setUrl] = useState("");
  const format = BASE_FORMAT[c.formatId];
  const brief = `${c.hook}\n\nFirst frame: ${c.firstFrame}\nOn screen: ${c.onScreenText}\n${c.beats.map((b, i) => `${i + 1}. ${b}`).join("\n")}\nCTA: ${c.cta}\nLength: ~${c.lengthSec}s`;
  const done = c.status === "posted" || c.status === "skipped";
  return (
    <article className={`card-index ${done ? "done" : ""}`}>
      <div className="small muted">{format?.name ?? "AI concept"} · {c.angle} · ~{c.lengthSec}s</div>
      <p className="hook">“{c.hook}”</p>
      <div className="small"><b>First frame:</b> {c.firstFrame}</div>
      <ol className="small">{c.beats.map((b, i) => <li key={i}>{b}</li>)}</ol>
      <div className="small"><b>Ends on:</b> {c.cta}</div>
      <div className="btns" style={{ marginTop: 10 }}>
        {c.status === "posted" ? (
          <span className="stamp pass" style={{ fontSize: 13 }}>Posted{c.platform ? ` · ${PLATFORM_LABEL[c.platform]}` : ""}</span>
        ) : c.status === "skipped" ? (
          <button className="btn line small" onClick={() => saveConcept({ ...c, status: "idea" })}>Bring back</button>
        ) : posting ? (
          <>
            <select className="input" style={{ width: "auto" }} value={platform} onChange={(e) => setPlatform(e.target.value as Platform)} aria-label="Platform">
              <option value="tiktok">TikTok</option><option value="instagram">Reels</option><option value="youtube">Shorts</option>
            </select>
            <input className="input" style={{ flex: "1 1 160px", width: "auto" }} placeholder="Video link (optional)" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Video link" />
            <button className="btn small" onClick={() => saveConcept({ ...c, status: "posted", platform, postedUrl: url.trim(), postedOn: todayIso() })}>Save</button>
          </>
        ) : (
          <>
            <button className="btn small" onClick={() => setPosting(true)}>Posted it</button>
            {c.status !== "filmed" && <button className="btn line small" onClick={() => saveConcept({ ...c, status: "filmed" })}>Filmed</button>}
            {c.status === "filmed" && <span className="small muted">Filmed, not posted</span>}
            <button className="btn line small" onClick={() => saveConcept({ ...c, status: "skipped" })}>Skip</button>
            <Copy text={brief} label="Copy brief" />
          </>
        )}
      </div>
    </article>
  );
}

function Posted({ niches }: { niches: Niche[] }) {
  const w = useWorkspace();
  const ids = new Set(niches.map((n) => n.id));
  const posted = w.concepts.filter((c) => c.status === "posted" && ids.has(c.nicheId)).sort((a, b) => (b.postedOn ?? b.day).localeCompare(a.postedOn ?? a.day));
  if (posted.length === 0) return <Empty title="Nothing posted yet"><p style={{ margin: 0 }}>Mark concepts as posted, then come back after a day or two to add the numbers.</p></Empty>;
  return (
    <div className="sheet">
      <h2>Results</h2>
      <p className="lede">Copy numbers from each app&apos;s analytics. “Orders” are the ones you can tie to that video (timing, comments, a code). Purchases decide what gets made next, not likes.</p>
      <div className="scroll-x">
        <table className="tbl">
          <thead><tr><th>Posted</th><th>Video</th><th className="n">Views</th><th className="n">Likes</th><th className="n">Shares</th><th className="n">Profile visits</th><th className="n">Link clicks</th><th className="n">Orders</th></tr></thead>
          <tbody>{posted.map((c) => <ResultRow key={c.id} c={c} />)}</tbody>
        </table>
      </div>
    </div>
  );
}

const KEYS: (keyof VideoMetrics)[] = ["views", "likes", "shares", "profileVisits", "linkClicks", "orders"];

function ResultRow({ c }: { c: Concept }) {
  const w = useWorkspace();
  const m = c.metrics ?? { views: 0, likes: 0, shares: 0, profileVisits: 0, linkClicks: 0, orders: 0 };
  const niche = w.niches.find((n) => n.id === c.nicheId);
  return (
    <tr>
      <td className="small">{c.postedOn ?? c.day}<br /><span className="muted">{c.platform ? PLATFORM_LABEL[c.platform] : ""}</span></td>
      <td style={{ minWidth: 220 }}>
        {c.postedUrl ? <a className="link" href={c.postedUrl} target="_blank" rel="noreferrer">{c.hook}</a> : c.hook}
        <div className="small muted">{niche?.name} · {BASE_FORMAT[c.formatId]?.name ?? "AI concept"}</div>
      </td>
      {KEYS.map((k) => (
        <td key={k} className="n">
          <input
            className="input"
            style={{ width: 84, textAlign: "right", minHeight: 36, padding: "6px 8px" }}
            inputMode="numeric"
            aria-label={`${k} for ${c.hook}`}
            defaultValue={c.metrics ? String(m[k]) : ""}
            placeholder="—"
            onBlur={(e) => {
              const v = Math.max(0, Math.round(Number(e.target.value.replace(/,/g, "")) || 0));
              if (e.target.value.trim() === "" && !c.metrics) return;
              if (c.metrics && c.metrics[k] === v) return;
              saveConcept({ ...c, metrics: { ...m, [k]: v } });
            }}
          />
        </td>
      ))}
    </tr>
  );
}

function Working({ niches }: { niches: Niche[] }) {
  const w = useWorkspace();
  const ids = new Set(niches.map((n) => n.id));
  const pool = w.concepts.filter((c) => ids.has(c.nicheId));
  const formats = patternStats(pool, "formatId");
  const hooks = patternStats(pool, "hookId");
  if (formats.length === 0) return <Empty title="No results logged yet"><p style={{ margin: 0 }}>Add views, clicks and orders on the “Posted & results” tab.</p></Empty>;
  return (
    <>
      <div className="sheet">
        <h2>Formats, ranked by orders</h2>
        <p className="lede">Big views with no orders is entertainment, not marketing. The top of this list gets more slots in tomorrow&apos;s concepts.</p>
        <StatTable rows={formats} name={(k) => BASE_FORMAT[k]?.name ?? "AI concepts"} />
      </div>
      <div className="sheet">
        <h2>Hooks, ranked by orders</h2>
        <StatTable rows={hooks} name={(k) => BASE_HOOK[k] ? `${BASE_HOOK[k].style}: ${BASE_HOOK[k].text.replace(/\{(\w+)\}/g, "…")}` : "AI hooks"} />
      </div>
    </>
  );
}

function StatTable({ rows, name }: { rows: PatternStat[]; name: (k: string) => string }) {
  return (
    <div className="scroll-x">
      <table className="tbl">
        <thead><tr><th></th><th className="n">Posts</th><th className="n">Views</th><th className="n">Link clicks</th><th className="n">Orders</th><th className="n">Orders / 1k views</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}><td>{name(r.key)}</td><td className="n">{r.posts}</td><td className="n">{num(r.views)}</td><td className="n">{num(r.clicks)}</td><td className="n">{r.orders}</td><td className="n"><b>{r.ordersPer1k ?? "—"}</b></td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
