"use client";

import Link from "next/link";
import { useWorkspace, useHydrated, setWorkspace, todayIso } from "@/lib/store";
import { todayTasks } from "@/lib/today";
import { sampleWorkspace } from "@/lib/sample";
import { nicheNumbers, money } from "@/lib/economics";
import { STAGES } from "@/lib/types";
import { PageHead, Stamp, STAGE_LABEL } from "@/components/ui";

const KIND_LABEL = { post: "Film & post", supplier: "Supplier", sample: "Sample", results: "Results", decide: "Decision", setup: "Set-up" } as const;

export default function Today() {
  const w = useWorkspace();
  const hydrated = useHydrated();
  const day = todayIso();
  if (!hydrated) return null;

  if (w.baselines.length === 0) return <Welcome />;

  const { tasks, verdicts } = todayTasks(w, day);
  const since = new Date(Date.parse(day) - 13 * 86_400_000).toISOString().slice(0, 10);
  const recentOrders = w.orders.filter((o) => o.day >= since);
  const revenue = recentOrders.reduce((a, o) => a + o.revenue, 0);
  const profit = w.niches.reduce((a, n) => {
    const x = nicheNumbers(n, { ...w, orders: recentOrders }, w.settings, day);
    return a + (x.estProfit ?? 0);
  }, 0);
  const postedWeek = w.concepts.filter((c) => c.status === "posted" && (c.postedOn ?? c.day) >= new Date(Date.parse(day) - 6 * 86_400_000).toISOString().slice(0, 10)).length;

  return (
    <>
      <PageHead title="Today on the bench">
        {new Date(day + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}. Work the list top to bottom; posting comes first.
      </PageHead>

      <div className="sheet">
        <div className="figures">
          <div className="figure"><b>{money(revenue)}</b><span>sales, last 14 days</span></div>
          <div className="figure"><b>{money(Math.round(profit * 100) / 100)}</b><span>estimated profit, last 14 days</span></div>
          <div className="figure"><b>{recentOrders.length}</b><span>orders, last 14 days</span></div>
          <div className="figure"><b>{postedWeek}</b><span>videos posted this week</span></div>
        </div>
      </div>

      <h2 className="chalk-label">To do <small>{tasks.length} item{tasks.length === 1 ? "" : "s"}</small></h2>
      <div className="sheet">
        {tasks.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>Nothing due. Add a niche version, chase a supplier, or check how a live version is doing.</p>
        ) : (
          <div className="rows">
            {tasks.map((t) => (
              <Link key={t.id} href={t.href} style={{ display: "flex", gap: 12, textDecoration: "none", alignItems: "baseline" }}>
                <span className="small muted" style={{ width: 92, flex: "none" }}>{KIND_LABEL[t.kind]}</span>
                <span>
                  <b>{t.title}</b>
                  <br />
                  <span className="small muted">{t.detail}</span>
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {verdicts.length > 0 && (
        <>
          <h2 className="chalk-label">QC on live versions</h2>
          <div className="sheet">
            <div className="rows">
              {verdicts.map(({ niche, verdict }) => (
                <div key={niche.id} style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                  <Stamp kind={verdict.kind}>{verdict.label}</Stamp>
                  <div style={{ flex: "1 1 260px" }}>
                    <Link href={`/numbers?niche=${niche.id}`}><b>{niche.name}</b></Link>
                    <div className="small muted">{verdict.why}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      <h2 className="chalk-label">The rail <small>every niche version, by stage</small></h2>
      <div className="rail">
        <div className="rail-bar" />
        <div className="rail-cols">
          {STAGES.map((s) => (
            <div className="rail-col" key={s}>
              <h4>{STAGE_LABEL[s]}</h4>
              {w.niches
                .filter((n) => n.stage === s)
                .map((n) => (
                  <Link key={n.id} className="rail-tag" href={`/products/${n.baselineId}?niche=${n.id}`} style={{ borderLeftColor: "var(--kraft)" }}>
                    {n.name}
                    <small>{w.baselines.find((b) => b.id === n.baselineId)?.name}</small>
                  </Link>
                ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function Welcome() {
  return (
    <>
      <PageHead title="One proven product. Many niche versions.">
        Sample Room runs the whole loop: find a product that already sells, cut it into versions for niches nobody serves, source them at a minimum you can afford, post every day, and keep only what makes money.
      </PageHead>
      <div className="sheet">
        <h2>How a product moves through the room</h2>
        <ol style={{ margin: "10px 0 16px 18px", padding: 0, lineHeight: 1.7 }}>
          <li><b>Products</b>: log a baseline product with proof that it sells.</li>
          <li><b>Niche versions</b>: list who it could be customised for, check how crowded each is, and tag what changes.</li>
          <li><b>Sourcing</b>: get quotes, push the MOQ down, order a sample. Test with no-minimum changes first.</li>
          <li><b>Brand & accounts</b>: one name and one set of accounts per niche version.</li>
          <li><b>Studio</b>: 5–10 video concepts a day per account; log what you post and what it earns.</li>
          <li><b>Numbers</b>: orders, conversion and margin decide: keep testing, fix, scale or stop.</li>
        </ol>
        <div className="btns">
          <Link className="btn" href="/products?new=1">Add your first product</Link>
          <button className="btn line" onClick={() => setWorkspace(sampleWorkspace(todayIso()))}>
            Explore with example data
          </button>
        </div>
        <p className="small muted" style={{ marginTop: 14 }}>
          Everything is saved in this browser only. No account, no monthly fee. Use Settings → Download backup to move it to another device.
        </p>
      </div>
    </>
  );
}
