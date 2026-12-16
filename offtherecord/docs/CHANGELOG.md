# Changelog

## 2026-12-16 — First deploy fixes
- Shared-result preview image failed on Vercel (the image renderer can't draw a double border); drawn as two rules now, with a browser test that every preview image renders.
- Link previews use the production address (`NEXT_PUBLIC_SITE_URL` on Vercel).
- Deployed: https://off-the-record-ai-toolbox2.vercel.app

## 2026-12-16 — MVP
- Deterministic game engine for What If?/Chaos (delayed consequences, wildcards, Off the Record leak/bury, ten
  character abilities, trait scaling, exclusive options, rival/ally relations) and for Conspiracy (actions, lab
  checks, free connections, Truth Meter, accusations).
- 10 characters and 8 scenarios (3 What If?, 3 Conspiracy, 2 Chaos), balanced by simulation.
- All 15 screens, mobile first: home, play, character select, intro, decisions, consequence reveal, evidence board,
  results front page with PNG share card and link preview, Daily Crisis, community, profile, scenario builder with
  test play, admin newsroom, about/satire policy/privacy, sign in.
- Progress: XP and 5 levels, 14 achievements, endings collection, forgiving streak, Predict the Majority.
- Optional online layer (off until Supabase is connected): schema with RLS, server replay of every score, votes,
  reports, player scenario review queue, moderation audit log, suspensions and roles, admin content and daily
  overrides, anonymous journey analytics with D1/D7/D30, rate limits.
- Tests: 58 unit/database, 37 phone/desktop browser tests. CI workflow.
