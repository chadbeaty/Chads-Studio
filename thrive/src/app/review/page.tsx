import { ACTIVITIES } from "@/content/activities";
import { PILLAR_INFO } from "@/content/pillars";
import { getSource } from "@/content/sources";
import { EvidenceMark } from "@/components/Evidence";
import { sealCandidates } from "@/lib/evidence";
import { REVIEW_CHECKLIST } from "@/lib/reviewChecklist";

export const metadata = { title: "Reviewer packet", robots: { index: false } };

const fmt = (m: number) => (m < 24 ? `${m} mo` : `${Math.floor(m / 12)}y${m % 12 ? ` ${m % 12}m` : ""}`);

/** Printable packet for independent reviewers: every activity eligible for the seal, with its full content and sources. */
export default function ReviewPacket() {
  const list = sealCandidates(ACTIVITIES);
  return (
    <main className="mx-auto max-w-3xl px-6 py-10 print:px-0">
      <p className="t-meta">Thrive · for independent reviewers</p>
      <h1 className="t-display mt-1">Reviewer packet</h1>
      <p className="mt-3">
        {list.length} activities rated strong or moderate are eligible for the seal. For each one, check it against the list below, then record a decision (approved, changes requested or rejected) using the template at the end. Please declare any relationship with Thrive.
      </p>
      <ol className="mt-4 list-decimal space-y-1 pl-5">
        {REVIEW_CHECKLIST.map((c) => (
          <li key={c.id}>
            <span className="font-mono text-[0.8rem] text-lead">[{c.id}]</span> {c.text}
          </li>
        ))}
      </ol>

      {list.map((a) => (
        <article key={a.id} className="mt-10 break-inside-avoid border-t border-graphite pt-5">
          <h2 className="t-title">{a.title}</h2>
          <p className="t-meta mt-1">
            {a.id} · {PILLAR_INFO[a.pillar].name} · {fmt(a.ages[0])}–{fmt(a.ages[1])} · {a.minutes} min · {a.kind} · supervision: {a.supervision} · updated {a.updated}
          </p>
          <div className="mt-2">
            <EvidenceMark cls={a.evidence.class} size="md" />
          </div>
          <p className="mt-3"><span className="font-semibold">Skill:</span> {a.skill}</p>
          <p className="mt-1"><span className="font-semibold">Why:</span> {a.why}</p>
          <ol className="mt-2 list-decimal pl-5">
            {a.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          {a.levels && (
            <p className="mt-2 text-[0.95rem]">
              Easier: {a.levels.easier} · Harder: {a.levels.harder}
            </p>
          )}
          <p className="mt-2"><span className="font-semibold">Safety:</span> {a.safety.length ? a.safety.join(" ") : "None listed."}</p>
          <p className="mt-2"><span className="font-semibold">Evidence note:</span> {a.evidence.note}</p>
          <ul className="mt-2 list-disc pl-5 text-[0.92rem]">
            {a.evidence.sources.map((id) => {
              const s = getSource(id);
              return (
                <li key={id}>
                  {s.authors} ({s.year}). {s.title}. {s.venue}. {s.doi ? `doi:${s.doi}` : s.url} · {s.kind}
                  {s.causal ? ", can show cause" : ""}
                </li>
              );
            })}
          </ul>
        </article>
      ))}

      <section className="mt-12 border-t border-graphite pt-5">
        <h2 className="t-title">Decision template</h2>
        <pre className="mt-3 overflow-x-auto rounded-[10px] border border-rule bg-paper p-4 text-[0.8rem]">{`{
  "activityId": "…",
  "reviewer": "Full name",
  "credentials": "Degree, licence, role",
  "independence": "Any relationship with Thrive (or 'None beyond a review fee')",
  "decision": "approved | changes-requested | rejected",
  "confirmed": [${REVIEW_CHECKLIST.map((c) => `"${c.id}"`).join(", ")}],
  "notes": "…",
  "date": "YYYY-MM-DD"
}`}</pre>
      </section>
    </main>
  );
}
