import { SITE } from "@/content/site";
import { asBoard, type Report } from "@/lib/report";
import { Board } from "./Board";
import { Mark } from "./Mark";

const owners = (name: string) => name + (/s$/i.test(name) ? "’" : "’s");
const longDay = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" });

/** The private competitor report. The desk's preview and the shared link both use this, so they always match. */
export function ReportView({ company, report: r, video, children }: { company: string; report: Report; video: string; children: React.ReactNode }) {
  const board = asBoard(r);
  return (
    <>
      <header className="top report-top">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- leaving the private page is a full page load on purpose */}
        <a href="/" className="logo" aria-label={`${SITE.name}, home`}><Mark />{SITE.name}</a>
        <p>Private report for {company}</p>
      </header>
      <main id="main" className="report">
        <section className="wrap">
          <h1>What {owners(company)} competitors keep running</h1>
          {r.intro && <p className="report-intro">{r.intro}</p>}
        </section>
        {board.length > 0 && (
          <section className="report-board">
            <div className="wrap">
              <Board board={board} title={`Live ads, checked by hand on ${longDay(r.checked)}`} note="How long an ad has been up is public. What it earns isn't. A long run tells us a brand has stuck with it, not that it's making money." />
            </div>
          </section>
        )}
        {(r.seen.length > 0 || r.gap) && (
          <section className="wrap two">
            {r.seen.length > 0 && <div><h2>What we noticed</h2><ul>{r.seen.map((x) => <li key={x}>{x}</li>)}</ul></div>}
            {r.gap && <div><h2>The gap</h2><p className="gap">{r.gap}</p></div>}
          </section>
        )}
        {r.ideas.length > 0 && (
          <section className="wrap">
            <h2>{r.ideas.length === 3 ? "Three ideas" : "Ideas"} for {company}</h2>
            <ol className="report-ideas">
              {r.ideas.map((x, n) => (
                <li key={n}>
                  <q>{x.opening}</q>
                  <dl>
                    {x.shot && <div><dt>The shot</dt><dd>{x.shot}</dd></div>}
                    {x.ask && <div><dt>The ask</dt><dd>{x.ask}</dd></div>}
                    {x.why && <div><dt>Why it could work</dt><dd>{x.why}</dd></div>}
                  </dl>
                </li>
              ))}
            </ol>
            <p className="quiet">These are concepts we wrote for you. They haven&apos;t run, and we can&apos;t promise how they&apos;d do.</p>
          </section>
        )}
        {r.video && (
          <section className="wrap report-video">
            <div>
              <h2>A sample we made for you</h2>
              <p>A concept, made on our own to show the idea. {company} didn&apos;t order it, and it hasn&apos;t run.</p>
              {r.videoNote && <p>{r.videoNote}</p>}
            </div>
            <video src={video} controls playsInline preload="metadata" aria-label={`Sample ad for ${company}`} />
          </section>
        )}
        <section className="closer">
          <div className="wrap">
            <h2>Want to see these made?</h2>
            <div>{children}</div>
          </div>
        </section>
      </main>
    </>
  );
}
