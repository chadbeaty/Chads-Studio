"use client";

import { useEffect, useState } from "react";
import { update, useWorkspace, todayIso, nowIso, uid } from "@/lib/store";
import { money, moqRisk, unitEconomics } from "@/lib/economics";
import { DRAFT_LABELS, MOQ_TACTICS, draftMessage, suggestTargets, type DraftKind, type TacticId } from "@/lib/sourcing";
import { aiStatus, askAi } from "@/lib/ai-client";
import type { PriceTier, Quote, Supplier } from "@/lib/types";
import { Copy, Field, toNum } from "./ui";

const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * 86_400_000).toISOString().slice(0, 10);

export function saveQuote(q: Quote) {
  update((w) => ({ ...w, quotes: w.quotes.some((x) => x.id === q.id) ? w.quotes.map((x) => (x.id === q.id ? q : x)) : [...w.quotes, q] }));
}

export function newQuote(supplierId: string, baselineId: string, nicheId: string | null): Quote {
  return { id: uid(), supplierId, baselineId, nicheId, unitCost: 0, shipPerUnit: 0, setupFee: 0, moq: 1, sampleCost: 0, leadDays: null, shipDays: null, tiers: [], status: "asking", sample: "none", followUpOn: addDays(todayIso(), 2), log: [], createdAt: nowIso() };
}

const tiersToText = (t: PriceTier[]) => t.map((x) => `${x.qty}@${x.unitCost}`).join(", ");
const textToTiers = (s: string): PriceTier[] =>
  s.split(",").map((p) => p.trim().split("@")).filter((p) => p.length === 2).map(([q, c]) => ({ qty: Number(q), unitCost: Number(c) })).filter((t) => t.qty > 0 && t.unitCost > 0);

export default function QuoteSheet({ quote, supplier, open }: { quote: Quote; supplier: Supplier; open: boolean }) {
  const w = useWorkspace();
  const niche = w.niches.find((n) => n.id === quote.nicheId);
  const baseline = w.baselines.find((b) => b.id === quote.baselineId);
  const [f, setF] = useState(quote);
  const [tiers, setTiers] = useState(tiersToText(quote.tiers));
  const dirty = JSON.stringify({ ...f, tiers: textToTiers(tiers) }) !== JSON.stringify(quote);
  const num = (k: keyof Quote) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: toNum(e.target.value) ?? 0 });
  const price = niche?.price ?? baseline?.typicalPrice ?? null;
  const e = price ? unitEconomics(price, { ...f, tiers: textToTiers(tiers) }, w.settings) : null;
  const r = price ? moqRisk(price, { ...f, tiers: textToTiers(tiers) }, w.settings) : null;
  const chosen = niche?.chosenQuoteId === quote.id;

  return (
    <details className={`form-copy ${chosen ? "chosen" : ""}`} open={open} id={`quote-${quote.id}`} style={{ marginTop: 12 }}>
      <summary style={{ cursor: "pointer", listStyle: "none" }}>
        <span className="no">{quote.status === "agreed" ? "Agreed" : quote.status === "declined" ? "Declined" : quote.status === "negotiating" ? "Negotiating" : "Asking"}</span>
        <b>{niche ? niche.name : `${baseline?.name ?? "Baseline"} (plain)`}</b>
        <div className="small muted">
          {money(quote.unitCost)}/unit · MOQ {quote.moq} · set-up {money(quote.setupFee)} · sample {quote.sample}
          {chosen ? " · chosen for this version" : ""}
        </div>
      </summary>

      <div style={{ marginTop: 12 }}>
        <div className="grid-4">
          <Field label="Unit cost ($)"><input inputMode="decimal" value={f.unitCost || ""} onChange={num("unitCost")} /></Field>
          <Field label="Shipping per unit ($)"><input inputMode="decimal" value={f.shipPerUnit || ""} onChange={num("shipPerUnit")} /></Field>
          <Field label="MOQ (1 = none)"><input inputMode="numeric" value={f.moq || ""} onChange={num("moq")} /></Field>
          <Field label="Set-up / mould fee ($)"><input inputMode="decimal" value={f.setupFee || ""} onChange={num("setupFee")} /></Field>
          <Field label="Sample cost ($)"><input inputMode="decimal" value={f.sampleCost || ""} onChange={num("sampleCost")} /></Field>
          <Field label="Production days"><input inputMode="numeric" value={f.leadDays ?? ""} onChange={(e) => setF({ ...f, leadDays: toNum(e.target.value) })} /></Field>
          <Field label="Delivery days to customer"><input inputMode="numeric" value={f.shipDays ?? ""} onChange={(e) => setF({ ...f, shipDays: toNum(e.target.value) })} /></Field>
          <Field label="Price breaks" hint="qty@price, e.g. 200@2.60, 500@2.20"><input value={tiers} onChange={(e) => setTiers(e.target.value)} /></Field>
        </div>
        <div className="grid-4" style={{ marginTop: 12 }}>
          <Field label="For which version">
            <select value={f.nicheId ?? ""} onChange={(e) => setF({ ...f, nicheId: e.target.value || null })}>
              <option value="">Plain baseline</option>
              {w.niches.filter((n) => n.baselineId === f.baselineId).map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}
            </select>
          </Field>
          <Field label="Status">
            <select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as Quote["status"] })}>
              <option value="asking">Asking</option><option value="negotiating">Negotiating</option><option value="agreed">Agreed</option><option value="declined">Declined</option>
            </select>
          </Field>
          <Field label="Sample">
            <select value={f.sample} onChange={(e) => setF({ ...f, sample: e.target.value as Quote["sample"] })}>
              {["none", "requested", "paid", "shipped", "received", "approved", "rejected"].map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
            </select>
          </Field>
          <Field label="Chase on"><input type="date" value={f.followUpOn ?? ""} onChange={(e) => setF({ ...f, followUpOn: e.target.value || null })} /></Field>
        </div>

        {e && r && (
          <div className="note">
            At {money(price)} retail: <b>{money(e.unitProfit)} profit per unit</b> ({e.marginPct}% margin) after product {money(e.productCost)}, shipping {money(e.shipping)}, card fees {money(e.paymentFees)}, refund reserve {money(e.refundReserve)}{e.setupPerUnit ? `, set-up ${money(e.setupPerUnit)}` : ""}.{" "}
            {r.verdict === "losing" ? <b>Loses money at this price.</b> : r.verdict === "no-moq" ? "No stock to buy up front." : <>Cash up front {money(r.cashUpFront)}; you get it back after <b>{r.unitsToRecoup} sales</b>{r.shareOfBatch !== null ? ` (${Math.round(r.shareOfBatch * 100)}% of the batch)` : ""}.</>}
          </div>
        )}
        {!price && <p className="small muted">Set a retail price on the niche version to see profit per unit.</p>}

        <div className="btns" style={{ marginTop: 12 }}>
          <button className="btn" disabled={!dirty} onClick={() => saveQuote({ ...f, tiers: textToTiers(tiers) })}>Save quote</button>
          {niche && !chosen && f.status !== "declined" && (
            <button className="btn line" onClick={() => update((x) => ({ ...x, niches: x.niches.map((n) => (n.id === niche.id ? { ...n, chosenQuoteId: quote.id, decisions: [...n.decisions, { at: todayIso(), text: `Chose ${supplier.name}: ${money(quote.unitCost)}/unit, MOQ ${quote.moq}.` }] } : n)) }))}>
              Use for {niche.name}
            </button>
          )}
          <button className="btn danger small" onClick={() => confirm("Delete this quote?") && update((x) => ({ ...x, quotes: x.quotes.filter((q) => q.id !== quote.id), niches: x.niches.map((n) => (n.chosenQuoteId === quote.id ? { ...n, chosenQuoteId: null } : n)) }))}>
            Delete
          </button>
        </div>

        <h3>Negotiation</h3>
        <Thread quote={quote} />
        <Drafter quote={quote} supplier={supplier} />
      </div>
    </details>
  );
}

function Thread({ quote }: { quote: Quote }) {
  const [text, setText] = useState("");
  const [dir, setDir] = useState<"received" | "sent">("received");
  const [moq, setMoq] = useState("");
  const [unit, setUnit] = useState("");
  return (
    <div>
      {quote.log.length === 0 ? <p className="small muted" style={{ margin: "0 0 8px" }}>Nothing logged yet. Paste their replies here so you can see how the offer moves.</p> : (
        <div className="rows small" style={{ marginBottom: 10 }}>
          {quote.log.map((l, i) => (
            <div key={i}>
              <span className="muted">{l.at.slice(0, 10)} · {l.direction === "sent" ? "You" : "Them"}{l.moq ? ` · MOQ ${l.moq}` : ""}{l.unitCost ? ` · ${money(l.unitCost)}` : ""}</span>
              <div style={{ whiteSpace: "pre-wrap" }}>{l.text}</div>
            </div>
          ))}
        </div>
      )}
      <div className="grid-4">
        <Field label="Who"><select value={dir} onChange={(e) => setDir(e.target.value as "sent" | "received")}><option value="received">They said</option><option value="sent">I said</option></select></Field>
        <Field label="MOQ in this message"><input inputMode="numeric" value={moq} onChange={(e) => setMoq(e.target.value)} /></Field>
        <Field label="Unit price in this message"><input inputMode="decimal" value={unit} onChange={(e) => setUnit(e.target.value)} /></Field>
      </div>
      <div style={{ marginTop: 8 }}><Field label="Message"><textarea value={text} onChange={(e) => setText(e.target.value)} /></Field></div>
      <button
        className="btn line small"
        style={{ marginTop: 8 }}
        disabled={!text.trim()}
        onClick={() => {
          const m = toNum(moq);
          const u = toNum(unit);
          const updated: Quote = {
            ...quote,
            log: [...quote.log, { at: nowIso(), direction: dir, text: text.trim(), moq: m, unitCost: u }],
            status: quote.status === "asking" ? "negotiating" : quote.status,
            followUpOn: dir === "sent" ? addDays(todayIso(), 2) : quote.followUpOn,
            // a new offer from them updates the live numbers
            ...(dir === "received" && m ? { moq: m } : {}),
            ...(dir === "received" && u ? { unitCost: u } : {}),
          };
          saveQuote(updated);
          setText(""); setMoq(""); setUnit("");
        }}
      >
        Log it
      </button>
    </div>
  );
}

const NAME_KEY = "sampleroom.yourName";

function Drafter({ quote, supplier }: { quote: Quote; supplier: Supplier }) {
  const w = useWorkspace();
  const niche = w.niches.find((n) => n.id === quote.nicheId);
  const baseline = w.baselines.find((b) => b.id === quote.baselineId);
  const sug = suggestTargets(quote);
  const [kind, setKind] = useState<DraftKind>(quote.log.length === 0 ? "first-contact" : quote.moq > 1 ? "moq-ask" : "counter");
  const [tactics, setTactics] = useState<TacticId[]>(["pay-more", "sample-first", "trial"]);
  const [moq, setMoq] = useState(sug.moq?.toString() ?? "");
  const [unit, setUnit] = useState(sug.unitCost?.toString() ?? "");
  const [name, setName] = useState(() => (typeof window === "undefined" ? "" : localStorage.getItem(NAME_KEY) ?? ""));
  const [ai, setAi] = useState(false);
  const [polished, setPolished] = useState<{ english: string; chinese: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => {
    aiStatus().then((s) => setAi(s.enabled));
  }, []);

  const text = draftMessage({ kind, supplier, baseline, niche, quote, targetMoq: toNum(moq), targetUnitCost: toNum(unit), tactics, yourName: name });

  return (
    <details className="fold" style={{ marginTop: 14 }}>
      <summary>Draft a message to {supplier.name}</summary>
      <div style={{ marginTop: 8 }}>
        <div className="pills" style={{ marginBottom: 10 }}>
          {(Object.keys(DRAFT_LABELS) as DraftKind[]).map((k) => (
            <button key={k} className="pill" aria-pressed={kind === k} onClick={() => { setKind(k); setPolished(null); }}>{DRAFT_LABELS[k]}</button>
          ))}
        </div>
        {(kind === "moq-ask" || kind === "counter") && (
          <>
            <p className="small" style={{ margin: "0 0 6px" }}><b>What you can offer in return</b> (pick the trades you can actually make)</p>
            <div className="pills" style={{ marginBottom: 10 }}>
              {MOQ_TACTICS.map((t) => (
                <button key={t.id} className="pill" title={t.line} aria-pressed={tactics.includes(t.id)} onClick={() => setTactics(tactics.includes(t.id) ? tactics.filter((x) => x !== t.id) : [...tactics, t.id])}>
                  {t.label}
                </button>
              ))}
            </div>
          </>
        )}
        <div className="grid-3">
          <Field label="Quantity you want" hint={sug.moq ? `Starting ask: about a third of their MOQ` : undefined}><input inputMode="numeric" value={moq} onChange={(e) => setMoq(e.target.value)} /></Field>
          <Field label="Target unit price ($)"><input inputMode="decimal" value={unit} onChange={(e) => setUnit(e.target.value)} /></Field>
          <Field label="Sign as"><input value={name} onChange={(e) => { setName(e.target.value); localStorage.setItem(NAME_KEY, e.target.value); }} /></Field>
        </div>
        <div className="message" style={{ marginTop: 10 }}>{polished ? polished.english : text}</div>
        {polished?.chinese && <div className="message" style={{ marginTop: 8 }}>{polished.chinese}</div>}
        <div className="btns" style={{ marginTop: 8 }}>
          <Copy text={polished ? polished.english : text} label="Copy message" />
          {polished?.chinese && <Copy text={`${polished.english}\n\n${polished.chinese}`} label="Copy with Chinese" />}
          {ai && (
            <button className="btn line small" disabled={busy} onClick={async () => {
              setBusy(true); setErr("");
              try { setPolished(await askAi({ task: "message", draft: text, goal: DRAFT_LABELS[kind] })); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
            }}>
              {busy ? "Polishing…" : "Polish + add Chinese (AI)"}
            </button>
          )}
          <button
            className="btn line small"
            onClick={() => saveQuote({ ...quote, log: [...quote.log, { at: nowIso(), direction: "sent", text: polished ? polished.english : text, moq: toNum(moq), unitCost: toNum(unit) }], status: quote.status === "asking" && kind !== "first-contact" ? "negotiating" : quote.status, followUpOn: addDays(todayIso(), 2) })}
          >
            I sent it: log it and chase in 2 days
          </button>
        </div>
        {err && <div className="flag">{err}</div>}
      </div>
    </details>
  );
}
