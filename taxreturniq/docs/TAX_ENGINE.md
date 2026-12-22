# Tax engine

- Money is whole cents in integers. No floating-point dollars. Each stored line is rounded to whole dollars the way the IRS allows (under 50 cents down, 50 and up).
- No AI takes part in any calculation.
- `compute(input)` works one complete return. `optimize(input, statuses)` runs it for each allowed mix of filing status, deduction and college credit, and keeps the best.
- **What something is worth** is the whole return with it minus the best whole return without it. These overlap, so they are never added together.
- **Overtime** (Schedule 1-A): only the half that federal law requires counts. From total time-and-a-half pay that is one third; from total double-time pay, one quarter.
- A flag marked `block` keeps a return at "Needs review" no matter how complete it is.

## Adding a year
1. Wait until the IRS has published final forms, instructions and tax tables.
2. Copy `src/tax/rules/2025.ts`, and check every number and source again. Leave `status: "draft"`.
3. Parse the new tax and EIC tables (`scripts/parse-irs-tables.py`), rebuild the form map (`scripts/build-form-map.py`), add the PDFs.
4. Line numbers move every year. Go through each form in `compute.ts`.
5. Change to `active` only when every test passes for that year.
