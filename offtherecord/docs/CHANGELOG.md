# Changelog

## 2026-12-17 — WorldSwerve: rebuilt as a game
- Renamed to **WorldSwerve** (title, wordmark, home-screen app name, share cards, link previews). Domain not bought.
- What If? and Chaos are now a full-screen game: HUD, LED meters, a live world map (public-domain Natural Earth),
  actors that turn for or against you, rivals that respond on their own, verb action tiles with odds and bluffs that
  can backfire, intel tokens, the Chaos clock and freeze, fires that burn until you put them out, and an animated
  consequence sequence.
- Conspiracy is now an investigation board: drag red string between evidence, field work, interview room, lab scan
  with stamps, make the call.
- New cold open, "Choose your player" face-off, intel briefing, results recap ("The world you made", "How you got
  here", endings found), hard scenarios unlock at level 2, home page is a title screen with one Play button.
- All five decision scenarios got actors, reactions, verbs and odds; both Chaos scenarios got fires and a clock.
- Sound effects synthesised in the browser. No paid services, no AI.
- Tests: 67 unit/database (9 new for the world layer, including the server replay of intel and freeze), 39 browser.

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
