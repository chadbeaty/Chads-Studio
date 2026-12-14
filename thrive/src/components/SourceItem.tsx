import type { Source } from "@/content/types";

const KIND: Record<Source["kind"], string> = {
  guidance: "Guidance",
  "meta-analysis": "Meta-analysis",
  review: "Review",
  rct: "Controlled trial",
  experiment: "Experiment",
  longitudinal: "Long-term study",
  report: "Report",
};

/** One reference, with an honest line on what kind of evidence it is. */
export function SourceItem({ source: s }: { source: Source }) {
  return (
    <li id={s.id} className="scroll-mt-20">
      <details className="group rounded-[10px] border border-rule bg-paper">
        <summary className="flex cursor-pointer list-none items-start gap-3 p-3.5">
          <span className="min-w-0 flex-1">
            <span className="block text-[0.97rem] leading-snug font-medium">{s.title}</span>
            <span className="t-meta mt-0.5 block">
              {s.authors.split(";")[0]} · {s.year} · {s.venue}
            </span>
            <span className="mt-1.5 flex flex-wrap gap-1.5 text-[0.75rem]">
              <span className="rounded-full border border-rule px-2 py-0.5">{KIND[s.kind]}</span>
              <span className="rounded-full border border-rule px-2 py-0.5">
                {s.kind === "guidance" || s.kind === "report" ? "Expert guidance" : s.causal ? "Can show cause and effect" : "Shows a link, not proof of cause"}
              </span>
            </span>
          </span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mt-1 shrink-0 text-dust transition-transform group-open:rotate-180" aria-hidden>
            <path d="M6 9l6 6 6-6" />
          </svg>
        </summary>
        <div className="border-t border-rule-soft px-3.5 pt-3 pb-3.5 text-[0.95rem]">
          <p>
            <span className="font-semibold">What they did: </span>
            {s.design}
          </p>
          <p className="mt-2">
            <span className="font-semibold">What they found: </span>
            {s.finding}
          </p>
          <p className="t-meta mt-3">
            {s.authors} ({s.year}). {s.title}. {s.venue}.{" "}
            <a href={s.url} target="_blank" rel="noreferrer" className="break-all underline underline-offset-2">
              {s.doi ? `doi:${s.doi}` : s.url.replace(/^https:\/\//, "")}
            </a>
          </p>
          <p className="t-meta mt-1">Reference checked {s.checked}.</p>
        </div>
      </details>
    </li>
  );
}
