"use client";

import Link from "next/link";
import { useState } from "react";
import { update, uid, todayIso, useWorkspace } from "@/lib/store";
import { guardText } from "@/lib/guard";
import { CUSTOM_PATHS, KIND_ORDER, customPlan } from "@/lib/sourcing";
import { money, unitEconomics, moqRisk } from "@/lib/economics";
import { STAGES, type Account, type Brand, type CustomKind, type Niche, type SaturationCheck } from "@/lib/types";
import { Field, STAGE_LABEL, StageDot, toNum } from "./ui";

export function saveNiche(n: Niche) {
  update((w) => ({ ...w, niches: w.niches.map((x) => (x.id === n.id ? n : x)) }));
}

export function KindPicker({ value, onChange }: { value: CustomKind[]; onChange: (k: CustomKind[]) => void }) {
  return (
    <div className="pills" role="group" aria-label="What changes">
      {KIND_ORDER.map((k) => (
        <button
          key={k}
          type="button"
          className="pill"
          aria-pressed={value.includes(k)}
          title={CUSTOM_PATHS[k].howItWorks}
          onClick={() => onChange(value.includes(k) ? value.filter((x) => x !== k) : [...value, k])}
        >
          {CUSTOM_PATHS[k].label}
          {CUSTOM_PATHS[k].moqNeed === "none" ? " · no MOQ" : ""}
        </button>
      ))}
    </div>
  );
}

export default function NicheEditor({ niche, open }: { niche: Niche; open: boolean }) {
  const w = useWorkspace();
  const [f, setF] = useState(niche);
  const dirty = JSON.stringify(f) !== JSON.stringify(niche);
  const set = <K extends keyof Niche>(k: K, v: Niche[K]) => setF({ ...f, [k]: v });
  const flags = guardText(`${f.name} ${f.customization} ${f.audience}`);
  const plan = customPlan(f.kinds);
  const quotes = w.quotes.filter((q) => q.nicheId === niche.id);
  const chosen = quotes.find((q) => q.id === niche.chosenQuoteId);
  const brand = w.brands.find((b) => b.nicheId === niche.id);

  return (
    <details className="sheet" open={open} id={`niche-${niche.id}`}>
      <summary style={{ cursor: "pointer", listStyle: "none", display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <StageDot stage={niche.stage} />
        <span style={{ fontFamily: "var(--font-serif)", fontSize: 21 }}>{niche.name}</span>
        <span className="small muted">{STAGE_LABEL[niche.stage]}{niche.price ? ` · ${money(niche.price)}` : ""}{chosen ? ` · supplier chosen` : ""}</span>
      </summary>

      <div style={{ marginTop: 14 }}>
        <div className="grid-2">
          <Field label="Niche name"><input value={f.name} onChange={(e) => set("name", e.target.value)} /></Field>
          <Field label="Who exactly (plural)"><input value={f.audience} onChange={(e) => set("audience", e.target.value)} placeholder="film photographers" /></Field>
        </div>
        <div className="grid-2" style={{ marginTop: 12 }}>
          <Field label="Their problem with the generic version"><textarea value={f.pain} onChange={(e) => set("pain", e.target.value)} /></Field>
          <Field label="What you change for them"><textarea value={f.customization} onChange={(e) => set("customization", e.target.value)} /></Field>
        </div>
        {flags.map((x) => (
          <div className="flag" key={x.word}>“{x.word}”: {x.why}</div>
        ))}

        <h3>What changes, and how much minimum it needs</h3>
        <KindPicker value={f.kinds} onChange={(k) => set("kinds", k)} />
        {f.kinds.length > 0 && (
          <div className="note">
            {plan.advice}
            {plan.testNow.length > 0 && <> Test with: <b>{plan.testNow.map((k) => CUSTOM_PATHS[k].label.toLowerCase()).join(", ")}</b>.</>}
            {plan.later.length > 0 && <> After orders: <b>{plan.later.map((k) => CUSTOM_PATHS[k].label.toLowerCase()).join(", ")}</b>.</>}
          </div>
        )}

        <div className="grid-3" style={{ marginTop: 14 }}>
          <Field label="Stage">
            <select value={f.stage} onChange={(e) => set("stage", e.target.value as Niche["stage"])}>
              {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
            </select>
          </Field>
          <Field label="Retail price ($)"><input inputMode="decimal" value={f.price ?? ""} onChange={(e) => set("price", toNum(e.target.value))} /></Field>
          <Field label="Shopify product name contains" hint="Used to match imported orders"><input value={f.shopifyMatch} onChange={(e) => set("shopifyMatch", e.target.value)} placeholder="Roll Case" /></Field>
        </div>

        <div className="btns" style={{ marginTop: 14 }}>
          <button className="btn" disabled={!dirty} onClick={() => saveNiche(f)}>Save changes</button>
          {dirty && <button className="btn line" onClick={() => setF(niche)}>Undo</button>}
          {niche.stage !== "killed" && (
            <button className="btn danger small" onClick={() => { const n = { ...niche, stage: "killed" as const, decisions: [...niche.decisions, { at: todayIso(), text: "Stopped." }] }; saveNiche(n); setF(n); }}>
              Stop this version
            </button>
          )}
        </div>

        <h3>How crowded is it?</h3>
        <Saturation niche={niche} />

        <h3>Supplier</h3>
        {quotes.length === 0 ? (
          <p className="small muted" style={{ margin: 0 }}>No quotes yet. <Link className="link" href={`/sourcing?niche=${niche.id}`}>Get quotes for this version</Link></p>
        ) : (
          <div className="small">
            {chosen && niche.price ? (() => {
              const e = unitEconomics(niche.price, chosen, w.settings);
              const r = moqRisk(niche.price, chosen, w.settings);
              return <p style={{ margin: "0 0 6px" }}>Chosen quote: {money(e.unitProfit)} profit per unit ({e.marginPct}%), {money(r.cashUpFront)} cash up front.</p>;
            })() : <p style={{ margin: "0 0 6px" }} className="muted">{quotes.length} quote{quotes.length === 1 ? "" : "s"}, none chosen yet{niche.price ? "" : " (set a price to compare them)"}.</p>}
            <Link className="link" href={`/sourcing?niche=${niche.id}`}>Compare quotes</Link>
          </div>
        )}

        <h3>Brand & accounts</h3>
        <BrandEditor nicheId={niche.id} brand={brand} />

        {niche.decisions.length > 0 && (
          <>
            <h3>Decision log</h3>
            <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
              {niche.decisions.map((d, i) => <li key={i}><span className="muted">{d.at}</span> {d.text}</li>)}
            </ul>
          </>
        )}
      </div>
    </details>
  );
}

function Saturation({ niche }: { niche: Niche }) {
  const s = niche.saturation;
  const [f, setF] = useState({ storesSeen: s?.storesSeen?.toString() ?? "", marketplaceListings: s?.marketplaceListings?.toString() ?? "", notes: s?.notes ?? "", sourceUrl: s?.sourceUrl ?? "" });
  const query = `${niche.audience || niche.name} ${niche.customization}`.slice(0, 90);
  const stores = toNum(f.storesSeen);
  const listings = toNum(f.marketplaceListings);
  const read = stores === null && listings === null ? null : (stores ?? 0) <= 3 && (listings ?? 0) <= 10 ? "open" : (stores ?? 0) <= 10 && (listings ?? 0) <= 50 ? "some competition" : "crowded";
  return (
    <div>
      <p className="small muted" style={{ margin: "0 0 8px" }}>
        Search for this exact niche version and count what you see. Try:{" "}
        <a className="link" target="_blank" rel="noreferrer" href={`https://www.google.com/search?q=${encodeURIComponent(query)}`}>Google</a>,{" "}
        <a className="link" target="_blank" rel="noreferrer" href={`https://www.tiktok.com/search?q=${encodeURIComponent(query)}`}>TikTok</a>,{" "}
        <a className="link" target="_blank" rel="noreferrer" href={`https://www.etsy.com/search?q=${encodeURIComponent(query)}`}>Etsy</a>,{" "}
        <a className="link" target="_blank" rel="noreferrer" href={`https://www.amazon.com/s?k=${encodeURIComponent(query)}`}>Amazon</a>.
      </p>
      <div className="grid-4">
        <Field label="Stores selling it"><input inputMode="numeric" value={f.storesSeen} onChange={(e) => setF({ ...f, storesSeen: e.target.value })} /></Field>
        <Field label="Marketplace listings"><input inputMode="numeric" value={f.marketplaceListings} onChange={(e) => setF({ ...f, marketplaceListings: e.target.value })} /></Field>
        <Field label="Link you checked"><input value={f.sourceUrl} onChange={(e) => setF({ ...f, sourceUrl: e.target.value })} /></Field>
        <Field label="What you saw"><input value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
      </div>
      <div className="btns" style={{ marginTop: 10 }}>
        <button
          className="btn line small"
          onClick={() => {
            const sat: SaturationCheck = { checkedAt: todayIso(), storesSeen: stores, marketplaceListings: listings, notes: f.notes, sourceUrl: f.sourceUrl };
            saveNiche({ ...niche, saturation: sat });
          }}
        >
          Log this check
        </button>
        {read && <span className="small">Reads as: <b className={read === "crowded" ? "" : "hl"}>{read}</b>{s ? ` · last checked ${s.checkedAt}` : ""}</span>}
      </div>
    </div>
  );
}

const PLATFORMS: Account["platform"][] = ["tiktok", "instagram", "youtube"];
const PLATFORM_LABEL = { tiktok: "TikTok", instagram: "Instagram Reels", youtube: "YouTube Shorts" };

function BrandEditor({ nicheId, brand }: { nicheId: string; brand: Brand | undefined }) {
  const blank: Brand = { id: uid(), nicheId, name: "", voice: "", colors: "", storeUrl: "", accounts: PLATFORMS.map((p) => ({ platform: p, handle: "", state: "planned" })) };
  const [f, setF] = useState<Brand>(brand ?? blank);
  const flags = guardText(f.name);
  const dirty = JSON.stringify(f) !== JSON.stringify(brand ?? blank);
  const acct = (p: Account["platform"]) => f.accounts.find((a) => a.platform === p) ?? { platform: p, handle: "", state: "planned" as const };
  const setAcct = (p: Account["platform"], patch: Partial<Account>) =>
    setF({ ...f, accounts: PLATFORMS.map((x) => (x === p ? { ...acct(x), ...patch } : acct(x))) });
  return (
    <div>
      <div className="grid-2">
        <Field label="Brand name" hint="Its own name, not your other brands'"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Product page link"><input value={f.storeUrl} onChange={(e) => setF({ ...f, storeUrl: e.target.value })} placeholder="https://yourstore.com/products/…" /></Field>
        <Field label="How it talks"><input value={f.voice} onChange={(e) => setF({ ...f, voice: e.target.value })} placeholder="Dry, nerdy, never salesy" /></Field>
        <Field label="Colours"><input value={f.colors} onChange={(e) => setF({ ...f, colors: e.target.value })} placeholder="tan, black, safelight red" /></Field>
      </div>
      {flags.map((x) => <div className="flag" key={x.word}>“{x.word}”: {x.why}</div>)}
      <div className="scroll-x" style={{ marginTop: 10 }}>
        <table className="tbl">
          <thead><tr><th>Account</th><th>Handle</th><th>State</th></tr></thead>
          <tbody>
            {PLATFORMS.map((p) => (
              <tr key={p}>
                <td>{PLATFORM_LABEL[p]}</td>
                <td><input className="input" value={acct(p).handle} onChange={(e) => setAcct(p, { handle: e.target.value })} placeholder="@handle" aria-label={`${PLATFORM_LABEL[p]} handle`} /></td>
                <td>
                  <select className="input" value={acct(p).state} onChange={(e) => setAcct(p, { state: e.target.value as Account["state"] })} aria-label={`${PLATFORM_LABEL[p]} state`}>
                    <option value="planned">Planned</option>
                    <option value="created">Created</option>
                    <option value="warming">Warming up</option>
                    <option value="posting">Posting daily</option>
                    <option value="paused">Paused</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="btns" style={{ marginTop: 10 }}>
        <button
          className="btn line small"
          disabled={!dirty || !f.name.trim()}
          onClick={() => update((w) => ({ ...w, brands: brand ? w.brands.map((b) => (b.id === brand.id ? f : b)) : [...w.brands, f] }))}
        >
          Save brand
        </button>
        <span className="small muted">One niche, one brand: separate accounts keep each audience clean.</span>
      </div>
    </div>
  );
}
