import Link from "next/link";
import { PLANS, money, perAd, revisionsText } from "@/content/pricing";

/** Each bar is one finished ad, set in pairs like the pause sign. */
function Bars({ n }: { n: number }) {
  return (
    <div className="bars" role="img" aria-label={`${n} ads`}>
      {Array.from({ length: Math.ceil(n / 2) }, (_, i) => (
        <span key={i}><i />{i * 2 + 1 < n && <i />}</span>
      ))}
    </div>
  );
}

export function Plans({ level: H = "h3" }: { level?: "h2" | "h3" }) {
  return (
    <ul className="plans">
      {PLANS.map((p) => (
        <li key={p.slug}>
          <div className="plan-name">
            <H>{p.name}</H>
            <p>{p.forWho}</p>
          </div>
          <div className="plan-count">
            <p><strong>{p.ads} UGC-style video ads</strong>{p.monthly ? " a month" : ", one time"}</p>
            <Bars n={p.ads} />
          </div>
          <ul className="plan-list">
            {[...p.includes, revisionsText(p)].map((x) => <li key={x}>{x}</li>)}
          </ul>
          <div className="plan-price">
            <p><strong>{money(p.price)}</strong>{p.monthly && <span> a month</span>}</p>
            <p>About {money(perAd(p))} an ad</p>
            <Link href={`/free-ad-concepts?plan=${p.slug}`} className="button line" data-track={`plan-${p.slug}`}>Start with {p.name}</Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
