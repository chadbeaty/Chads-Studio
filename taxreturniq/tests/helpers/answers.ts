import type { DocKind, Field, TaxDoc } from "@/docs/types";
import type { Answers } from "@/questions/groups";
let n = 0;
export const doc = (kind: DocKind, fields: Record<string, string>, o: Partial<TaxDoc> = {}): TaxDoc => ({ id: `d${++n}`, fileId: "", fileName: kind, kind, year: 2025, owner: "you", pages: [1], fields: Object.fromEntries(Object.entries(fields).map(([k, value]) => [k, { value, confidence: 1, by: "typed" } satisfies Field])), status: "confirmed", problems: [], how: "typed", addedAt: "2026-12-22", ...o });
/** An invented single worker who has answered everything. */
export const single: Answers = {
  "you.first": "Dana Q", "you.last": "Sample", "you.born": "1990-04-02", "you.ssnValid": "yes", "you.ssn": "900110001", "you.facts": "none", marital: "single", deps: "none", ot: "no", tips: "no", paid: "none", sent: "no", other: "none",
  "address.street": "12 Placeholder Lane", "address.city": "Anytown", "address.state": "OH", "address.zip": "45000", usHome: "yes", filed: "no",
};
export const w2 = { employer: "Acme Tool and Die", ein: "00-1234567", wages: "48210.33", fedTax: "4120.00", ssWages: "51210.33", ssTax: "3175.04", medWages: "51210.33", medTax: "742.55", "12a.code": "D", "12a.amount": "3000.00", stateTax: "1402.77" };
