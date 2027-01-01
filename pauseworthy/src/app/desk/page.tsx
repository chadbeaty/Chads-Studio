import { cookies } from "next/headers";
import { industryBySlug } from "@/content/industries";
import { PLANS } from "@/content/pricing";
import { adBySlug } from "@/content/work";
import { emailOn } from "@/lib/email";
import { STATUSES, readLeads } from "@/lib/leads";
import { COOKIE, deskReady, sessionOk } from "@/lib/session";
import { StoreNotConnected, getStore } from "@/lib/store";
import { SignIn } from "./SignIn";
import { remove, save, signOut } from "./actions";

const when = (iso: string) => new Date(iso).toLocaleString("en-US", { timeZone: "America/Chicago", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export default async function Desk() {
  const inside = sessionOk((await cookies()).get(COOKIE)?.value);
  if (!inside)
    return (
      <>
        <h1>Leads</h1>
        {deskReady() ? <SignIn /> : <p>The password for this page hasn&apos;t been set up yet. It needs ADMIN_PASSWORD (12 characters or more) and SESSION_SECRET in the site&apos;s settings.</p>}
      </>
    );

  let data: Awaited<ReturnType<typeof readLeads>>;
  try {
    data = await readLeads(getStore());
  } catch (e) {
    console.error("Leads could not be read:", e instanceof Error ? e.message : e);
    return (
      <>
        <h1>Leads</h1>
        <p>{e instanceof StoreNotConnected ? "No storage is connected, so the form can't save anything yet." : "The leads couldn't be opened just now. Nothing is lost. Reload the page in a minute."}</p>
      </>
    );
  }
  const { leads, total } = data;
  return (
    <>
      <div className="desk-top">
        <h1>{total === 0 ? "No leads yet" : total === 1 ? "1 lead" : `${total} leads`}</h1>
        <div>
          {total > 0 && <a className="button line" href="/desk/export" download>Download as a spreadsheet</a>}
          <form action={signOut}><button className="link">Sign out</button></form>
        </div>
      </div>
      {!emailOn() && <p className="desk-note">Email alerts are off, so check this page for new ones.</p>}
      {total === 0 && <p>When someone sends the form, it shows up here.</p>}
      {total > leads.length && <p className="desk-note">Showing the newest {leads.length}. The spreadsheet has all of them.</p>}
      <ul className="leads">
        {leads.map((l) => (
          <li key={l.id} data-new={l.status === "New" || undefined}>
            <div className="lead-who">
              <h2>{l.company}</h2>
              <p>{l.name}<br /><a href={`mailto:${l.email}`}>{l.email}</a></p>
              {l.website && <p><a href={l.website} target="_blank" rel="noreferrer nofollow">{l.website.replace(/^https?:\/\/(www\.)?|\/$/g, "")}</a></p>}
              <p className="quiet">{when(l.at)}{l.maybeSpam && <><br /><strong>Might be spam</strong></>}</p>
            </div>
            <dl className="lead-what">
              <div><dt>Sells</dt><dd>{l.sells} <span className="quiet">({industryBySlug(l.industry)?.name ?? "Something else"})</span></dd></div>
              {l.goal && <div><dt>Wants to advertise</dt><dd>{l.goal}</dd></div>}
              {l.reference && <div><dt>Likes this video</dt><dd><a href={l.reference} target="_blank" rel="noreferrer nofollow">{l.reference}</a></dd></div>}
              {l.like && <div><dt>Liked our ad</dt><dd>{adBySlug(l.like)?.title ?? l.like}</dd></div>}
              {l.plan && <div><dt>Looking at</dt><dd>{PLANS.find((p) => p.slug === l.plan)?.name ?? l.plan}</dd></div>}
              {l.source && <div><dt>Came from</dt><dd>{l.source}</dd></div>}
              {l.files.length > 0 && <div><dt>Files</dt><dd>{l.files.map((f) => <a key={f.key} href={`/desk/file?key=${encodeURIComponent(f.key)}`}>{f.name}</a>)}</dd></div>}
            </dl>
            <div className="lead-do">
              <form action={save} className="form">
                <input type="hidden" name="id" value={l.id} />
                <p><label htmlFor={`s-${l.id}`}>Status</label><select id={`s-${l.id}`} name="status" defaultValue={l.status} key={l.status}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></p>
                <p><label htmlFor={`n-${l.id}`}>Notes</label><textarea id={`n-${l.id}`} name="notes" rows={2} defaultValue={l.notes} key={l.notes} maxLength={4000} /></p>
                <button className="button line">Save</button>
              </form>
              <details>
                <summary>Delete this lead</summary>
                <form action={remove}><input type="hidden" name="id" value={l.id} /><p>This removes it and its files for good.</p><button className="button line">Yes, delete it</button></form>
              </details>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
