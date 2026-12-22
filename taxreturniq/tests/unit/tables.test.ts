import { describe, expect, it } from "vitest";
import eic from "../fixtures/eic-table-2025.json";
import tax from "../fixtures/tax-table-2025.json";
import { eicTable, incomeTax } from "@/tax/engine/tax";
import { rulesFor } from "@/tax/rules";
import { usd } from "@/tax/money";

const r = rulesFor(2025);

describe("the IRS tables, every printed row", () => {
  it("matches the Tax Table", () => {
    expect(tax.length).toBeGreaterThan(2050);
    const wrong: unknown[] = [];
    for (const [lo, hi, ...want] of tax as number[][]) {
      for (const at of [lo, hi - 0.01]) {
        const got = (["single", "mfj", "mfs", "hoh"] as const).map((s) => incomeTax(usd(at), s, r) / 100);
        if (JSON.stringify(got) !== JSON.stringify(want)) wrong.push([at, got, want]);
      }
    }
    expect(wrong).toEqual([]);
  });

  it("matches the EIC Table", () => {
    expect(eic.length).toBeGreaterThan(1360);
    const wrong: unknown[] = [];
    for (const [lo, , ...want] of eic as Array<Array<number | null>>) {
      const got = [false, true].flatMap((j) => [0, 1, 2, 3].map((k) => eicTable(usd(lo!), k, j, r) / 100));
      want.forEach((w, i) => { if (w !== null && w !== got[i]) wrong.push([lo, i, got[i], w]); });
    }
    expect(wrong).toEqual([]);
  });

  it("matches the Tax Computation Worksheet at its published points", () => {
    // Line = income × rate − subtraction amount, from the 2025 instructions.
    const rows: Array<["single" | "mfj" | "mfs" | "hoh", number, number, number]> = [
      ["single", 100000, 0.22, 5086], ["single", 150000, 0.24, 7153], ["single", 220000, 0.32, 22937], ["single", 400000, 0.35, 30452.75], ["single", 700000, 0.37, 42979.75],
      ["mfj", 150000, 0.22, 10172], ["mfj", 300000, 0.24, 14306], ["mfj", 450000, 0.32, 45874], ["mfj", 600000, 0.35, 60905.5], ["mfj", 800000, 0.37, 75937.5],
      ["mfs", 300000, 0.35, 30452.75], ["mfs", 500000, 0.37, 37968.75],
      ["hoh", 100000, 0.22, 6825], ["hoh", 150000, 0.24, 8892], ["hoh", 220000, 0.32, 24676], ["hoh", 400000, 0.35, 32191], ["hoh", 700000, 0.37, 44718],
    ];
    for (const [s, inc, rate, sub] of rows) expect(incomeTax(usd(inc), s, r)).toBe(Math.floor(inc * rate - sub + 0.5) * 100);
  });
});
