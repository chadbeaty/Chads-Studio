# Interfaces

There is no HTTP API. The server returns pages and static files only, on purpose. These are the functions that matter inside the app.

| Function | File | Does |
| --- | --- | --- |
| `readFile(blob, tell)` | `src/docs/read-file.ts` | PDF or photo to `Read[]` (kind, year, boxes with confidence) |
| `readAll(tokens)` | `src/docs/extract.ts` | Same, from words already read. No browser needed. |
| `checks(kind, fields)` | `src/docs/extract.ts` | Adds up the boxes and lowers confidence where they disagree |
| `visible(ctx)`, `nextGroup(ctx)` | `src/questions/groups.ts` | Which questions apply now |
| `assemble(ctx)` | `src/questions/assemble.ts` | Confirmed papers and answers to `TaxInput` and allowed statuses |
| `compute(input)` | `src/tax/engine/compute.ts` | One complete return |
| `optimize(input, statuses)` | `src/tax/optimize.ts` | The best return, scenarios and what each benefit is worth |
| `fillForms(result, load, note)` | `src/forms/fill.ts` | Filled IRS PDFs |
| `buildGuide(ctx, result)` | `src/guide/taxslayer.ts` | TaxSlayer entries in order |
| `returnJson(ctx, optimized, stage)` | `src/reports/index.ts` | Data export, format `taxreturniq/1` |

The export has `lines[]` (`line`, `amount`, `label`, `from`, `rule`), `flags[]`, `scenarios[]` and `findings[]`. Amounts are dollars. Social Security numbers are masked.
