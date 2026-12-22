# Checklist

As of December 22, 2026. "Done" means built and covered by a test that ran.

## Done
- 2025 rules and engine: Form 1040, Schedules 1, 1-A, 2, 3, A, B, D, EIC, 8812; Forms 2441, 8863, 8880, 8889, 8949, 8959, 8960, 8995
- Optimizer: filing status, standard or itemized, college credit choices, each compared as a whole return
- Official IRS PDFs filled in; supporting schedules; data export
- Reading digital PDFs, fillable PDFs and photos in the browser; per-box confidence; doubtful values must be confirmed; duplicates flagged
- Questions that appear only when needed, saved and editable
- TaxSlayer guide with copy, tick-off and progress
- Savings report, document checklist
- Encrypted storage on the device, recovery key, auto-lock, backup and restore, erase
- Rule library page with sources (`/rules`)

## Partly done
- **Admin interface:** only the public rule library. There are no user accounts, so there is nothing else to administer, and no one can see anyone's papers.
- **Prior-year return:** used for state-refund tax and carried-over losses. It does not compare every line or suggest amended returns by itself.
- **1099-B:** totals by category, not sale by sale.
- **2026 planning tips:** general, with no dollar amounts.

## Not built
- Cloud accounts, sync between devices, usage monitoring
- State returns
- Self-employment (Schedule C/SE), K-1, rentals, Form 8962, Form 8606, Form 1116, Form 5695
- Payments and plans
- AI document reading or chat
- E-filing or any connection to TaxSlayer
- Tax year 2026

## Decisions for the owner
Decided 2026-12-22: the app is for the owner only. It sits behind the owner's Vercel login and stays on-device, with no accounts or billing. The items below apply only if that changes.

1. Cloud accounts need a database. Both free Supabase slots are in use, so either pause one project or pay for more.
2. A tax professional (CPA or enrolled agent) should review the engine and forms before anyone else relies on them.
3. A lawyer should review the legal items in `SECURITY.md` before this is offered to the public or charged for.

## Validation gaps
- No real person's W-2 has been tried. All test papers are invented, and layouts vary by payroll company.
- No result has been compared with TaxSlayer or another commercial product.
- TaxSlayer menu names come from an IRS guide to the volunteer edition. The Schedule 1-A location is unknown.
- Browser tests run in Chromium. It has not been tried on a real iPhone.
