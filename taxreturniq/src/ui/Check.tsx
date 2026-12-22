import { fmt, type Cents } from "@/tax/money";
import { Guilloche, Rosette } from "./Guilloche";
import { inWords } from "./words";

/** The refund check that fills itself in. It is a picture of an estimate, and says so on its face. */
export function Check({ name, net, memo, status, live = false }: { name?: string; net: Cents | null; memo: string; status: string; live?: boolean }) {
  const owe = net !== null && net < 0;
  return (
    <section className={"check" + (owe ? " owe" : "") + (live ? " live" : "")} aria-label={net === null ? "Your refund estimate is still blank" : `${owe ? "Estimated amount you owe" : "Estimated refund"} ${fmt(Math.abs(net))}`}>
      <Guilloche className="check-waves" />
      <div className="check-top"><span className="check-brand"><Rosette />TaxReturn IQ</span><span className="check-void">Preview. Not a check.</span></div>
      <div className="check-pay">
        <div className="check-line"><span>{owe ? "From" : "Pay to"}</span><b className="fill">{name || "\u00a0"}</b></div>
        <div className="check-amount" data-testid="amount"><b className="fill">{net === null ? "\u00a0" : fmt(Math.abs(net), { cents: true })}</b></div>
      </div>
      <div className="check-line words"><b className="fill">{net === null ? "\u00a0" : inWords(net)}</b><span>dollars</span></div>
      <div className="check-foot"><div className="check-line"><span>Memo</span><b className="fill">{memo}</b></div><p>{status}</p></div>
    </section>
  );
}
