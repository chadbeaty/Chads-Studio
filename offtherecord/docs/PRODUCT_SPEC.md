# Product spec: WorldSwerve (built as OFF THE RECORD)

## The promise
"Change the decision. Rewrite the world. Discover what happens next." A premium, mobile-first satire game you can
finish in three minutes, that's different every time, and that's fun to share.

## Who it's for
Adults who follow the news, like strategy and debate, and enjoy satire. Short sessions on a phone; desktop works too.

## What makes it different
- **The Off the Record move.** Once a game, take a move off the record: the public doesn't see the fallout… unless it
  leaks two decisions later (and a leak doubles the damage). It's the brand, built into the rules.
- **Delayed consequences.** Choices come back decisions later ("from decision 1"). The results screen names your best
  decision, your biggest mistake and the most surprising consequence.
- **Characters that play differently.** Ten fictionalised public figures with numbers that scale moves, unlock exclusive
  options, a once-a-game special ability and a rival or ally across the table.
- **Conspiracy mode rewards evidence, not rumours.** Planted and misleading evidence costs you. Real people are never
  accused of anything: every suspect and document is invented.
- **The front page.** Every ending prints as a tabloid front page ("I SIGNED THE PEACE DEAL… AND LOST MY JOB.") that
  shares as an image or a link.

## Modes
| Mode | What you do | Built |
| --- | --- | --- |
| What If? | Pick a scenario and a character, make 5 decisions, watch the world bend, get an ending and score | 3 scenarios |
| Conspiracy | Limited actions: follow leads, question people, lab-check evidence, connect it on a light table, then make the call (a theory plus 1 to 3 exhibits) | 3 cases |
| Chaos | Absurd situations, wildcards, a dealt secret objective, scoring that rewards chaos | 2 scenarios |

MVP scenarios: Iran Endgame, Global AI Arms Race, Billionaire Power Struggle (What If?); Who Runs the World?, The
Missing Trillion, The AI That Knows Too Much (Conspiracy); World Leader Swap, Last Billionaire Standing (Chaos).

## Screens (bottom nav: Home, Play, Create, Community, Profile)
| # | Screen | Route |
| --- | --- | --- |
| 1 | Splash / first run (home masthead + "Play your first game · 3 min") | `/` |
| 2 | Home: Today's Crisis front page, continue, modes, standing, featured | `/` |
| 3 | Mode select (tabs) | `/play?mode=` |
| 4 | Character select (press credentials, numbers, ability, rival/ally) | `/play/[id]` |
| 5 | Scenario select | `/play` |
| 6 | Scenario intro (hook, objective, how it works on first play) | `/play/[id]` |
| 7 | Decision screen (meters, choices, off the record, ability, predict the majority on dailies) | `/play/[id]` |
| 8 | Consequence reveal (redaction-bar reveal, delayed/wildcard/leak cards, meter deltas) | `/play/[id]` |
| 9 | Evidence board (desk, light table with grease-pencil links, make the call) | `/play/[id]` |
| 10 | Outcome (front page, story, best/worst/surprise, score breakdown, XP, achievements, community, teaser, share) | `/play/[id]` |
| 11 | Daily challenge (countdown, your filing, streak, prediction points, today's board) | `/daily` |
| 12 | Community rankings (weekly, predictors, popular, verdicts, player-made) | `/community` |
| 13 | Profile (credential, ladder, achievements, endings, account) | `/profile` |
| 14 | Scenario creation (copy desk builder, test play, send for review) | `/create` |
| 15 | Admin dashboard (overview analytics, review queue, reports, players, content, daily) | `/admin` |
| + | Shared front page with link preview | `/r/[scenario]/[ending]` |
| + | About, satire policy, privacy; sign in | `/about`, `/signin` |

## Retention
- **Daily Crisis:** same scenario, character and luck for everyone on a UTC day; admin can override. One filing counts.
- **Predict the Majority:** on dailies, tag the option you think most players pick; 10 points per right guess once the
  day closes. Separate from game score.
- **People's Verdict:** vote on a finished game (Genius / Got lucky / Reckless / Villain arc).
- **Levels:** Rookie → Strategist (400 XP) → Power Broker (1,200) → Mastermind (2,500) → World Architect (5,000).
- **14 achievements**, endings collection per scenario, forgiving streak (one missed day allowed).

## Guest first
Everything plays with no account. Accounts (email + password) keep games across phones, add a leaderboard name and
unlock sending scenarios. Analytics use an anonymous device id only.

## Rules the product keeps
- Satire labels on every scenario; no invented quotes presented as real; conspiracy cases use invented people only;
  every case document is stamped "fictional, part of a game".
- No fake community numbers: when the online layer is off, community screens say so.
- No AI deciding outcomes; AI is off; no paid service without the owner's approval.
