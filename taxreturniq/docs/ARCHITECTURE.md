# Architecture

Next.js 16 and React 19 on Vercel. The server only sends pages and files. Everything about a return happens in the browser.

```
paper → words (pdf.js or Tesseract) → form boxes + confidence → person confirms ┐
                                             answers to questions ───────────────┤
                                                                                 ▼
                     assemble() → TaxInput → optimize() → compute() × N → ledger of lines
                                                                                 ▼
                                    IRS PDFs · TaxSlayer guide · savings report · JSON
```

- **One source of truth.** `compute()` writes a ledger. Each line has an amount, a label, a rule and what it came from (another line, a box on a paper, or an answer). Forms, guide and reports read the ledger; none of them do math of their own.
- **Unconfirmed papers never count.** `used()` in `src/questions/groups.ts` is the gate.
- **Changing anything clears "Finalized".**
- **One tab at a time** holds the return open (Web Locks), so two tabs can't overwrite each other.
- **Status** (`stageOf`): incomplete → needs information → needs review (a blocking situation) → ready for you to review → finalized by you. Finalized does not mean filed.

## Why no server database
The brief asked for accounts. Both free Supabase projects are in use, and holding other people's tax papers brings legal duties that need a professional's review first. Keeping data on the device avoids both for now. If cloud sync is added, it should store only what the vault already encrypts, so the server still can't read it.
