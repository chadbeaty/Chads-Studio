"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { update, useHydrated, useWorkspace, todayIso, uid } from "@/lib/store";
import { money, nicheNumbers, num, round2 } from "@/lib/economics";
import { verdictFor } from "@/lib/verdict";
import { importShopifyOrders } from "@/lib/csv";
import type { Order } from "@/lib/types";
import { Empty, Field, PageHead, Stamp, toNum } from "@/components/ui";

export default function Page() {
  return (
    <Suspense>
      <Numbers />
    </Suspense>
  );
}

function Numbers() {
  const w = useWorkspace();
  const hydrated = useHydrated();
  const params = useSearchParams();
  const router = useRouter();
  const sel = params.get("niche");
  if (!hydrated) return null;
  const day = todayIso();
  const niches = w.niches.filter((n) => n.stage !== "idea");
  const rows = niches.map((n) => {
    const x = nicheNumbers(n, w, w.settings, day);
    return { n, x, v: verdictFor(n, x, w.settings) };
  });
  const since30 = new Date(Date.parse(day) - 29 * 86_400_000).toISOString().slice(0, 10);
  const o30 = w.orders.filter((o) => o.day >= since30);
  const profit30 = w.niches.reduce((a, n) => a + (nicheNumbers(n, { ...w, orders: o30 }, w.settings, day).estProfit ?? 0), 0);
  const focus = rows.find((r) => r.n.id === sel);

  return (
    <>
      <PageHead title="Numbers">
        Sales, conversion and margin per niche version. The stamp is the call: keep testing, fix the videos, fix the page, renegotiate, scale, or stop.
      </PageHead>

      <div className="sheet">
        <div className="figures">
          <div className="figure"><b>{money(round2(o30.reduce((a, o) => a + o.revenue, 0)))}</b><span>sales, last 30 days</span></div>
          <div className="figure"><b>{money(round2(profit30))}</b><span>estimated product profit, 30 days</span></div>
          <div className="figure"><b>{money(round2(profit30 - w.settings.monthlyFixed))}</b><span>after {money(w.settings.monthlyFixed)} monthly tools</span></div>
          <div className="figure"><b>{o30.length}</b><span>orders, 30 days</span></div>
        </div>
        <p className="small muted" style={{ margin: "10px 0 0" }}>Profit uses each version&apos;s chosen supplier quote, card fees and refunds. Versions without a chosen quote aren&apos;t counted.</p>
      </div>

      {rows.length === 0 ? (
        <div style={{ marginTop: 14 }}><Empty title="No versions past the idea stage yet" /></div>
      ) : (
        <>
          <h2 className="chalk-label">By niche version</h2>
          <div className="sheet scroll-x">
            <table className="tbl">
              <thead><tr><th>Version</th><th>Call</th><th className="n">Videos</th><th className="n">Views</th><th className="n">Click rate</th><th className="n">Store visits</th><th className="n">Orders</th><th className="n">Conversion</th><th className="n">Sales</th><th className="n">Est. profit</th><th className="n">Per unit</th></tr></thead>
              <tbody>
                {rows.map(({ n, x, v }) => (
                  <tr key={n.id} style={{ background: n.id === sel ? "#fbf3d0" : undefined }}>
                    <td><button className="link" onClick={() => router.replace(`/numbers?niche=${n.id}`)}>{n.name}</button></td>
                    <td><Stamp kind={v.kind}>{v.label}</Stamp></td>
                    <td className="n">{x.videosPosted}</td>
                    <td className="n">{num(x.views)}</td>
                    <td className="n">{x.clickRatePct === null ? "—" : `${x.clickRatePct}%`}</td>
                    <td className="n">{num(x.sessions)}</td>
                    <td className="n">{x.orders}</td>
                    <td className="n">{x.conversionPct === null ? "—" : `${x.conversionPct}%`}</td>
                    <td className="n">{money(x.revenue)}</td>
                    <td className="n">{money(x.estProfit)}</td>
                    <td className="n">{x.unitProfit === null ? "—" : `${money(x.unitProfit)} (${x.marginPct}%)`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {focus && (
        <div className="sheet" style={{ marginTop: 14 }}>
          <Stamp kind={focus.v.kind}>{focus.v.label}</Stamp>
          <h2 style={{ marginTop: 8 }}>{focus.n.name}</h2>
          <p style={{ margin: "4px 0" }}><b>Why:</b> {focus.v.why}</p>
          <p style={{ margin: "4px 0 12px" }}><b>Next:</b> {focus.v.next}</p>
          <div className="btns">
            {focus.n.stage !== "scaling" && focus.v.kind === "scale" && (
              <button className="btn" onClick={() => update((x) => ({ ...x, niches: x.niches.map((n) => (n.id === focus.n.id ? { ...n, stage: "scaling", decisions: [...n.decisions, { at: day, text: `Scaling: ${focus.v.why}` }] } : n)) }))}>Move to scaling</button>
            )}
            {focus.n.stage !== "killed" && (
              <button className="btn danger" onClick={() => confirm(`Stop ${focus.n.name}?`) && update((x) => ({ ...x, niches: x.niches.map((n) => (n.id === focus.n.id ? { ...n, stage: "killed", decisions: [...n.decisions, { at: day, text: `Stopped: ${focus.v.why}` }] } : n)) }))}>Stop this version</button>
            )}
            <button className="btn line" onClick={() => router.push(`/products/${focus.n.baselineId}?niche=${focus.n.id}`)}>Open version</button>
          </div>
        </div>
      )}

      <h2 className="chalk-label">Log sales and traffic</h2>
      <div className="grid-2">
        <AddOrder />
        <div>
          <LogSessions />
          <ImportCsv />
        </div>
      </div>

      <RecentOrders />
    </>
  );
}

function AddOrder() {
  const w = useWorkspace();
  const live = w.niches.filter((n) => n.stage !== "idea");
  const [f, setF] = useState({ nicheId: "", day: todayIso(), units: "1", revenue: "", source: "tiktok" as Order["source"], ref: "" });
  const niche = live.find((n) => n.id === f.nicheId);
  return (
    <form className="sheet" onSubmit={(e) => {
      e.preventDefault();
      const units = Math.max(1, Math.round(toNum(f.units) ?? 1));
      const revenue = toNum(f.revenue) ?? (niche?.price ? niche.price * units : null);
      if (!f.nicheId || revenue === null) return;
      update((x) => ({ ...x, orders: [...x.orders, { id: uid(), nicheId: f.nicheId, day: f.day, units, revenue, refunded: 0, source: f.source, ref: f.ref.trim() }] }));
      setF({ ...f, revenue: "", ref: "", units: "1" });
    }}>
      <h2>Add an order</h2>
      <div className="grid-2" style={{ marginTop: 8 }}>
        <Field label="Version"><select value={f.nicheId} onChange={(e) => setF({ ...f, nicheId: e.target.value })} required><option value="">Choose…</option>{live.map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}</select></Field>
        <Field label="Date"><input type="date" value={f.day} onChange={(e) => setF({ ...f, day: e.target.value })} /></Field>
        <Field label="Units"><input inputMode="numeric" value={f.units} onChange={(e) => setF({ ...f, units: e.target.value })} /></Field>
        <Field label="Customer paid ($)" hint={niche?.price ? `Blank = ${money(niche.price)} × units` : undefined}><input inputMode="decimal" value={f.revenue} onChange={(e) => setF({ ...f, revenue: e.target.value })} /></Field>
        <Field label="Came from"><select value={f.source} onChange={(e) => setF({ ...f, source: e.target.value as Order["source"] })}><option value="tiktok">TikTok</option><option value="instagram">Instagram</option><option value="youtube">YouTube</option><option value="other">Other / unknown</option></select></Field>
        <Field label="Order number"><input value={f.ref} onChange={(e) => setF({ ...f, ref: e.target.value })} placeholder="#1012" /></Field>
      </div>
      <button className="btn" style={{ marginTop: 12 }} type="submit">Add order</button>
    </form>
  );
}

function LogSessions() {
  const w = useWorkspace();
  const live = w.niches.filter((n) => n.stage !== "idea");
  const [f, setF] = useState({ nicheId: "", day: todayIso(), sessions: "" });
  return (
    <form className="sheet" onSubmit={(e) => {
      e.preventDefault();
      const s = toNum(f.sessions);
      if (!f.nicheId || s === null) return;
      update((x) => ({ ...x, sessions: [...x.sessions.filter((y) => !(y.nicheId === f.nicheId && y.day === f.day)), { id: uid(), nicheId: f.nicheId, day: f.day, sessions: Math.round(s) }] }));
      setF({ ...f, sessions: "" });
    }}>
      <h2>Store visits</h2>
      <p className="lede small">From Shopify Analytics → sessions for that product page. One number per day per version.</p>
      <div className="grid-3">
        <Field label="Version"><select value={f.nicheId} onChange={(e) => setF({ ...f, nicheId: e.target.value })} required><option value="">Choose…</option>{live.map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}</select></Field>
        <Field label="Date"><input type="date" value={f.day} onChange={(e) => setF({ ...f, day: e.target.value })} /></Field>
        <Field label="Sessions"><input inputMode="numeric" value={f.sessions} onChange={(e) => setF({ ...f, sessions: e.target.value })} /></Field>
      </div>
      <button className="btn line" style={{ marginTop: 12 }} type="submit">Save visits</button>
    </form>
  );
}

function ImportCsv() {
  const w = useWorkspace();
  const [msg, setMsg] = useState("");
  return (
    <div className="sheet">
      <h2>Import from Shopify</h2>
      <p className="lede small">Shopify admin → Orders → Export → CSV. Line items are matched to versions by the “Shopify product name contains” text on each version. Orders already imported are skipped.</p>
      <input type="file" accept=".csv,text/csv" aria-label="Shopify orders CSV" onChange={async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          const r = importShopifyOrders(await file.text(), w.niches);
          const seen = new Set(w.orders.map((o) => `${o.ref}|${o.nicheId}`));
          const fresh = r.orders.filter((o) => !seen.has(`${o.ref}|${o.nicheId}`));
          update((x) => ({ ...x, orders: [...x.orders, ...fresh.map((o) => ({ ...o, id: uid() }))] }));
          setMsg(`Added ${fresh.length} order line${fresh.length === 1 ? "" : "s"}${r.orders.length - fresh.length ? `, skipped ${r.orders.length - fresh.length} already here` : ""}${r.skipped ? `, ${r.skipped} pending/voided` : ""}.${r.unmatched.length ? ` Not matched to a version: ${r.unmatched.slice(0, 5).join("; ")}${r.unmatched.length > 5 ? "…" : ""}` : ""}`);
        } catch (err) {
          setMsg((err as Error).message);
        }
        e.target.value = "";
      }} />
      {msg && <div className="note">{msg}</div>}
    </div>
  );
}

function RecentOrders() {
  const w = useWorkspace();
  const recent = [...w.orders].sort((a, b) => b.day.localeCompare(a.day)).slice(0, 25);
  if (recent.length === 0) return null;
  return (
    <>
      <h2 className="chalk-label">Recent orders</h2>
      <div className="sheet scroll-x">
        <table className="tbl">
          <thead><tr><th>Date</th><th>Order</th><th>Version</th><th className="n">Units</th><th className="n">Paid</th><th>From</th><th></th></tr></thead>
          <tbody>
            {recent.map((o) => (
              <tr key={o.id}>
                <td>{o.day}</td><td>{o.ref || "—"}</td><td>{w.niches.find((n) => n.id === o.nicheId)?.name}</td><td className="n">{o.units}</td><td className="n">{money(o.revenue)}</td><td>{o.source}</td>
                <td><button className="link small" onClick={() => update((x) => ({ ...x, orders: x.orders.filter((y) => y.id !== o.id) }))}>remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
