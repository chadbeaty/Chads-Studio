import Link from "next/link";
import { emailOn } from "@/lib/email";
import { STATUSES, readLeads, type Lead } from "@/lib/leads";
import { readOpens } from "@/lib/report";
import { deskReady } from "@/lib/session";
import { StoreNotConnected, getStore } from "@/lib/store";
import { SignIn } from "./SignIn";
import { signOut } from "./actions";
import { signedIn, when } from "./inside";

const VIEWS: { key: string; label: string; test: (l: Lead) => boolean }[] = [
  { key: "", label: "Everyone", test: () => true },
  { key: "form", label: "Wrote to us", test: (l) => l.origin === "form" },
  { key: "outbound", label: "We found them", test: (l) => l.origin === "outbound" },
  ...STATUSES.map((s) => ({ key: s, label: s, test: (l: Lead) => l.status === s })),
];

export default async function Desk({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  if (!(await signedIn()))
    return (
      <main id="main" className="desk wrap">
        <h1>The desk</h1>
        {deskReady() ? <SignIn /> : <p>The password for this page hasn&apos;t been set up yet. It needs ADMIN_PASSWORD (12 characters or more) and SESSION_SECRET in the site&apos;s settings.</p>}
      </main>
    );

  let data: Awaited<ReturnType<typeof readLeads>>;
  let opens: Map<string, number>;
  try {
    data = await readLeads(getStore());
    opens = new Map(await Promise.all(data.leads.filter((l) => l.token).map(async (l) => [l.id, (await readOpens(getStore(), l.token)).count] as const)));
  } catch (e) {
    console.error("The desk could not be read:", e instanceof Error ? e.message : e);
    return (
      <main id="main" className="desk wrap">
        <h1>The desk</h1>
        <p>{e instanceof StoreNotConnected ? "No storage is connected, so nothing can be saved yet." : "This couldn't be opened just now. Nothing is lost. Reload the page in a minute."}</p>
      </main>
    );
  }
  const { leads, total } = data;
  const { show = "" } = await searchParams;
  const view = VIEWS.find((v) => v.key === show) ?? VIEWS[0];
  const shown = leads.filter(view.test);
  return (
    <main id="main" className="desk wrap">
      <div className="desk-top">
        <h1>{total === 0 ? "No companies yet" : total === 1 ? "1 company" : `${total} companies`}</h1>
        <div>
          <Link className="button small" href="/desk/new">Add a company</Link>
          {total > 0 && <a className="link" href="/desk/export" download>Spreadsheet</a>}
          <form action={signOut}><button className="link">Sign out</button></form>
        </div>
      </div>
      {!emailOn() && <p className="desk-note">Email alerts are off, so check this page for new requests.</p>}
      {total === 0 && <p>Requests from the site show up here. So do the companies you add yourself.</p>}
      {total > leads.length && <p className="desk-note">Showing the newest {leads.length}. The spreadsheet has all of them.</p>}
      {total > 0 && (
        <nav className="desk-views" aria-label="Filter">
          {VIEWS.map((v) => ({ ...v, n: leads.filter(v.test).length })).filter((v) => v.n || v.key === view.key).map((v) => (
            <Link key={v.key} href={v.key ? `/desk?show=${encodeURIComponent(v.key)}` : "/desk"} aria-current={v.key === view.key ? "page" : undefined}>{v.label} <span>{v.n}</span></Link>
          ))}
        </nav>
      )}
      <ul className="companies">
        {shown.map((l) => (
          <li key={l.id} data-new={l.status === "New" || undefined}>
            <h2><Link href={`/desk/${l.id}`}>{l.company}</Link></h2>
            <p>{[l.name, l.role].filter(Boolean).join(", ") || "No contact yet"}<br /><span className="quiet">{l.sells}</span></p>
            <p><strong>{l.wantsToTalk && l.status === "Talking" ? "Wants to talk" : l.status}</strong>{l.maybeSpam && " (might be spam)"}<br /><span className="quiet">{l.token ? (opens.get(l.id) ? `Report opened ${opens.get(l.id) === 1 ? "once" : `${opens.get(l.id)} times`}` : "Report not opened yet") : l.origin === "form" ? "Wrote to us" : "We found them"}</span></p>
            <p className="quiet">{when(l.at)}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
