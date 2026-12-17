# Development status

Last updated: 2026-12-17. The game is now called **WorldSwerve** (folder and Vercel project still `offtherecord` / `off-the-record`).

- **Live:** https://off-the-record-ai-toolbox2.vercel.app (Vercel team "AI Toolbox", project `off-the-record`, root directory `offtherecord`). Pushes to `main` deploy to production; the `ignoreCommand` skips builds when `offtherecord/` hasn't changed.
- **Cost:** $0/month. Nothing paid is switched on. See `COST_TRACKING.md`.
- **AI:** off. Nothing in the game calls an AI model.

## Done and working (tested)

| Area | Status |
| --- | --- |
| Game engine | Deterministic, seeded, data-driven. Decisions, delayed consequences, wildcards, Off-the-Record moves (stash, leak, bury), 10 ability kinds, character traits scale outcomes. Unit tests. |
| Case engine (Conspiracy) | Leads, questions, lab checks, evidence credibility (confirmed, strong, weak, anonymous, misleading, planted), connections, Truth Meter, Official vs Hidden story, accusation with wrong-accusation endings. Unit tests. |
| Content | 10 characters (fictionalised, satire-labelled, halftone silhouettes, no photos) and 8 MVP scenarios across What If?, Conspiracy and Chaos. Every ending reachable (`scripts/balance.ts`). |
| Game screens | Full-screen game for What If? and Chaos (HUD, LED meters, live world map with actors, rival reactions, verb tiles with odds, intel, Chaos clock, fires, animated consequences). Conspiracy investigation board (drag string, field work, interview room, lab stamps, make the call). Cold open, Choose your player, results recap. |
| Screens | Home, Play (scenario list), character pick, decision screen, consequence reveal, case desk / light table / make the call, results front page, Daily Crisis, Create (builder with test play), Community, Profile, About / satire policy, Sign in, Admin, shared-result pages, 404. |
| Results | Front page, story, best/worst/surprise notes, score breakdown, XP and level, achievements, alternate-ending teaser, share card image, share link with preview image. |
| Retention | Daily Crisis (one per day, fixed character, same for everyone), forgiving streak (one missed day allowed), levels Rookie → World Architect, 14 achievements, Predict the Majority. |
| Device play | Works with no account and no keys; progress saved on the phone. |
| Server checks | Every online run is replayed on the server from its moves. Client scores, endings, tags and achievements are never trusted. |
| Database rules | Migration with RLS on every table, browsers have no direct write access, rate limits in the database. 12 tests against a real Postgres (`tests/db/rls.test.ts`). |
| Player scenarios | Builder with validation and friendly errors, moderation filter (links, contacts, threats, slurs, "this is real" claims), test play, submit for review (5 a day, 3 pending max), admin approve/reject, reports and removal. |
| Admin | Overview and analytics, review queue, reports, players (suspend, roles), content and characters (edit, publish, hide, revert), Daily Crisis schedule. Server-side role checks and an audit trail. |
| Tests | 67 unit + database tests, 39 browser tests (phone and desktop), lint, typecheck, build. CI: `.github/workflows/offtherecord-ci.yml`. |

## Built but not switched on

- **Accounts, community numbers, People's Verdict, rankings, player scenario submissions, admin.** All the code is in place, but it needs a Supabase project, and the free plan's two slots are taken (Gapper, TwoFold). Until then the site says plainly that community features are offline and never shows made-up numbers.
- The API routes have been checked for types, lint and offline behaviour, and the database rules are tested against Postgres, but the routes have **not yet run against a live Supabase project**. Expect a short shake-out when it's connected.

## Owner decisions waiting

1. **Supabase slot.** Options: (a) pause another free project (TwoFold, Gapper, or keep Aged Takes paused and pause one more) for $0, or (b) Supabase Pro at $25/month for more active projects. Recommended: (a) until there are real players.
2. **First admin.** Once Supabase is on, sign up in the game, then run in the Supabase SQL editor:
   `update profiles set role = 'admin' where id = (select id from auth.users where email = '<your email>');`
3. **Legal review before public launch** (strongly recommended):
   - Right of publicity: the game uses real public figures' names as fictionalised characters. Satire is broadly protected in the US, but rules differ by state and country, and app stores have their own policies.
   - Defamation guardrails: Conspiracy mode only accuses invented people, every screen is labelled satire, and the moderation filter blocks "this is real" claims. A lawyer should still review the characters and scenarios.
   - Name: check "WorldSwerve" for trademarks before spending on marketing.
4. **worldswerve.com.** Not bought. About $10–15 a year at any registrar; it would then be pointed at the Vercel project.

## Not done yet / next

- Connect Supabase (after decision 1) and shake out the online layer end to end.
- Custom email (Resend) for sign-up confirmation; turn "Confirm email" on afterwards.
- More scenarios (the engine and builder make this content work, not code).
- Native app store wrappers: not started (web app installs to the home screen).
- AI scenario help: not built; would need a cost quote and approval first.
