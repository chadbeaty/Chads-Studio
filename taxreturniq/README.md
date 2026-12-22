# TaxReturn IQ

Load a W-2 (and the other tax papers from your year), answer a few plain questions, and get a 2025 federal return worked every way the rules allow. You get the filled-in IRS forms, a savings report, and a guide for entering it in TaxSlayer. You file it yourself.

- **Tax year:** 2025 only. A year without a tested rule set is refused.
- **Where data lives:** encrypted in the person's own browser. No accounts, no server storage, no AI, no analytics.
- **Status and what's missing:** [`docs/CHECKLIST.md`](docs/CHECKLIST.md) and [`docs/KNOWN_LIMITATIONS.md`](docs/KNOWN_LIMITATIONS.md). Read both before showing this to anyone.

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # tax math, forms, document reading, vault
npm run build && npm run test:e2e   # browser tests (PW_CHROMIUM=/opt/pw-browsers/chromium in a cloud session)
```

| Folder | What's in it |
| --- | --- |
| `src/tax` | Rules, engine, optimizer. No screens, no network. |
| `src/docs` | Reading PDFs and photos into form boxes |
| `src/questions` | The questions, and turning answers and papers into engine input |
| `src/forms` | Filling the official IRS PDFs in `public/irs/2025` |
| `src/guide`, `src/reports` | TaxSlayer guide, savings report, checklist, data export |
| `src/vault` | Encryption and browser storage |
| `src/app`, `src/ui` | Screens |

Docs: [architecture](docs/ARCHITECTURE.md), [tax engine](docs/TAX_ENGINE.md), [rule sources](docs/TAX_RULE_SOURCES.md), [data format](docs/DATABASE_SCHEMA.md), [security](docs/SECURITY.md), [interfaces](docs/API_DOCUMENTATION.md), [testing](docs/TESTING.md), [deployment](docs/DEPLOYMENT.md), [roadmap](docs/DEVELOPMENT_ROADMAP.md).
