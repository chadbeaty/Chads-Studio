# Testing

```bash
npm run lint && npm run typecheck && npm test
npm run build && npm run test:e2e
```

| Test | Proves |
| --- | --- |
| `tables` | Income tax matches every row of the IRS 2025 Tax Table, and EIC matches every row of the EIC Table |
| `crosscheck` | 700 invented households agree with an independent open-source calculator (Tax-Calculator), within rounding. Fixtures come from `scripts/make-crosscheck.py`. |
| `engine` | Hand-worked returns: single, families, homeowners, investors, retirees, students, HSA, several jobs, edge cases |
| `forms` | Each mapped PDF box sits next to its printed line number, and every number prints on the page |
| `docs` | Reading official forms, a payroll-company layout, two jobs in one file, a brokerage statement and a phone photo |
| `flow` | Papers and answers to a finished return, guide and downloads |
| `vault` | Encryption, recovery, passphrase change, backup |
| `rules` | Every rule has an official source and a test, and an unknown year is refused |
| `e2e` | The whole path on an iPhone-sized screen in Chromium, real photo reading, no outside requests, nothing readable on disk |

Rebuild the pretend papers with `scripts/make-doc-fixtures.py`. The crosscheck covers income tax and major credits, not every line. Agreement between two programs isn't proof that both are right.
