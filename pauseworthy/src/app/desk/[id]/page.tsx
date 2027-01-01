import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { INDUSTRIES, industryBySlug } from "@/content/industries";
import { planBySlug } from "@/content/pricing";
import { adBySlug } from "@/content/work";
import { STATUSES, personalEmail, readLead } from "@/lib/leads";
import { outreach } from "@/lib/outreach";
import { MAX_ADS, MAX_PARTS, PART, missing, readOpens } from "@/lib/report";
import { getStore } from "@/lib/store";
import { CompanyForm } from "../CompanyForm";
import { Outreach } from "../Outreach";
import { ReportBuilder } from "../ReportBuilder";
import { remove, save } from "../actions";
import { onlyInside, when } from "../inside";

export const metadata: Metadata = { title: "Company", robots: { index: false, follow: false } };

const library = (q: string) => `https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=US&q=${encodeURIComponent(q)}&search_type=keyword_unordered`;

export default async function Company({ params }: { params: Promise<{ id: string }> }) {
  await onlyInside();
  const store = getStore();
  const l = await readLead(store, (await params).id);
  if (!l) notFound();
  const opens = l.token ? await readOpens(store, l.token) : null;
  const h = await headers();
  const url = `${h.get("x-forwarded-proto")?.split(",")[0] ?? "http"}://${h.get("host")}/for/${l.token}`;
  const facts: [string, React.ReactNode][] = [
    ["Sells", l.sells],
    ["Industry", l.industry && industryBySlug(l.industry)?.name],
    ["Revenue or funding", l.facts],
    ["After", [...l.goals, l.goal].filter(Boolean).join(". ")],
    ["Ad spend a month", l.spend],
    ["Liked our ad for", l.like && adBySlug(l.like)?.title],
    ["Looking at", planBySlug(l.plan)?.name],
    ["Came from", l.source],
    ["Files", l.files.length > 0 && l.files.map((f) => <a key={f.key} href={`/desk/file?key=${encodeURIComponent(f.key)}`}>{f.name}</a>)],
  ];
  const rivals = l.competitors.split(/,|\n|;|\band\b/).map((x) => x.trim()).filter(Boolean).slice(0, 12);
  const mail = outreach(l, url);
  const start = { id: l.id, company: l.company, website: l.website, name: l.name, role: l.role, email: l.email, facts: l.facts, sells: l.sells, competitors: l.competitors, industry: l.industry ?? "" };
  return (
    <main id="main" className="desk wrap">
      <p className="crumb"><Link href="/desk">The desk</Link></p>
      <h1>{l.company}</h1>
      {l.wantsToTalk && <p className="picked">They read the report and asked to talk. {when(l.wantsToTalk)}.</p>}
      <div className="company">
        <aside>
          <p>{[l.name, l.role].filter(Boolean).join(", ") || "No contact yet"}{l.email && <><br /><a href={`mailto:${l.email}`}>{l.email}</a></>}{l.website && <><br /><a href={l.website} target="_blank" rel="noreferrer nofollow">{l.website.replace(/^https?:\/\/(www\.)?|\/$/g, "")}</a></>}</p>
          <p className="quiet">{l.origin === "form" ? "Wrote to us" : "Added by us"} {when(l.at)}{l.email && personalEmail(l.email) && ". Personal email address, so check who they are"}{l.maybeSpam && ". Might be spam"}</p>
          <dl className="lead-what">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <form action={save} className="form">
            <input type="hidden" name="id" value={l.id} />
            <p><label htmlFor="status">Where it stands</label><select id="status" name="status" defaultValue={l.status} key={l.status}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></p>
            <p><label htmlFor="notes">Notes, only for us</label><textarea id="notes" name="notes" rows={4} defaultValue={l.notes} key={l.notes} maxLength={4000} /></p>
            <button className="button line">Save</button>
          </form>
          <details><summary>Change the details</summary><CompanyForm industries={INDUSTRIES.map(({ slug, name }) => ({ slug, name }))} start={start} /></details>
          <details><summary>Delete this company</summary><form action={remove} className="form"><input type="hidden" name="id" value={l.id} /><p>This removes the record, the report and the private link for good.</p><button className="button line">Yes, delete it</button></form></details>
        </aside>
        <div>
          <section>
            <h2>The report</h2>
            <p>Look each competitor up in Meta&apos;s Ad Library. Write down what&apos;s live, when it started, and the idea behind it.</p>
            <ul className="rivals">
              {(rivals.length ? rivals : [l.company]).map((x) => <li key={x}><a href={library(x)} target="_blank" rel="noreferrer">{x} in the Ad Library</a></li>)}
            </ul>
            <ReportBuilder key={`${l.token}-${l.report.video ? 1 : 0}`} id={l.id} start={l.report} today={new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" })} toFix={missing(l.report)} live={l.token} maxAds={MAX_ADS} part={PART} maxParts={MAX_PARTS} />
          </section>
          {l.token && (
            <section>
              <h2>Send it</h2>
              <p>{opens!.count ? `Opened ${opens!.count === 1 ? "once" : `${opens!.count} times`}. Last time: ${when(opens!.last)}.` : "Nobody's opened it yet."} Anyone with the link can read it. Search engines can&apos;t find it.</p>
              <Outreach key={`${mail.subject}${mail.body}`} url={url} to={l.email} subject={mail.subject} body={mail.body} />
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
