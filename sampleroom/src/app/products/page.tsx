"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { update, useHydrated, useWorkspace, uid, nowIso, todayIso } from "@/lib/store";
import { money } from "@/lib/economics";
import { guardText } from "@/lib/guard";
import { Field, PageHead, StageDot, toNum, Empty } from "@/components/ui";
import type { Baseline } from "@/lib/types";

export default function Page() {
  return (
    <Suspense>
      <Products />
    </Suspense>
  );
}

function Products() {
  const w = useWorkspace();
  const hydrated = useHydrated();
  const params = useSearchParams();
  const [adding, setAdding] = useState(params.get("new") === "1");
  if (!hydrated) return null;
  const live = w.baselines.filter((b) => b.status !== "archived");
  const archived = w.baselines.filter((b) => b.status === "archived");

  return (
    <>
      <PageHead title="Products">
        Baselines: generic products with demand you can point to. Each one gets cut into niche versions. Use the product radar skill in Claude to find candidates, then log them here.
      </PageHead>
      <div className="btns" style={{ marginBottom: 16 }}>
        {!adding && <button className="btn chalk" onClick={() => setAdding(true)}>Add a baseline product</button>}
      </div>
      {adding && <NewBaseline onDone={() => setAdding(false)} />}

      {live.length === 0 && !adding ? (
        <Empty title="No products on the table yet">
          <p style={{ margin: 0 }}>Add one product that already sells well in its generic form.</p>
        </Empty>
      ) : (
        <div className="grid-2" style={{ marginTop: 6 }}>
          {live.map((b) => {
            const niches = w.niches.filter((n) => n.baselineId === b.id);
            return (
              <Link key={b.id} href={`/products/${b.id}`} className="tag">
                <div className="tag-title">{b.name}</div>
                <div className="tag-meta">
                  {b.category || "No category"} · generic price {money(b.typicalPrice)} · {b.status === "validated" ? "demand checked" : "still scouting"}
                </div>
                <div className="swatches">
                  {niches.length === 0 && <span className="swatch">No niche versions yet</span>}
                  {niches.map((n) => (
                    <span className="swatch" key={n.id}>
                      <StageDot stage={n.stage} /> {n.name}
                    </span>
                  ))}
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {archived.length > 0 && (
        <details className="fold chalk-text" style={{ marginTop: 22 }}>
          <summary>Archived ({archived.length})</summary>
          <ul>
            {archived.map((b) => (
              <li key={b.id}><Link href={`/products/${b.id}`}>{b.name}</Link></li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}

function NewBaseline({ onDone }: { onDone: () => void }) {
  const router = useRouter();
  const [f, setF] = useState({ name: "", category: "", whyItSells: "", typicalPrice: "", estUnitCost: "", url: "", note: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const flags = guardText(`${f.name} ${f.category}`);
  return (
    <form
      className="sheet"
      style={{ marginBottom: 18 }}
      onSubmit={(e) => {
        e.preventDefault();
        if (!f.name.trim()) return;
        const b: Baseline = {
          id: uid(),
          name: f.name.trim(),
          category: f.category.trim(),
          whyItSells: f.whyItSells.trim(),
          evidence: f.url || f.note ? [{ url: f.url.trim(), note: f.note.trim(), seenOn: todayIso() }] : [],
          typicalPrice: toNum(f.typicalPrice),
          estUnitCost: toNum(f.estUnitCost),
          status: "scouting",
          createdAt: nowIso(),
        };
        update((w) => ({ ...w, baselines: [...w.baselines, b] }));
        onDone();
        router.push(`/products/${b.id}`);
      }}
    >
      <h2>New baseline product</h2>
      <p className="lede">Plain generic name, no brand words. You&apos;ll add the niche versions next.</p>
      <div className="grid-2">
        <Field label="Product (generic name)"><input value={f.name} onChange={set("name")} placeholder="Hard-shell EVA zip case" required /></Field>
        <Field label="Category"><input value={f.category} onChange={set("category")} placeholder="Storage / organisers" /></Field>
      </div>
      {flags.length > 0 && <div className="flag">Careful: “{flags[0].word}”. {flags[0].why}</div>}
      <div style={{ marginTop: 12 }}>
        <Field label="Why it sells (what you've seen)"><textarea value={f.whyItSells} onChange={set("whyItSells")} placeholder="Steady sellers on several stores, lots of 'where did you get that' comments, cheap and light to ship." /></Field>
      </div>
      <div className="grid-2" style={{ marginTop: 12 }}>
        <Field label="Typical retail price ($)"><input inputMode="decimal" value={f.typicalPrice} onChange={set("typicalPrice")} placeholder="14.99" /></Field>
        <Field label="Rough supplier cost ($)" hint="An estimate until you have quotes"><input inputMode="decimal" value={f.estUnitCost} onChange={set("estUnitCost")} placeholder="2.40" /></Field>
        <Field label="Proof link (optional)"><input value={f.url} onChange={set("url")} placeholder="https://…" /></Field>
        <Field label="What the link shows"><input value={f.note} onChange={set("note")} placeholder="Video with 1.2M views, 300+ comments asking where to buy" /></Field>
      </div>
      <div className="btns" style={{ marginTop: 16 }}>
        <button className="btn" type="submit">Save product</button>
        <button className="btn line" type="button" onClick={onDone}>Cancel</button>
      </div>
    </form>
  );
}
