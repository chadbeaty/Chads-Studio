"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { update, useHydrated, useWorkspace, uid, nowIso, todayIso } from "@/lib/store";
import { money, rankQuotes } from "@/lib/economics";
import { CUSTOM_PATHS, MOQ_TACTICS, SUPPLIER_CHECKS, customPlan } from "@/lib/sourcing";
import { newQuote, saveQuote } from "@/components/QuoteSheet";
import SupplierForm, { CAP_LABEL, PLATFORM_LABEL } from "@/components/SupplierForm";
import { PageHead, Empty, Stamp } from "@/components/ui";
import type { Supplier } from "@/lib/types";

export default function Page() {
  return (
    <Suspense>
      <Sourcing />
    </Suspense>
  );
}

function Sourcing() {
  const w = useWorkspace();
  const hydrated = useHydrated();
  const params = useSearchParams();
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const nicheId = params.get("niche");
  if (!hydrated) return null;
  const niche = w.niches.find((n) => n.id === nicheId);
  const day = todayIso();
  const open = w.quotes.filter((q) => q.status === "asking" || q.status === "negotiating");
  const samples = w.quotes.filter((q) => ["requested", "paid", "shipped", "received"].includes(q.sample));
  const sup = (id: string) => w.suppliers.find((s) => s.id === id);
  const nName = (id: string | null) => w.niches.find((n) => n.id === id)?.name ?? "plain baseline";

  return (
    <>
      <PageHead title="Sourcing desk">
        Your edge is a custom version nobody else sells. Test each niche with changes that need no minimum, then negotiate the factory MOQ only for versions that are already selling.
      </PageHead>

      <div className="sheet" style={{ marginBottom: 14 }}>
        <div className="grid-2" style={{ alignItems: "end" }}>
          <label className="field">
            <span>Compare quotes for a niche version</span>
            <select className="input" value={nicheId ?? ""} onChange={(e) => router.replace(e.target.value ? `/sourcing?niche=${e.target.value}` : "/sourcing")}>
              <option value="">Choose a version…</option>
              {w.niches.filter((n) => n.stage !== "killed").map((n) => <option key={n.id} value={n.id}>{n.name} ({w.baselines.find((b) => b.id === n.baselineId)?.name})</option>)}
            </select>
          </label>
        </div>
        {niche && <Compare nicheId={niche.id} />}
      </div>

      <h2 className="chalk-label">In progress <small>{open.length} negotiation{open.length === 1 ? "" : "s"}, {samples.length} sample{samples.length === 1 ? "" : "s"}</small></h2>
      <div className="sheet">
        {open.length + samples.length === 0 ? <p className="muted" style={{ margin: 0 }}>Nothing open.</p> : (
          <div className="rows">
            {open.map((q) => (
              <Link key={q.id} href={`/sourcing/${q.supplierId}?quote=${q.id}`} style={{ textDecoration: "none", display: "block" }}>
                <b>{sup(q.supplierId)?.name}</b> · {nName(q.nicheId)} <span className="small muted">· {q.status} · MOQ {q.moq} at {money(q.unitCost)}</span>
                {q.followUpOn && <span className="small" style={{ color: q.followUpOn <= day ? "var(--stamp)" : undefined }}> · chase {q.followUpOn <= day ? "now" : `on ${q.followUpOn}`}</span>}
              </Link>
            ))}
            {samples.map((q) => (
              <Link key={`s-${q.id}`} href={`/sourcing/${q.supplierId}?quote=${q.id}`} style={{ textDecoration: "none", display: "block" }}>
                Sample <b>{q.sample}</b> · {sup(q.supplierId)?.name} · {nName(q.nicheId)}
              </Link>
            ))}
          </div>
        )}
      </div>

      <h2 className="chalk-label">Suppliers <small>{w.suppliers.length}</small></h2>
      {!adding && <button className="btn chalk" style={{ marginBottom: 12 }} onClick={() => setAdding(true)}>Add a supplier</button>}
      {adding && (
        <div className="sheet" style={{ marginBottom: 14 }}>
          <h2>New supplier</h2>
          <SupplierForm
            initial={{ id: uid(), name: "", platform: "alibaba", url: "", contact: "", capabilities: [], responsiveness: null, notes: "", createdAt: nowIso() }}
            onCancel={() => setAdding(false)}
            onSave={(s: Supplier) => {
              update((x) => ({ ...x, suppliers: [...x.suppliers, s] }));
              setAdding(false);
              router.push(`/sourcing/${s.id}${niche ? `?niche=${niche.id}` : ""}`);
            }}
          />
        </div>
      )}
      {w.suppliers.length === 0 ? (
        <Empty title="No suppliers yet"><p style={{ margin: 0 }}>Add 2–3 per product so you always have a backup and something to compare against.</p></Empty>
      ) : (
        <div className="sheet">
          <div className="rows">
            {w.suppliers.map((s) => {
              const qs = w.quotes.filter((q) => q.supplierId === s.id);
              return (
                <Link key={s.id} href={`/sourcing/${s.id}`} style={{ textDecoration: "none", display: "block" }}>
                  <b>{s.name}</b> <span className="small muted">· {PLATFORM_LABEL[s.platform]} · {qs.length} quote{qs.length === 1 ? "" : "s"}{s.responsiveness ? ` · responsiveness ${s.responsiveness}/5` : ""}</span>
                  <div className="small muted">{s.capabilities.map((c) => CAP_LABEL[c]).join(" · ") || "Capabilities not logged"}</div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      <h2 className="chalk-label">Field guide</h2>
      <div className="grid-2">
        <div className="sheet">
          <h2>Getting the MOQ down</h2>
          <p className="lede">Suppliers say yes to trades, not to “please”. Offer one of these.</p>
          <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
            {MOQ_TACTICS.map((t) => <li key={t.id} style={{ marginBottom: 4 }}><b>{t.label}.</b> {t.line}</li>)}
          </ul>
        </div>
        <div className="sheet">
          <h2>Before you pay anyone</h2>
          <ul className="small" style={{ margin: "8px 0 0", paddingLeft: 18 }}>
            {SUPPLIER_CHECKS.map((c) => <li key={c} style={{ marginBottom: 4 }}>{c}</li>)}
          </ul>
          <h3>Custom changes, cheapest first</h3>
          <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
            {Object.values(CUSTOM_PATHS).map((p) => <li key={p.kind} style={{ marginBottom: 4 }}><b>{p.label}</b> ({p.moqNeed === "none" ? "no minimum" : `${p.moqNeed} minimum`}): {p.howItWorks}</li>)}
          </ul>
        </div>
      </div>
    </>
  );
}

function Compare({ nicheId }: { nicheId: string }) {
  const w = useWorkspace();
  const router = useRouter();
  const niche = w.niches.find((n) => n.id === nicheId)!;
  const [supplierId, setSupplierId] = useState("");
  const quotes = w.quotes.filter((q) => q.nicheId === nicheId);
  const plan = customPlan(niche.kinds);
  const ranked = niche.price ? rankQuotes(niche.price, quotes, w.settings) : [];
  return (
    <div style={{ marginTop: 14 }}>
      <h2>{niche.name}</h2>
      <p className="lede" style={{ marginBottom: 6 }}>{niche.customization ? niche.customization.replace(/\.?$/, ".") : "No customisation described yet."} {niche.price ? `Retail ${money(niche.price)}.` : "Set a retail price on the version to compare profit."}</p>
      {niche.kinds.length > 0 && <div className="note">{plan.advice}{plan.testNow.length > 0 && <> Ask about: {plan.testNow.map((k) => CUSTOM_PATHS[k].askSupplier).join(" ")}</>}</div>}
      {quotes.length === 0 ? <p className="small muted">No quotes yet for this version.</p> : (
        <div className="scroll-x" style={{ marginTop: 10 }}>
          <table className="tbl">
            <thead><tr><th>Supplier</th><th className="n">Unit</th><th className="n">MOQ</th><th className="n">Profit / unit</th><th className="n">Cash up front</th><th className="n">Sales to recoup</th><th className="n">Delivery</th><th></th></tr></thead>
            <tbody>
              {(ranked.length ? ranked : quotes.map((q) => ({ quote: q, econ: null, risk: null }))).map(({ quote: q, econ, risk }, i) => (
                <tr key={q.id}>
                  <td><Link className="link" href={`/sourcing/${q.supplierId}?quote=${q.id}`}>{w.suppliers.find((s) => s.id === q.supplierId)?.name}</Link>{niche.chosenQuoteId === q.id && <Stamp kind="pass">Chosen</Stamp>}{i === 0 && ranked.length > 1 && niche.chosenQuoteId !== q.id && <span className="small muted"> best on paper</span>}</td>
                  <td className="n">{money(q.unitCost)}</td>
                  <td className="n">{q.moq}</td>
                  <td className="n">{econ ? money(econ.unitProfit) : "—"}</td>
                  <td className="n">{risk ? money(risk.cashUpFront) : "—"}</td>
                  <td className="n">{risk ? (risk.verdict === "losing" ? "loses money" : risk.unitsToRecoup) : "—"}</td>
                  <td className="n">{q.shipDays ? `${q.shipDays} d` : "—"}</td>
                  <td>{niche.chosenQuoteId !== q.id && q.status !== "declined" && <button className="btn line small" onClick={() => update((x) => ({ ...x, niches: x.niches.map((n) => (n.id === niche.id ? { ...n, chosenQuoteId: q.id, decisions: [...n.decisions, { at: todayIso(), text: `Chose quote at ${money(q.unitCost)}/unit, MOQ ${q.moq}.` }] } : n)) }))}>Use</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {w.suppliers.length > 0 && (
        <div className="btns" style={{ marginTop: 12 }}>
          <select className="input" style={{ width: "auto", minWidth: 220 }} value={supplierId} onChange={(e) => setSupplierId(e.target.value)} aria-label="Supplier">
            <option value="">Add a quote from…</option>
            {w.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <button className="btn line small" disabled={!supplierId} onClick={() => { const q = newQuote(supplierId, niche.baselineId, niche.id); saveQuote(q); router.push(`/sourcing/${supplierId}?quote=${q.id}`); }}>
            Start quote
          </button>
        </div>
      )}
    </div>
  );
}
