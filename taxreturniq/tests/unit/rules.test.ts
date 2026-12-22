import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { GROUPS } from "@/questions/groups";
import { rule, rulesFor, SUPPORTED_YEARS } from "@/tax/rules";

const page = () => ["# Tax rule sources", "", "Written from `src/tax/rules` by `UPDATE_DOCS=1 npx vitest run tests/unit/rules.test.ts`. Don't edit by hand.", ...SUPPORTED_YEARS.flatMap((y) => { const p = rulesFor(y); return ["", `## ${y}, rule set ${p.version}`, "", ...p.rules.map((r) => `- **${r.title}** (${r.form}). ${r.numbers.length ? r.numbers.join("; ") : r.what.replace(/\.$/, "")}. Source: [${r.source.name}](${r.source.url}). Checked ${r.verified}. Tests: ${r.tests}.`)]; }), ""].join("\n");

it("every rule has a source on an official site, a form and a test", () => {
  for (const y of SUPPORTED_YEARS) for (const r of rulesFor(y).rules) {
    expect(r.source.url, r.id).toMatch(/^https:\/\/(www\.)?(irs|govinfo|congress|ssa|federalregister)\.gov\//);
    expect(r.verified).toMatch(/^\d{4}-\d\d-\d\d$/);
    expect(r.form && r.what && r.tests, r.id).toBeTruthy();
  }
});
it("questions only point at rules that exist", () => { for (const g of GROUPS) if (g.rule) expect(rule(2025, g.rule).id).toBe(g.rule); });
it("refuses a year it doesn't have", () => { expect(SUPPORTED_YEARS).toEqual([2025]); expect(() => rulesFor(2026)).toThrow(); });
it("the sources page matches the rules", () => { if (process.env.UPDATE_DOCS) writeFileSync("docs/TAX_RULE_SOURCES.md", page()); expect(readFileSync("docs/TAX_RULE_SOURCES.md", "utf8")).toBe(page()); });
