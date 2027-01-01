import Link from "next/link";
import { PLANS, money } from "@/content/pricing";
import { CTA } from "@/content/site";
import { Bars } from "./Bars";

export function Plans({ level: H = "h3" }: { level?: "h2" | "h3" }) {
  return (
    <ul className="plans">
      {PLANS.map((p) => (
        <li key={p.slug}>
          <div className="plan-name">
            <H>{p.name}</H>
            <p>{p.forWho}</p>
          </div>
          <Bars plan={p} />
          <ul className="plan-list">{p.includes.map((x) => <li key={x}>{x}</li>)}</ul>
          <div className="plan-price">
            <p>{p.price !== null && p.from && <span>From </span>}<strong>{p.price === null ? "Priced with you" : money(p.price)}</strong>{p.price !== null && p.monthly && <span> a month</span>}</p>
            <p>{p.terms}</p>
            <Link href={`${CTA.primary.href}?plan=${p.slug}`} className="button line" data-track={`plan-${p.slug}`}>{p.slug === "audit" ? "Ask about an audit" : p.slug === "pilot" ? "Ask about a pilot" : p.slug === "monthly" ? "Ask about monthly" : "Talk to us"}</Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
