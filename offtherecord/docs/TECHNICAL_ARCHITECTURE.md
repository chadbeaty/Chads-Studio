# Technical architecture

## Stack
Next.js 16 (App Router) + React 19 + TypeScript + Tailwind 4 on Vercel. Optional Supabase (Postgres, Auth). Vitest
for engine/content/database tests, Playwright for phone tests. No paid APIs, no AI.

## Layout
```
src/engine/        pure game logic, no React: types, rng, cond, sim (What If?/Chaos), case (Conspiracy), validate
src/content/       characters and the 8 scenarios as plain data; fx() helper; satire/fiction disclaimers;
                   world-map.ts (generated country outlines, public domain Natural Earth 110m)
src/lib/           device save (store), progress (XP, levels, achievements, streak), daily rotation, analytics,
                   account (optional sign-in), builder (player scenarios), moderation, verify (server score check),
                   library (built-in + published content)
src/lib/server/    server-only: service-role client, caller/role checks, rate limits, content loader
src/components/    Shell, UI kit, Portrait, Art, FrontPage (+ share PNG), Report, game/* (ColdOpen,
                   CharacterPicker, DecisionGame, WorldMap, CaseGame, Recap, Results, verbs)
src/lib/sfx.ts     sound effects synthesised with Web Audio (no audio files)
src/app/           pages and /api routes
supabase/          migrations + a local Supabase stand-in for tests
tests/unit, tests/db, tests/e2e
scripts/balance.ts ending/score distribution report
scripts/build-map.ts regenerates src/content/world-map.ts (dev dependencies: world-atlas, topojson-client, d3-geo)
```

## Data flow
1. The game runs entirely in the browser from the content files. State lives in `localStorage` (`otr:v1`): finished
   runs, the game in progress (resumable), seen-intro flag, prediction points.
2. When Supabase is configured, `/api/content` adds admin-published scenarios/characters, hides any the admin hid,
   and returns today's Daily Crisis override.
3. A finished game is POSTed to `/api/runs` as moves only (picks / actions + accusation, seed, character). The server
   replays it with the same engine (`src/lib/verify.ts`), rejects anything that doesn't reproduce the claimed ending
   and score, checks Daily Crisis setup and date (today or yesterday UTC), computes tags itself, then stores it.

## Database (`supabase/migrations/20261216000000_off_the_record.sql`)
| Table | Purpose | Who can read | Who can write |
| --- | --- | --- | --- |
| profiles | handle, role (player/moderator/admin), suspended | own row | server only |
| scenarios, characters | admin overrides, new and approved player scenarios | published rows: everyone | server (admin routes) |
| daily_crises | manual daily overrides | everyone | server (admin) |
| runs | server-checked games; one daily per device and per account | own rows | server |
| votes | People's Verdict | nobody directly | server |
| submissions | player scenarios + review status | own rows | server |
| reports, moderation_actions | moderation queue and audit log | nobody directly | server |
| events, rate_hits | anonymous analytics; rate limiting | nobody directly | server |

RLS is on for every table; browsers have no insert/update/delete privileges at all. Aggregates (`community_run`,
`daily_board`, `rankings`, `prediction_points`, `admin_analytics`, `rate_check`) are security-definer functions that
only the service role may execute. `tests/db/rls.test.ts` checks all of this on a throwaway Postgres.

## API routes
| Route | Who | Notes |
| --- | --- | --- |
| GET `/api/content` | anyone | cached 60 s |
| POST `/api/runs` | anyone | zod-validated, replayed, rate-limited 60/h per IP |
| POST `/api/events` | anyone | whitelisted names, 8 props max, 300/h per IP |
| POST `/api/votes`, `/api/reports` | anyone | rate-limited; one vote per voter per game |
| GET `/api/community/{run,daily,rankings}`, `/api/predictions` | anyone | aggregates only, names only for players who set one |
| POST `/api/profile` | signed in | handle filter, unique, 10/day |
| GET/POST `/api/submissions` | signed in, not suspended | full re-check on the server, 5/day, max 3 pending |
| `/api/admin/{overview,submissions,reports,users}` | moderator or admin | every action written to the audit log |
| `/api/admin/{scenarios,characters,daily}` | admin | scenario edits must pass the validator; daily can't change once played |

Authentication: the browser sends its Supabase access token as `Authorization: Bearer`; the server verifies it with
Supabase and loads the role from `profiles`. The service-role key is only read in `src/lib/server/db.ts`
(guarded by `server-only`).

## Security headers
`next.config.ts`: CSP (self + the Supabase origin only), frame-ancestors none, nosniff, no-referrer, HSTS,
camera/mic/location disabled. Shared links (`/r/...`) carry ids and a number only; all printed text comes from
content, so a link can't put words on our front page.

## Testing
- `tests/unit/engine.test.ts`: content counts, validator, disclaimers, determinism, every ending reachable and none
  dominant, exclusive options, butterfly, off-the-record leak/bury, abilities, illegal moves, every case solvable.
- `tests/unit/progress.test.ts`: XP, levels, achievements, streak, daily rotation.
- `tests/unit/online.test.ts`: builder, moderation, server score check (honest, inflated, illegal, daily setup, case).
- `tests/db/rls.test.ts`: RLS and server functions.
- `tests/e2e/*.spec.ts`: first game from home, resume, conspiracy flow, daily once, builder test play, every page
  renders without errors or sideways scroll on iPhone and desktop, shared-link safety, headers.

Not yet tested against a live Supabase project: the API routes' calls to Supabase (the SQL they rely on is tested).
