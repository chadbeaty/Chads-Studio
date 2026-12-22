"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { weak } from "@/vault/crypto";
import { download } from "./bits";
import { Rosette } from "./Guilloche";
import { newRecoveryKey, useStore } from "./store";

const TABS = [["/app", "Return"], ["/app/documents", "Papers"], ["/app/savings", "Savings"], ["/app/forms", "Forms"], ["/app/guide", "Guide"]] as const;
export function Shell({ children }: { children: ReactNode }) {
  const s = useStore(), path = usePathname(), on = (h: string) => (h === "/app" ? path === "/app" || path.startsWith("/app/questions") : path.startsWith(h)) || undefined;
  const open = s.phase === "open";
  return (
    <>
      <header className="bar"><div className="wide">
        <Link href={open ? "/app" : "/"} className="brand"><Rosette />TaxReturn IQ</Link>
        {open && <nav className="tabs" aria-label="Main">{TABS.map(([h, l]) => <Link key={h} href={h} aria-current={on(h) ? "page" : undefined}>{l}</Link>)}</nav>}
        {open && <span className="flex gap-4 small"><Link href="/app/settings" className="link">Settings</Link>{!s.sample && <button className="link" onClick={s.lock}>Lock</button>}</span>}
      </div></header>
      {open && s.sample && <div className="bg-[var(--peach)]"><div className="wide py-2 small flex flex-wrap items-center justify-between gap-x-4"><span>You’re looking at a made-up person. Nothing here is saved.</span><button className="link" onClick={s.lock}>Start my own</button></div></div>}
      <main className="in">
        {s.problem && <div className="wrap mb-5"><div className="note" role="alert"><p>{s.problem}</p><button className="link small" onClick={s.clearProblem}>OK</button></div></div>}
        {s.phase === "loading" ? <p className="wrap soft">Opening…</p> : s.phase === "new" ? <Begin /> : s.phase === "locked" ? <Unlock /> : children}
      </main>
    </>
  );
}

function Begin() {
  const s = useStore(), [pass, setPass] = useState(""), [again, setAgain] = useState(""), [rec] = useState(newRecoveryKey), [step, setStep] = useState(1), [kept, setKept] = useState(false), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  if (step === 2) return (
    <div className="wrap grid gap-5">
      <h1>Save your recovery key</h1>
      <p>If you forget your passphrase, this is the only other way in. We don’t have a copy, so we can’t reset it for you.</p>
      <p className="note calm font-[family-name:var(--display)] text-xl break-all" data-testid="recovery">{rec}</p>
      <div className="flex flex-wrap gap-3"><button className="btn plain small" onClick={() => { download(`TaxReturn IQ recovery key\n\n${rec}\n\nKeep this somewhere safe, away from the device your return is on.\n`, "taxreturniq-recovery-key.txt", "text/plain"); }}>Download it</button><button className="btn plain small" onClick={() => void navigator.clipboard?.writeText(rec)}>Copy it</button></div>
      <label className="pick"><input type="checkbox" checked={kept} onChange={(e) => setKept(e.target.checked)} />I saved it somewhere safe</label>
      <button className="btn" disabled={!kept || busy} onClick={async () => { setBusy(true); await s.create(pass, rec); setBusy(false); }}>{busy ? "Locking it up…" : "Start my return"}</button>
    </div>
  );
  return (
    <div className="wrap grid gap-5">
      <h1>Start your 2025 return</h1>
      <p>Your papers and numbers stay on this device, locked with a passphrase you pick. We never see them.</p>
      <form className="grid gap-5" onSubmit={(e) => { e.preventDefault(); const w = weak(pass) ?? (pass !== again ? "Those two don’t match." : ""); setErr(w); if (!w) setStep(2); }}>
        <div className="field"><label htmlFor="p1">Pick a passphrase</label><p className="help">Four random words work well.</p><input id="p1" type="password" autoComplete="new-password" value={pass} onChange={(e) => setPass(e.target.value)} /></div>
        <div className="field"><label htmlFor="p2">Type it again</label><input id="p2" type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} /></div>
        {err && <p className="bad" role="alert">{err}</p>}
        <button className="btn">Continue</button>
      </form>
      <div className="flex flex-wrap gap-x-6"><button className="link" onClick={() => void s.startSample()}>Try it with a made-up W-2</button><Restore /></div>
    </div>
  );
}
export function Restore() {
  const s = useStore(), [err, setErr] = useState<string | null>(null);
  return <div><label className="link">Open a backup<input type="file" accept=".json,application/json" className="vh" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) setErr(await s.restore(f)); }} /></label>{err && <p className="bad" role="alert">{err}</p>}</div>;
}
function Unlock() {
  const s = useStore(), [v, setV] = useState(""), [next, setNext] = useState(""), [how, setHow] = useState<"pass" | "recovery">("pass"), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [erase, setErase] = useState(false);
  return (
    <div className="wrap grid gap-5">
      <h1>Unlock your return</h1>
      {s.wasLocked && <p>We locked it after 15 minutes of nothing happening.</p>}
      <form className="grid gap-5" onSubmit={async (e) => { e.preventDefault(); if (how === "recovery") { const w = weak(next); if (w) { setErr(w); return; } } setBusy(true); setErr(""); const ok = await s.unlock(v, how, how === "recovery" ? next : undefined); setBusy(false); if (!ok) setErr(how === "pass" ? "That passphrase doesn’t open it." : "That recovery key doesn’t open it."); }}>
        <div className="field"><label htmlFor="u1">{how === "pass" ? "Passphrase" : "Recovery key"}</label><input id="u1" type={how === "pass" ? "password" : "text"} autoComplete={how === "pass" ? "current-password" : "off"} value={v} onChange={(e) => setV(e.target.value)} /></div>
        {how === "recovery" && <div className="field"><label htmlFor="u2">New passphrase</label><input id="u2" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} /></div>}
        {err && <p className="bad" role="alert">{err}</p>}
        <button className="btn" disabled={busy}>{busy ? "Checking…" : "Unlock"}</button>
      </form>
      <div className="flex flex-wrap gap-x-6"><button className="link" onClick={() => { setHow(how === "pass" ? "recovery" : "pass"); setV(""); setErr(""); }}>{how === "pass" ? "I forgot it" : "Use my passphrase"}</button><button className="link" onClick={() => setErase(true)}>Erase and start over</button></div>
      {erase && <div className="note"><p>This erases every paper and number on this device. There’s no undo.</p><div className="flex gap-4 mt-2"><button className="btn small" onClick={() => void s.wipe()}>Erase everything</button><button className="link" onClick={() => setErase(false)}>Keep it</button></div></div>}
    </div>
  );
}
