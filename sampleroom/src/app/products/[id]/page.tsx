"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { update, useHydrated, useWorkspace, uid, nowIso, todayIso } from "@/lib/store";
import { money } from "@/lib/economics";
import { guardText } from "@/lib/guard";
import { aiStatus, askAi } from "@/lib/ai-client";
import type { NicheIdeas } from "@/lib/ai-schema";
import type { z } from "zod";
import type { Baseline, CustomKind, Niche } from "@/lib/types";
import NicheEditor, { KindPicker } from "@/components/NicheEditor";
import { Field, toNum } from "@/components/ui";

export default function Page() {
  return (
    <Suspense>
      <Product />
    </Suspense>
  );
}

/* Ways to find under-served niches for one product. Prompts for your own thinking, not data. */
const LENSES = [
  { lens: "A job", ask: "Which professions would use it at work every day? (nurses, mechanics, electricians, teachers, stylists)" },
  { lens: "A hobby with gear", ask: "Which hobbies have small, precious gear it could protect or organise? (film, fly fishing, knitting, disc golf, climbing)" },
  { lens: "A life stage", ask: "New parents, college move-in, first apartment, retirees, new pet owners" },
  { lens: "A condition or routine", ask: "Daily routines with supplies to carry: contacts, hearing aids, diabetes kits (no health claims)" },
  { lens: "A place", ask: "Where is it used: car, RV, boat, dorm, office, gym bag, barn" },
  { lens: "A gift", ask: "Who is hard to buy for and would love a version made for their thing?" },
];

function Product() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const w = useWorkspace();
  const hydrated = useHydrated();
  const b = w.baselines.find((x) => x.id === id);
  const openNiche = params.get("niche");

  useEffect(() => {
    if (openNiche) document.getElementById(`niche-${openNiche}`)?.scrollIntoView({ block: "start" });
  }, [openNiche, hydrated]);

  if (!hydrated) return null;
  if (!b) return <p className="chalk-text">Product not found. <Link href="/products">Back to products</Link></p>;
  const niches = w.niches.filter((n) => n.baselineId === b.id);

  const setB = (patch: Partial<Baseline>) => update((x) => ({ ...x, baselines: x.baselines.map((y) => (y.id === b.id ? { ...y, ...patch } : y)) }));

  return (
    <>
      <p className="small chalk-text" style={{ margin: "0 0 10px" }}><Link href="/products">Products</Link> /</p>
      <div className="tag" style={{ marginBottom: 18 }}>
        <div className="tag-title" style={{ fontSize: 28 }}>{b.name}</div>
        <div className="tag-meta">{b.category || "No category"} · generic price {money(b.typicalPrice)} · rough cost {money(b.estUnitCost)}</div>
        <p style={{ margin: "10px 0 8px", maxWidth: "64ch" }}>{b.whyItSells || "No notes on demand yet."}</p>
        <div className="btns">
          {(["scouting", "validated", "archived"] as const).map((s) => (
            <button key={s} className="pill" aria-pressed={b.status === s} onClick={() => setB({ status: s })}>
              {s === "scouting" ? "Still scouting" : s === "validated" ? "Demand checked" : "Archived"}
            </button>
          ))}
        </div>
      </div>

      <Evidence b={b} onChange={setB} />

      <h2 className="chalk-label">Niche versions <small>{niches.length}</small></h2>
      {niches.map((n) => <NicheEditor key={n.id} niche={n} open={openNiche === n.id || niches.length === 1} />)}
      <AddNiche baseline={b} existing={niches} />

      <div className="btns" style={{ marginTop: 28 }}>
        <button
          className="btn danger small"
          onClick={() => {
            if (!confirm(`Delete ${b.name} and its ${niches.length} niche version(s), quotes and concepts? This can't be undone.`)) return;
            const nIds = new Set(niches.map((n) => n.id));
            update((x) => ({
              ...x,
              baselines: x.baselines.filter((y) => y.id !== b.id),
              niches: x.niches.filter((n) => !nIds.has(n.id)),
              brands: x.brands.filter((y) => !nIds.has(y.nicheId)),
              quotes: x.quotes.filter((q) => q.baselineId !== b.id),
              concepts: x.concepts.filter((c) => !nIds.has(c.nicheId)),
              orders: x.orders.filter((o) => !nIds.has(o.nicheId)),
              sessions: x.sessions.filter((s) => !nIds.has(s.nicheId)),
            }));
            router.push("/products");
          }}
        >
          Delete product
        </button>
      </div>
    </>
  );
}

function Evidence({ b, onChange }: { b: Baseline; onChange: (p: Partial<Baseline>) => void }) {
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");
  return (
    <div className="sheet">
      <h2>Proof of demand</h2>
      <p className="lede">Links and what they showed, with the date. Two or three independent signs beat one viral video.</p>
      {b.evidence.length > 0 && (
        <ul style={{ margin: "0 0 12px", paddingLeft: 18 }}>
          {b.evidence.map((e, i) => (
            <li key={i} className="small" style={{ marginBottom: 4 }}>
              <span className="muted">{e.seenOn}</span> {e.url ? <a className="link" href={e.url} target="_blank" rel="noreferrer">{e.note || e.url}</a> : e.note}{" "}
              <button className="link small" onClick={() => onChange({ evidence: b.evidence.filter((_, j) => j !== i) })}>remove</button>
            </li>
          ))}
        </ul>
      )}
      <div className="grid-2">
        <Field label="Link"><input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" /></Field>
        <Field label="What it shows"><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="8 stores selling it, top listing 2k reviews" /></Field>
      </div>
      <button
        className="btn line small"
        style={{ marginTop: 10 }}
        disabled={!url && !note}
        onClick={() => {
          onChange({ evidence: [...b.evidence, { url: url.trim(), note: note.trim(), seenOn: todayIso() }] });
          setUrl("");
          setNote("");
        }}
      >
        Add proof
      </button>
    </div>
  );
}

type Idea = z.infer<typeof NicheIdeas>["niches"][number];

function AddNiche({ baseline, existing }: { baseline: Baseline; existing: Niche[] }) {
  const [f, setF] = useState({ name: "", audience: "", pain: "", customization: "", price: "", kinds: [] as CustomKind[] });
  const [ai, setAi] = useState<{ enabled: boolean } | null>(null);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => {
    aiStatus().then(setAi);
  }, []);
  const flags = guardText(`${f.name} ${f.customization}`);

  const add = (n: Omit<Niche, "id" | "baselineId" | "stage" | "chosenQuoteId" | "saturation" | "shopifyMatch" | "decisions" | "createdAt"> & { shopifyMatch?: string }) => {
    const niche: Niche = { id: uid(), baselineId: baseline.id, stage: "idea", chosenQuoteId: null, saturation: null, shopifyMatch: n.shopifyMatch ?? "", decisions: [], createdAt: nowIso(), ...n };
    update((w) => ({ ...w, niches: [...w.niches, niche] }));
  };

  return (
    <div className="sheet" style={{ marginTop: 14 }}>
      <h2>Add a niche version</h2>
      <p className="lede">Who is the generic version failing? Pick a group with a specific, physical problem you can fix with a change to the product.</p>
      <details className="fold" style={{ marginBottom: 12 }}>
        <summary>Six ways to find a niche</summary>
        <ul className="small" style={{ margin: "6px 0 0", paddingLeft: 18 }}>
          {LENSES.map((l) => <li key={l.lens}><b>{l.lens}:</b> {l.ask}</li>)}
        </ul>
      </details>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!f.name.trim()) return;
          add({ name: f.name.trim(), audience: f.audience.trim() || f.name.trim().toLowerCase(), pain: f.pain.trim(), customization: f.customization.trim(), kinds: f.kinds, price: toNum(f.price) });
          setF({ name: "", audience: "", pain: "", customization: "", price: "", kinds: [] });
        }}
      >
        <div className="grid-2">
          <Field label="Niche"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Film photographers" required /></Field>
          <Field label="Who exactly (plural)"><input value={f.audience} onChange={(e) => setF({ ...f, audience: e.target.value })} placeholder="film photographers" /></Field>
          <Field label="Their problem"><input value={f.pain} onChange={(e) => setF({ ...f, pain: e.target.value })} placeholder="loose 35mm rolls rattling in the bag" /></Field>
          <Field label="What you'd change"><input value={f.customization} onChange={(e) => setF({ ...f, customization: e.target.value })} placeholder="foam insert that holds 10 rolls upright" /></Field>
        </div>
        <div style={{ marginTop: 12 }}><KindPicker value={f.kinds} onChange={(k) => setF({ ...f, kinds: k })} /></div>
        <div className="grid-3" style={{ marginTop: 12 }}>
          <Field label="Planned price ($)"><input inputMode="decimal" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></Field>
        </div>
        {flags.map((x) => <div className="flag" key={x.word}>“{x.word}”: {x.why}</div>)}
        <div className="btns" style={{ marginTop: 12 }}>
          <button className="btn" type="submit">Add niche version</button>
          {ai?.enabled && (
            <button
              type="button"
              className="btn line"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setErr("");
                try {
                  const r = await askAi<{ niches: Idea[] }>({ task: "niches", product: baseline.name, whyItSells: baseline.whyItSells, existing: existing.map((n) => n.name) });
                  setIdeas(r.niches.filter((i) => guardText(`${i.name} ${i.customization}`).length === 0));
                } catch (e) {
                  setErr((e as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy ? "Thinking…" : "Suggest niches with AI"}
            </button>
          )}
        </div>
      </form>
      {err && <div className="flag">{err}</div>}
      {ideas.length > 0 && (
        <>
          <h3>AI suggestions <span className="small muted">guesses to check, not facts</span></h3>
          <div className="rows">
            {ideas.map((i, k) => (
              <div key={k}>
                <b>{i.name}</b> <span className="small muted">({i.audience})</span>
                <div className="small">Problem: {i.pain}</div>
                <div className="small">Change: {i.customization}</div>
                <div className="small muted">Why it may be open: {i.whyUnderserved} · Check with: “{i.searchToCheck}”</div>
                <button
                  className="btn line small"
                  style={{ marginTop: 6 }}
                  onClick={() => {
                    add({ name: i.name, audience: i.audience, pain: i.pain, customization: i.customization, kinds: i.kinds, price: null });
                    setIdeas(ideas.filter((_, j) => j !== k));
                  }}
                >
                  Add this one
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
