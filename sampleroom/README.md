# Sample Room

The operating system for organic, multi-niche dropshipping.

Live: https://sample-room-ai-toolbox2.vercel.app (Vercel project `sample-room`, team AI Toolbox).

**The method:** take one product that already sells → cut it into versions for niches nobody serves → source each
version at a minimum you can afford → give each its own brand and accounts → post 5–10 videos a day per account →
judge every version on orders and profit → scale winners, stop losers.

## What's in it

| Screen | What it does |
|---|---|
| **Today** | The day's to-do list (post, chase suppliers, samples, log results, decisions due), a QC stamp on every live version, and "the rail": every niche version by stage. |
| **Products** | Baseline products with proof of demand. Each one holds its niche versions: who, their problem, what changes, how crowded it is, the IP tripwire, brand and accounts. |
| **Sourcing** | The supplier desk (first-class): suppliers, quotes with price breaks, profit per unit, cash up front and "sales to recoup" for every MOQ, side-by-side comparison per version, negotiation log, sample tracking, follow-up dates, and a message drafter with MOQ trade-offs. |
| **Studio** | 5–10 video concepts per account per day from a library of short-form formats and hooks, filled with the niche's details. ~60% lean on formats that have earned **orders**, the rest test new ones. Log posts and results; "What's working" ranks formats and hooks by orders per 1,000 views. |
| **Numbers** | Orders (typed in or imported from a Shopify CSV), store visits, conversion, estimated profit, and the verdict: keep testing, fix the videos, fix the page, renegotiate, scale, or stop. |
| **Settings** | Card fees, refund reserve, the verdict thresholds, the optional AI passcode, backup/restore. |

## How the key ideas are built in

- **Customisation is central, cheapest first.** Each version tags what changes (bundle, insert card, packaging,
  print, add-on part, colour, mould). Bundles, inserts and packaging need no factory minimum, so the app tells you to
  *test the niche with those first* and only pay a factory MOQ once the version sells (`src/lib/sourcing.ts`).
- **MOQ negotiation is a trade.** The drafter offers concrete trades a supplier can say yes to: trial run, pay a bit
  more per unit, share one MOQ across versions, stock blanks, pay the set-up fee, paid sample first, flexible timing.
  It suggests a first ask (about a third of their MOQ, the next price break). Messages are short and easy to translate.
- **Purchases over vanity.** Concepts, verdicts and rankings all use orders and profit. Views only count as a
  reason to keep testing.
- **No IP.** Names, customisations and brand names are checked against a list of protected names and "dupe" language.
  It's a tripwire, not legal advice.
- **Low cost.** No account, no database, no monthly fee: the workspace lives in the browser. Download a backup in
  Settings to move it between devices. Hosting on Vercel's free plan costs $0.

## Research packs

Product research (the product hunter skill) can hand its picks over as a pack: a workspace file in `public/packs/`.
Opening `/settings?add=/packs/<file>.json` shows what's in it and an "Add to my workspace" button. It adds to what's
there without replacing anything, skips anything already added, and clears the example data first. Settings → "Add
from a file" does the same with a file from the device. Packs carry products and niche versions only: no supplier is
added unless it's a real one with a real quote.

- `2026-12-13-top3.json`: the 3 to test from the Dec 13 hunt (`product-research/2026-12-13-organic-hunter.md`).
- `2026-12-13-bookshelf-door.json`: bookshelf stretch door cover with 3 niche prints (witchy, kids, dorm), from the bookdoor.us reel.
- `2026-12-13-hoop-hamper.json`: over-the-door basketball hoop hamper with 3 niche versions (personalised, chore bundle, dorm), from a hoopbin.us reel.

## Optional AI

Off by default; everything works without it. To switch it on, add these in the Vercel project → Settings →
Environment Variables, then redeploy:

- `ANTHROPIC_API_KEY`: a Claude API key (console.anthropic.com)
- `AI_PASSCODE`: any passcode you choose; type the same one in the app's Settings → AI helper
- `AI_MODEL` (optional): defaults to `claude-opus-5-5`. `claude-haiku-5-5` costs a small fraction per call.

AI adds: niche ideas for a product, extra video concepts that build on your winners, and a polished supplier message
with a Simplified Chinese version. A refused request falls back to another model automatically
(`fallbacks: "default"`); if that fails too, the built-in versions still work.

## Finding baseline products

Use the `product-radar` skill (or the other product-hunter skills) in Claude to find candidates, then add the
winners on the Products screen with their proof links.

## For developers

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # engine tests
npm run build && npm run test:e2e   # browser tests (phone + desktop)
```

Engines are plain TypeScript in `src/lib/` (economics, verdict, content, sourcing, guard, csv, today). Screens are in
`src/app/`. Design notes: `docs/DESIGN.md`.
