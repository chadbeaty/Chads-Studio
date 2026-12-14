# Architecture

## Shape

- **Next.js 16 (App Router), React 19, Tailwind 4, TypeScript.** Installable web app (manifest, icons, iOS safe areas). Every screen is static or client-rendered; there is no server code path that touches family data.
- **Device first.** The whole app runs from `localStorage` (`src/lib/store.ts`, key `thrive:v1`, validated with zod). Opening the app, planning a day and logging an activity never wait on a network.
- **Content as code.** Activities, sources, stages, tips and reviews are typed TypeScript files. Tests enforce the evidence rules (below), so a bad citation or an overclaim fails CI.
- **Optional cloud.** Supabase (Postgres + Auth + Row Level Security) keeps a family copy so two parents' phones share one plan. Sync is two-way: local changes are queued and upserted; the family's rows are pulled on start and when the app comes back to the foreground. Children and settings: last write wins. Events: append-only with soft deletes.

## Recommendation engine (`src/lib/engine.ts`)

Deterministic and explainable, no AI call. For each child and day:

1. **Eligible**: matches the child's exact age in months; not hidden ("not for our family"); not marked unavailable in the last 60 days; doesn't need materials the family said it lacks; fits the time.
2. **Score**: pillar need (areas with fewer opportunities in the last 14 days, recent days weighted more) ×1.4, novelty (not repeated within 2 days, gentle return after 2 weeks), minus recent skips/swaps, plus interest match, small nudges for milestone-supporting and better-evidenced activities, plus a small daily shuffle.
3. **Pick** greedily into the time budget (1–3 activities, spread across areas; with 15+ minutes it prefers two short ones over one long one).

Plans are made once per day and kept, so the screen doesn't reshuffle. Swap offers a similar-length replacement and records why (just not today / can't right now / not for us). Free plan = 1 activity a day, 1 child (not enforced during beta).

## Data model

Device: `children`, `events` (done, skipped, unavailable, swapped, hidden), `prefs` (minutes, missing materials), `plans`, beta `metrics` (on device only), `consentAt`, `survey`.

Cloud (`supabase/migrations/20261214000000_thrive_family.sql`): `families`, `family_members` (one family per parent, max 4 parents, guardian confirmation time), `children`, `activity_events` (child must belong to the same family), `family_prefs`, `family_invites` (SHA-256 hash of the token only, 7-day expiry, single use). Functions: `my_family`, `create_family`, `create_invite`, `accept_invite`, `family_member_emails`, `delete_my_account`. No hard deletes from the app; account deletion cascades if the parent was the family's last. Tested on real Postgres in `tests/db/rls.test.ts` (other families and visitors see nothing, cross-family writes fail, invites are one-time, deletion behaves).

## Turning on family accounts (needs the owner)

Not switched on yet: the Supabase organization's free plan allows two active projects and both are in use (Gapper, TwoFold). Options:

1. Pause one free project (e.g. TwoFold while it isn't in use) and create a "thrive" project: $0.
2. Upgrade the Supabase organization to Pro: about $25/month, which also removes the two-project limit and the auto-pause after a week of inactivity.

Then: apply the migration, set Auth Site URL and redirect URL to the app's address, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable key) in Vercel, redeploy. Sign-up emails at volume need custom SMTP (e.g. Resend, free tier).

## Costs

Today: $0 (Vercel Hobby, no database). With accounts: $0 (paused-project swap) or ~$25/month (Supabase Pro). Domain optional (~$12/year). Payments later via Stripe (no monthly fee). Well under the $50/month ceiling.

## Security

CSP limited to self + the Supabase origin; camera, microphone, location and payment APIs disabled by Permissions-Policy; no referrer; no third-party scripts, analytics or fonts at runtime (fonts are self-hosted by next/font); `noindex` during beta.
