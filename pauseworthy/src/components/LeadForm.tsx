"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { GOALS, SPENDS } from "@/content/form";
import { industryBySlug } from "@/content/industries";
import { planBySlug } from "@/content/pricing";
import { adBySlug } from "@/content/work";

type Errors = Record<string, string>;
const track = (name: string) => (window as unknown as { pwTrack?: (n: string) => void }).pwTrack?.(name);

export function LeadForm() {
  const form = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState({ like: "", plan: "", industry: "" });
  const last = useRef("");
  const sent = useRef(false);

  useEffect(() => {
    // The page itself is the same for everyone; what someone tapped to get here arrives in the address.
    const q = new URLSearchParams(location.search);
    const f = form.current!;
    (f.elements.namedItem("source") as HTMLInputElement).value = sessionStorage.getItem("pw:came") ?? "";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from the address, after the static page loads
    setPicked({ like: adBySlug(q.get("like") ?? "")?.slug ?? "", plan: planBySlug(q.get("plan") ?? "")?.slug ?? "", industry: industryBySlug(q.get("industry") ?? adBySlug(q.get("like") ?? "")?.industrySlug ?? "")?.slug ?? "" });
    const left = () => {
      if (document.visibilityState === "hidden" && last.current && !sent.current) track(`form-left-at-${last.current}`);
    };
    document.addEventListener("visibilitychange", left);
    return () => document.removeEventListener("visibilitychange", left);
  }, []);

  const showErrors = (found: Errors) => {
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) (form.current!.elements.namedItem(first) as HTMLElement | null)?.focus();
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setProblem("");
    setErrors({});
    try {
      const data = new FormData(e.currentTarget);
      const res = await fetch("/api/leads", { method: "POST", body: data, headers: { Accept: "application/json" } });
      const reply = (await res.json().catch(() => ({}))) as { errors?: Errors; problem?: string };
      if (res.ok) {
        sent.current = true;
        router.push("/free-competitor-ad-analysis/sent");
        return;
      }
      if (reply.errors) showErrors(reply.errors);
      else setProblem(reply.problem ?? "That didn't send. Nothing you typed is lost. Give it another try.");
    } catch {
      setProblem("That didn't send. Check your connection and try again. Nothing you typed is lost.");
    } finally {
      if (!sent.current) setBusy(false);
    }
  }

  const note = (name: string) => (errors[name] ? <span className="bad" id={`${name}-bad`}>{errors[name]}</span> : null);
  const bits = (name: string) => ({ name, id: name, "aria-invalid": errors[name] ? true : undefined, "aria-describedby": errors[name] ? `${name}-bad` : undefined });
  const like = adBySlug(picked.like);
  const plan = planBySlug(picked.plan);

  return (
    <form
      ref={form}
      className="form"
      action="/api/leads"
      method="post"
      onSubmit={submit}
      onFocus={(e) => {
        const name = (e.target as unknown as HTMLInputElement).name;
        if (!name) return;
        if (!last.current) track("form-start");
        last.current = name;
      }}
    >
      {(like || plan) && (
        <p className="picked">
          {like && <>You liked the <strong>{like.title.toLowerCase()}</strong> ad. We&apos;ll keep that in mind.</>}
          {plan && <>You&apos;re looking at <strong>{plan.name}</strong>. The analysis comes first, so you can decide with something in your hands.</>}
        </p>
      )}
      <div className="pair">
        <p><label htmlFor="name">Your name</label><input {...bits("name")} autoComplete="name" required maxLength={100} />{note("name")}</p>
        <p><label htmlFor="email">Work email</label><input {...bits("email")} type="email" autoComplete="email" inputMode="email" required maxLength={200} />{note("email")}</p>
      </div>
      <div className="pair">
        <p><label htmlFor="company">Company</label><input {...bits("company")} autoComplete="organization" required maxLength={120} />{note("company")}</p>
        <p><label htmlFor="website">Company website</label><input {...bits("website")} inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false} required maxLength={300} />{note("website")}</p>
      </div>
      <p><label htmlFor="sells">What product or service should the ads sell?</label><input {...bits("sells")} required maxLength={300} />{note("sells")}</p>
      <p><label htmlFor="competitors">Competitors you watch <small>optional. We&apos;ll find the rest</small></label><input {...bits("competitors")} maxLength={600} />{note("competitors")}</p>
      <fieldset className="goals">
        <legend>What are you after? <small>pick any</small></legend>
        <div>{GOALS.map((g) => <label key={g}><input type="checkbox" name="goals" value={g} /><span>{g}</span></label>)}</div>
      </fieldset>
      <p>
        <label htmlFor="spend">Ad spend a month <small>optional. A rough number is fine</small></label>
        <select {...bits("spend")} defaultValue="">
          <option value="">Rather not say</option>
          {SPENDS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </p>
      <p><label htmlFor="goal">Anything else we should know? <small>optional</small></label><textarea {...bits("goal")} rows={3} maxLength={1500} />{note("goal")}</p>
      <p className="fax" aria-hidden="true"><label htmlFor="fax">Leave this one empty</label><input id="fax" name="fax" tabIndex={-1} autoComplete="off" /></p>
      <input type="hidden" name="like" value={picked.like} />
      <input type="hidden" name="plan" value={picked.plan} />
      <input type="hidden" name="industry" value={picked.industry} />
      <input type="hidden" name="source" />
      <div className="send">
        <button className="button" disabled={busy}>{busy ? "Sending" : "Request my free analysis"}</button>
        <p>Free. No card, and no call unless you want one. <a href="/privacy">What we do with this</a></p>
      </div>
      <p className="problem" role="alert">{problem || (Object.keys(errors).length ? "A couple of things need fixing above." : "")}</p>
    </form>
  );
}
