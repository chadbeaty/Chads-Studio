"use client";
import Link from "next/link";
import { useState } from "react";
import { rulesFor } from "@/tax/rules";
import { weak } from "@/vault/crypto";
import { download } from "@/ui/bits";
import { Restore } from "@/ui/Shell";
import { useStore } from "@/ui/store";

export default function Settings() {
  const s = useStore(), [old, setOld] = useState(""), [next, setNext] = useState(""), [msg, setMsg] = useState(""), [sure, setSure] = useState(""), pack = rulesFor(s.ctx.year);
  return (
    <div className="wrap grid gap-9">
      <h1>Settings</h1>
      {!s.sample && <>
        <section className="grid gap-3 justify-items-start"><h2>Back it up</h2><p>Your return lives only on this device. Clearing your browser can erase it, and an iPhone may clear a site you haven’t opened in a week. Save a backup somewhere safe. It’s locked with your passphrase.</p><p className="small soft">{s.data.backedUp ? `Last backup: ${new Date(s.data.backedUp).toLocaleString()}` : "No backup yet."}</p><button className="btn" onClick={async () => download(await s.backup(), `taxreturniq-backup-${new Date().toISOString().slice(0, 10)}.json`)}>Download a backup</button><div><p className="small">Moving to another phone or computer? Open this site there and choose “Open a backup.” Opening one here replaces what’s on this device.</p><Restore /></div></section>
        <section><h2>Change your passphrase</h2><form className="grid gap-4 mt-3" onSubmit={async (e) => { e.preventDefault(); const w = weak(next); if (w) { setMsg(w); return; } setMsg((await s.setPass(old, next)) ? "Changed. Make a new backup too." : "Your current passphrase isn’t right."); setOld(""); setNext(""); }}><div className="field"><label htmlFor="o">Current passphrase</label><input id="o" type="password" autoComplete="current-password" value={old} onChange={(e) => setOld(e.target.value)} /></div><div className="field"><label htmlFor="n">New passphrase</label><input id="n" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} /></div>{msg && <p role="status" className="font-semibold">{msg}</p>}<button className="btn justify-self-start">Change it</button></form></section>
        <section className="grid gap-3"><h2>Erase everything</h2><p>This removes every paper, answer and number from this device. Backups you downloaded stay where you put them.</p><div className="field"><label htmlFor="e">Type ERASE to confirm</label><input id="e" autoComplete="off" value={sure} onChange={(e) => setSure(e.target.value)} /></div><button className="btn justify-self-start" disabled={sure !== "ERASE"} onClick={() => void s.wipe()}>Erase my return</button></section>
      </>}
      <section><h2>About the rules</h2><p className="mt-2">Tax year {pack.taxYear}, rule set {pack.version}, last checked {pack.verified}. <Link className="underline" href="/rules">See every rule and its source</Link>. <Link className="underline" href="/privacy">How your data is kept</Link>.</p></section>
    </div>
  );
}
