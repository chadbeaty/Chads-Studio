import type { Metadata } from "next";
import Link from "next/link";
import { Rosette } from "@/ui/Guilloche";
export const metadata: Metadata = { title: "Privacy" };
const PARTS: Array<[string, string[]]> = [
  ["What we collect", ["Nothing from your return. Your papers, your answers and your Social Security number stay in your browser. The app has no server code that receives them, and no analytics.", "Our web host, Vercel, sees what any website host sees: your IP address, your browser type and which pages you opened. It never gets what you type or load."]],
  ["How it’s kept", ["Everything is encrypted on your device before it’s saved. The key comes from your passphrase. We don’t have it and can’t reset it.", "It locks itself after 15 minutes of no activity, and when you close or reload the page.", "The page is only allowed to talk to this site, so it can’t send your data somewhere else."]],
  ["What it can’t protect", ["A device with malware on it, or someone who has both your device and your passphrase.", "Files you download. The PDFs, guide and data file aren’t encrypted, so put them somewhere safe. The backup file is.", "Browser extensions that can read pages. Turn them off here if you’re not sure about one."]],
  ["Don’t lose it", ["If you clear your browser, your return goes with it. iPhones can also clear a site you haven’t opened for a week. Make a backup in Settings."]],
  ["Deleting it", ["Settings has an erase button that removes everything from the device. You can also delete the picture of a form and keep only the numbers."]],
  ["Artificial intelligence", ["None is used on your return. Your papers are read by ordinary text-reading software in your browser, and the math is plain code. Nothing you load trains anything."]],
];
export default function Privacy() {
  return (
    <>
      <header className="bar"><div className="wide"><Link className="brand" href="/"><Rosette />TaxReturn IQ</Link><Link className="link" href="/app">Open my return</Link></div></header>
      <main className="in"><div className="wrap grid gap-8"><h1>Your tax papers stay with you</h1>{PARTS.map(([t, ps]) => <section key={t}><h2>{t}</h2>{ps.map((p) => <p className="mt-2" key={p}>{p}</p>)}</section>)}<p className="small soft">This is a plain description of how the app works today. It isn’t a legal notice, and a lawyer hasn’t reviewed it. Updated December 22, 2026.</p></div></main>
    </>
  );
}
