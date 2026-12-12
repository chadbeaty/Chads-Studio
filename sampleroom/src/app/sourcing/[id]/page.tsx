"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { update, useHydrated, useWorkspace } from "@/lib/store";
import QuoteSheet, { newQuote, saveQuote } from "@/components/QuoteSheet";
import SupplierForm, { CAP_LABEL, PLATFORM_LABEL } from "@/components/SupplierForm";
import { Field } from "@/components/ui";

export default function Page() {
  return (
    <Suspense>
      <SupplierPage />
    </Suspense>
  );
}

function SupplierPage() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const w = useWorkspace();
  const hydrated = useHydrated();
  const [editing, setEditing] = useState(false);
  const [target, setTarget] = useState(params.get("niche") ?? "");
  const openQuote = params.get("quote");
  useEffect(() => {
    if (openQuote) document.getElementById(`quote-${openQuote}`)?.scrollIntoView({ block: "start" });
  }, [openQuote, hydrated]);
  if (!hydrated) return null;
  const s = w.suppliers.find((x) => x.id === id);
  if (!s) return <p className="chalk-text">Supplier not found. <Link href="/sourcing">Back</Link></p>;
  const quotes = w.quotes.filter((q) => q.supplierId === s.id);

  return (
    <>
      <p className="small chalk-text" style={{ margin: "0 0 10px" }}><Link href="/sourcing">Sourcing</Link> /</p>
      <div className="page-head">
        <h1>{s.name}</h1>
        <p>{PLATFORM_LABEL[s.platform]}{s.contact ? ` · ${s.contact}` : ""}{s.url && <> · <a href={s.url} target="_blank" rel="noreferrer">open store</a></>}</p>
      </div>

      <div className="sheet">
        {editing ? (
          <SupplierForm initial={s} onCancel={() => setEditing(false)} onSave={(n) => { update((x) => ({ ...x, suppliers: x.suppliers.map((y) => (y.id === n.id ? n : y)) })); setEditing(false); }} />
        ) : (
          <>
            <p style={{ margin: 0 }}>{s.capabilities.map((c) => CAP_LABEL[c]).join(" · ") || "No capabilities logged."}</p>
            {s.notes && <p className="small muted" style={{ margin: "6px 0 0" }}>{s.notes}</p>}
            <div className="btns" style={{ marginTop: 10 }}>
              <button className="btn line small" onClick={() => setEditing(true)}>Edit supplier</button>
              <button className="btn danger small" onClick={() => {
                if (!confirm(`Delete ${s.name} and its ${quotes.length} quote(s)?`)) return;
                const qIds = new Set(quotes.map((q) => q.id));
                update((x) => ({ ...x, suppliers: x.suppliers.filter((y) => y.id !== s.id), quotes: x.quotes.filter((q) => !qIds.has(q.id)), niches: x.niches.map((n) => (n.chosenQuoteId && qIds.has(n.chosenQuoteId) ? { ...n, chosenQuoteId: null } : n)) }));
                router.push("/sourcing");
              }}>Delete</button>
            </div>
          </>
        )}
      </div>

      <h2 className="chalk-label">Quotes <small>{quotes.length}</small></h2>
      <div className="sheet">
        {quotes.length === 0 && <p className="muted" style={{ marginTop: 0 }}>No quotes yet. Start one, then use “Draft a message” to ask for prices and the MOQ.</p>}
        {quotes.map((q) => <QuoteSheet key={q.id} quote={q} supplier={s} open={q.id === openQuote || quotes.length === 1} />)}
        <div className="btns" style={{ marginTop: 16, alignItems: "end" }}>
          <Field label="New quote for">
            <select value={target} onChange={(e) => setTarget(e.target.value)}>
              <option value="">Choose…</option>
              {w.baselines.map((b) => (
                <optgroup key={b.id} label={b.name}>
                  <option value={`b:${b.id}`}>{b.name} (plain)</option>
                  {w.niches.filter((n) => n.baselineId === b.id && n.stage !== "killed").map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}
                </optgroup>
              ))}
            </select>
          </Field>
          <button className="btn" disabled={!target} onClick={() => {
            const isBase = target.startsWith("b:");
            const niche = isBase ? null : w.niches.find((n) => n.id === target);
            const baselineId = isBase ? target.slice(2) : niche?.baselineId;
            if (!baselineId) return;
            const q = newQuote(s.id, baselineId, niche?.id ?? null);
            saveQuote(q);
            router.replace(`/sourcing/${s.id}?quote=${q.id}`);
          }}>Start quote</button>
        </div>
      </div>
    </>
  );
}
