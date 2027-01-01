import { adsIn, type Plan } from "@/content/pricing";

/** One bar is one finished ad. Bars that touch share an idea and differ in the opening. */
export function Bars({ plan }: { plan: Plan }) {
  const ads = adsIn(plan);
  if (!ads) return <p className="plan-ads"><strong>No ads in this one.</strong> Just the answer to what to make.</p>;
  return (
    <div className="plan-ads">
      <p><strong>{ads} finished ads{plan.monthly ? " a month" : ""}.</strong> {plan.concepts} ideas, {plan.versions} openings each.</p>
      <div className="bars" aria-hidden="true">
        {Array.from({ length: plan.concepts }, (_, c) => <span key={c}>{Array.from({ length: plan.versions }, (_, v) => <i key={v} />)}</span>)}
      </div>
    </div>
  );
}
