"use client";

import { useEffect, useState } from "react";
import { setWorkspace, update, useHydrated, useWorkspace, normalize, todayIso } from "@/lib/store";
import { aiStatus, getPasscode, setPasscode } from "@/lib/ai-client";
import { sampleWorkspace } from "@/lib/sample";
import { describeAdded, mergeWorkspace, packPath } from "@/lib/merge";
import { DEFAULT_SETTINGS, emptyWorkspace, type Settings } from "@/lib/types";
import { Field, PageHead } from "@/components/ui";
import Link from "next/link";

type Pack = { path: string; title: string; note: string; data: unknown; products: number; versions: number };

const FIELDS: { key: keyof Settings; label: string; hint?: string; group: "daily" | "money" | "rules" }[] = [
  { key: "conceptsPerDay", label: "Video concepts per account per day", hint: "5–10", group: "daily" },
  { key: "paymentPct", label: "Card fee (%)", hint: "Shopify Payments basic: 2.9", group: "money" },
  { key: "paymentFixed", label: "Card fee per order ($)", group: "money" },
  { key: "refundReservePct", label: "Refund reserve (% of price)", group: "money" },
  { key: "monthlyFixed", label: "Monthly tools ($)", hint: "Shopify plan, apps, domains", group: "money" },
  { key: "minVideosToJudge", label: "Videos before judging", group: "rules" },
  { key: "minViewsToJudge", label: "Views before judging", group: "rules" },
  { key: "minClickRatePct", label: "Lowest OK click rate (%)", hint: "link clicks ÷ views", group: "rules" },
  { key: "minSessionsToJudgePage", label: "Store visits before judging the page", group: "rules" },
  { key: "minConversionPct", label: "Lowest OK conversion (%)", hint: "orders ÷ store visits", group: "rules" },
  { key: "minUnitProfit", label: "Lowest OK profit per unit ($)", group: "rules" },
  { key: "minMarginPct", label: "Lowest OK margin (%)", group: "rules" },
  { key: "scaleOrders14d", label: "Orders in 14 days to scale", group: "rules" },
  { key: "killVideos", label: "Stop after this many videos…", group: "rules" },
  { key: "killViews", label: "…and this many views with under 3 orders", group: "rules" },
];

export default function SettingsPage() {
  const w = useWorkspace();
  const hydrated = useHydrated();
  const [ai, setAi] = useState<{ enabled: boolean; model: string | null } | null>(null);
  const [pass, setPass] = useState(() => getPasscode());
  const [msg, setMsg] = useState("");
  const [pack, setPack] = useState<Pack | null>(null);
  const [packMsg, setPackMsg] = useState("");
  useEffect(() => { aiStatus().then(setAi); }, []);
  useEffect(() => {
    const path = packPath(new URLSearchParams(window.location.search).get("add"));
    if (!path) return;
    fetch(path)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((data: { title?: string; note?: string; baselines?: unknown[]; niches?: unknown[] }) =>
        setPack({ path, title: data.title ?? "Research picks", note: data.note ?? "", data, products: data.baselines?.length ?? 0, versions: data.niches?.length ?? 0 }))
      .catch(() => setPackMsg("That set of products couldn't be found."));
  }, []);
  if (!hydrated) return null;
  const addData = (data: unknown): string => {
    const r = mergeWorkspace(w, data);
    setWorkspace(r.next);
    return `Added ${describeAdded(r.added)}.${r.clearedExample ? " The example data was cleared first." : ""}`;
  };
  const s = w.settings;
  const setS = (k: keyof Settings, v: string) => {
    const n = Number(v);
    if (Number.isFinite(n) && v.trim() !== "") update((x) => ({ ...x, settings: { ...x.settings, [k]: k === "conceptsPerDay" ? Math.min(10, Math.max(1, Math.round(n))) : n } }));
  };
  const group = (g: (typeof FIELDS)[number]["group"]) => (
    <div className="grid-3">
      {FIELDS.filter((f) => f.group === g).map((f) => (
        <Field key={f.key} label={f.label} hint={f.hint}>
          <input inputMode="decimal" defaultValue={String(s[f.key])} key={`${f.key}-${s[f.key]}`} onBlur={(e) => setS(f.key, e.target.value)} />
        </Field>
      ))}
    </div>
  );

  return (
    <>
      <PageHead title="Settings">Fees, the rules behind each verdict, AI, and your backup.</PageHead>

      {(pack || packMsg) && (
        <div className="sheet" id="add-pack">
          <h2>{pack ? pack.title : "Add products"}</h2>
          {pack && !packMsg && (
            <>
              <p className="lede">{pack.note}</p>
              <p className="small muted">{pack.products} products and {pack.versions} niche versions will be added to what&apos;s already here. Nothing gets replaced{w.sample ? ", but the example data is cleared first" : ""}.</p>
              <div className="btns">
                <button className="btn" onClick={() => setPackMsg(addData(pack.data))}>Add to my workspace</button>
              </div>
            </>
          )}
          {packMsg && (
            <>
              <div className="note">{packMsg}</div>
              {pack && <div className="btns" style={{ marginTop: 12 }}><Link className="btn" href="/products">See the products</Link></div>}
            </>
          )}
        </div>
      )}

      <div className="sheet">
        <h2>Daily output</h2>
        {group("daily")}
        <h3>Money</h3>
        {group("money")}
        <h3>Verdict rules</h3>
        <p className="small muted" style={{ marginTop: 0 }}>Starting points, not laws. Tighten them once you know your own numbers.</p>
        {group("rules")}
        <button className="btn line small" style={{ marginTop: 12 }} onClick={() => update((x) => ({ ...x, settings: { ...DEFAULT_SETTINGS } }))}>Reset to defaults</button>
      </div>

      <div className="sheet">
        <h2>AI helper</h2>
        {ai === null ? <p className="muted">Checking…</p> : ai.enabled ? (
          <>
            <p className="lede">On ({ai.model}). Used only when you press an AI button: niche ideas, extra video concepts, and polishing supplier messages with a Chinese version.</p>
            <Field label="Passcode" hint="Set by whoever deployed the app (AI_PASSCODE). Saved in this browser.">
              <input type="password" value={pass} onChange={(e) => { setPass(e.target.value); setPasscode(e.target.value); }} />
            </Field>
          </>
        ) : (
          <p className="lede" style={{ margin: 0 }}>Off. Everything works without it: concepts, niche prompts and supplier messages come from the built-in library. To switch it on, the host needs ANTHROPIC_API_KEY and AI_PASSCODE set (see the README).</p>
        )}
      </div>

      <div className="sheet">
        <h2>Backup</h2>
        <p className="lede">Your workspace lives in this browser only. Download a backup often, and load it on another device to carry on there.</p>
        <div className="btns">
          <button className="btn" onClick={() => {
            const blob = new Blob([JSON.stringify(w, null, 2)], { type: "application/json" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = `sample-room-backup-${todayIso()}.json`;
            a.click();
            URL.revokeObjectURL(a.href);
          }}>Download backup</button>
          <label className="btn line" style={{ cursor: "pointer" }}>
            Load backup
            <input type="file" accept="application/json,.json" className="sr-only" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                const next = normalize(JSON.parse(await file.text()));
                if (!confirm(`Replace everything here with this backup (${next.baselines.length} products, ${next.niches.length} versions, ${next.orders.length} orders)?`)) return;
                setWorkspace(next);
                setMsg("Backup loaded.");
              } catch (err) {
                setMsg((err as Error).message || "That file couldn't be read.");
              }
              e.target.value = "";
            }} />
          </label>
        </div>
        {msg && <div className="note">{msg}</div>}
        <h3>Add from a file</h3>
        <p className="small muted" style={{ marginTop: 0 }}>Adds the products, versions and suppliers in a file to what&apos;s here, without replacing anything. Things already here are skipped.</p>
        <div className="btns">
          <label className="btn line" style={{ cursor: "pointer" }}>
            Add from a file
            <input type="file" accept="application/json,.json" className="sr-only" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                setMsg(addData(JSON.parse(await file.text())));
              } catch (err) {
                setMsg((err as Error).message || "That file couldn't be read.");
              }
              e.target.value = "";
            }} />
          </label>
        </div>
        <h3>Start over</h3>
        <div className="btns">
          <button className="btn line small" onClick={() => confirm("Replace everything with the example workspace?") && setWorkspace(sampleWorkspace(todayIso()))}>Load example data</button>
          <button className="btn danger small" onClick={() => confirm("Erase everything in this browser? Download a backup first if you need it.") && setWorkspace(emptyWorkspace())}>Erase everything</button>
        </div>
      </div>
    </>
  );
}
