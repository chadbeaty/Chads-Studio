# WorldSwerve

**Change one decision. Swerve the world.**

(Built as "Off the Record"; the folder and Vercel project keep that name.)

A satirical, mobile-first strategy game. Players make the calls in alternate realities (What If?), crack invented
conspiracies (Conspiracy) and cause glorious chaos (Chaos). Games take about three minutes; there's a new Daily
Crisis every day.

- Live: see `docs/DEVELOPMENT_STATUS.md` for the current address.
- Folder: `offtherecord/` in this repo. Next.js 16, React 19, TypeScript, Tailwind 4. Supabase (optional) and Vercel.

## Start here

| Document | What's in it |
| --- | --- |
| `docs/PRODUCT_SPEC.md` | What the game is, who it's for, every screen and feature |
| `docs/GAME_DESIGN_DOCUMENT.md` | Modes, characters, the engine rules, scoring, content guidelines |
| `docs/TECHNICAL_ARCHITECTURE.md` | Code layout, data model, security, how scores are checked |
| `docs/DEVELOPMENT_STATUS.md` | What's done, what isn't, what's next, owner decisions waiting |
| `docs/CHANGELOG.md` | What changed and when |
| `docs/COST_TRACKING.md` | Every service, what it costs (currently $0), what would change that |

## Run it

```bash
npm install
npm run dev            # http://localhost:3000, fully playable with no keys
npm test               # engine, content, builder, score-check and database (RLS) tests
npm run build && PW_CHROMIUM=/opt/pw-browsers/chromium npm run test:e2e   # phone tests
npx tsx --tsconfig tsconfig.json scripts/balance.ts                        # ending and score balance report
```

Database tests need a Postgres on `TEST_DATABASE_URL` (default `postgres://postgres:postgres@localhost:5432/postgres`);
they skip themselves when none is reachable. CI provides one.

## Switching on the online features

Without any settings the whole game works on the phone. Accounts, leaderboards, votes, player scenarios and the
admin newsroom switch on with three environment variables on Vercel:

| Variable | Where it's used |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser (the public "publishable" key; Row Level Security protects every row) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only. Never prefix with `NEXT_PUBLIC_`. |

Then apply `supabase/migrations/*.sql` to the project and make the first admin by running, in the Supabase SQL editor:
`update profiles set role = 'admin' where id = (select id from auth.users where email = 'you@example.com');`

The Supabase free plan allows two active projects and both slots are in use (Gapper, TwoFold), so this is waiting on an
owner decision. See `docs/DEVELOPMENT_STATUS.md`.
