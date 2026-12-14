# Thrive

A family child-development app built on one promise: **we figure out what your child needs; you just enjoy doing it with them.** One easy idea a day, picked for the child's age by a research-backed engine, with clear steps and an honest note on the research behind it. No planning, no logging, no streaks, nothing to catch up on.

- **Today**: a greeting, one idea (picture, what it helps with, time, what you need) and a big "Let's do it!", plus three backups.
- **Explore**: the whole library for the child's age, best fit first, by everyday category (creative play, learning, movement, reading, imagination, outdoor fun, feelings & friends, everyday moments) with quick filters (5/10/20 minutes, at home, outdoors, no supplies).
- **My Child**: name, age, what they're into; folded away: what most kids do by this age (CDC checklists, word for word), what to encourage, what's next to 18, and a light memory of what you've done. Settings sit behind one row.

Live (beta): https://thrive-ai-toolbox2.vercel.app. On iPhone: open it in Safari → Share → Add to Home Screen.

Launch focus is ages 2–5 (102 activities). The roadmap and data model cover birth to 18.

## Run it

```bash
cd thrive
npm install
npm run dev            # http://localhost:3000
```

No keys needed. Everything is stored on the device. Family accounts (two parents sharing one plan) switch on when `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set; see `docs/ARCHITECTURE.md` › Turning on family accounts.

## Checks

```bash
npm run lint && npm run typecheck
npm test                  # content rules, evidence rules, engine, age math; database (RLS) tests when Postgres is reachable
npm run build && npm run test:e2e   # phone flow on an iPhone-sized screen
npm run check:sources     # re-checks every citation against Crossref / the publisher (network)
```

CI: `.github/workflows/thrive-ci.yml` on every change to `thrive/`; `thrive-sources.yml` re-checks citations monthly.

## Where things are

| | |
|---|---|
| Activities (102) | `src/content/activities/*.ts`, one file per area |
| Sources (65, all verified) | `src/content/sources.ts` |
| Stages and CDC milestones | `src/content/stages.ts` |
| Evidence levels and the seal | `src/lib/evidence.ts`, `docs/EVIDENCE.md` |
| Independent reviews (none yet) | `src/content/reviews.ts`, `docs/REVIEW.md`, packet at `/review` |
| Recommendation engine | `src/lib/engine.ts` |
| Device storage | `src/lib/store.ts`; cloud sync `src/lib/sync.ts`; database `supabase/migrations/` |
| Plans (free / Family Plus) | `src/lib/plan.ts` (no payments yet; beta is all-access) |

More: `docs/STATUS.md` (done, outstanding, known limits), `docs/DESIGN.md`, `docs/BETA.md`, `docs/PRIVACY-COPPA.md`.
