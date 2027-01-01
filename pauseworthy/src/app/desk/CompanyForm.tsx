"use client";

import { useActionState } from "react";
import { saveCompany, type Answer } from "./actions";

type Props = { industries: { slug: string; name: string }[]; start?: Record<string, string> };

export function CompanyForm({ industries, start = {} }: Props) {
  const [answer, go, busy] = useActionState<Answer, FormData>(saveCompany, { errors: {}, values: start });
  const box = (name: string, label: string, hint = "", more: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <p>
      <label htmlFor={name}>{label} {hint && <small>{hint}</small>}</label>
      <input id={name} name={name} defaultValue={answer.values[name] ?? ""} aria-invalid={answer.errors[name] ? true : undefined} aria-describedby={answer.errors[name] ? `${name}-bad` : undefined} autoComplete="off" {...more} />
      {answer.errors[name] && <span className="bad" id={`${name}-bad`}>{answer.errors[name]}</span>}
    </p>
  );
  return (
    <form action={go} className="form" key={answer.saved ? "saved" : JSON.stringify(answer.values)}>
      {start.id && <input type="hidden" name="id" value={start.id} />}
      <div className="pair">{box("company", "Company", "", { required: true })}{box("website", "Website", "", { inputMode: "url" })}</div>
      <div className="pair">{box("name", "Who to write to")}{box("role", "Their job", "CMO, VP Growth")}</div>
      <div className="pair">{box("email", "Their work email", "", { inputMode: "email" })}{box("facts", "Revenue or funding", "and where you read it")}</div>
      {box("sells", "What they sell")}
      {box("competitors", "Competitors")}
      <p>
        <label htmlFor="industry">Industry</label>
        <select id="industry" name="industry" defaultValue={answer.values.industry ?? ""}>
          <option value="">Not on our list</option>
          {industries.map((i) => <option key={i.slug} value={i.slug}>{i.name}</option>)}
        </select>
      </p>
      <p><button className="button" disabled={busy}>{busy ? "Saving" : start.id ? "Save the details" : "Add them"}</button></p>
      <p role="status">{answer.saved && !busy ? "Saved." : ""}</p>
    </form>
  );
}
