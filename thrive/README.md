# Thrive

A family child-development app that answers one question every day: **what's the most valuable thing I can do with my child today?** About 15 minutes, one to three activities per child, each with clear steps and an honest note on the research behind it.

- **Today**: each child's plan, total time, one tip, one-tap "done", swap anything.
- **Roadmap**: what most children are doing at this age (CDC checklists, word for word), what's worth encouraging, optional extras, what's next, the stages to 18.
- **Progress**: what you practiced this week across eight areas, where there were fewer chances, next week's focus. Never a score.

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
