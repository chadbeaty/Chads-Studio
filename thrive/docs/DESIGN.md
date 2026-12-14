# Design: "The doorframe"

Concept: the pencil marks families make on a doorframe as children grow. The app is the wall by the kitchen door: warm plaster, a painted trim edge, each child's name written in their own pencil colour with a height-mark underline. Progress is pencil tallies, not charts. It's specific to childhood at home and wouldn't fit another product by swapping the name.

- **Type**: Literata (serif headings), Red Hat Text (UI and reading), Shantell Sans (handwritten pencil marks: names, tips, notes). All new to this repo.
- **Colour**: plaster #F2EFE8, paper #FBFAF6, graphite #23252A, lead #5A5D64, dust #8B8E93, rule #DCD7CB; painted olive trim #4D5532 / #3B4226. Child pencils: tomato #C4553E, ochre #B7841C, teal #2A7774, berry #A13D61, cobalt #3C63A3, moss #5C8638.
- **Signatures**: painted trim strip down the left of each child's day; name with a pencil-line underline; ruler-notch evidence marks (4 notches = strong … 1 = expert-informed); a pencil tick drawn on completion; tally marks for the week; doorframe notches for short lists; "the road ahead" drawn as a doorframe with the child's mark at their stage; line-drawn activity motifs in code (`src/components/Art.tsx`).
- **Surfaces**: sheets of paper with a crisp edge, no soft drop shadows; three tabs only (Today, Explore, My Child); Settings sit behind one row on My Child.
- **Tone**: calm, warm, no guilt ("Missed a day? Nothing is lost"), no streaks, no scores, no comparisons.
- Avoided: the default AI look (centred hero stacks, icon-card rows, stat grids, gradients, glass, emoji icons) and every font and palette already used in this repo.

## Simplicity rules (owner, 2026-12-14; product redesign the same day)

Thrive is a parenting convenience, not parenting admin. Designed for a busy, tired parent who opens the app for 30 seconds.
Promise: "We figure out what your child needs. You just enjoy doing it with them."

- Three tabs: Today, Explore, My Child. No Progress tab, no weekly report, no counts, streaks, "left to do" or overdue language anywhere.
- Today = greeting, one idea (big picture, name, "Helps with…", minutes, what you need), one "Let's do it!" button, "Show me a different idea", three backups. The tip folds away.
- Completion is optional. "We did it" is one tap on the activity page, can be undone, and asks one optional question ("Did they enjoy it?") that the engine uses quietly. Nothing breaks or nags if it's never used.
- No backlog: each day's ideas are made fresh. A family away for a month comes back to a full, balanced set (tested in `tests/unit/engine.test.ts` › no admin).
- Explore: one row of categories, one row of quick filters, then pictures. Categories are derived from the research tags (`src/content/explore.ts`), never hand-tagged twice.
- Activity pages read in the brief's order: picture, name, what it helps with, time / what you need / supervision, steps, why it matters, safety (always visible); "Make it easier or harder" and "The research" fold.
- My Child: name, age, interests (optional), then folds for CDC milestones (with the pediatrician note), what to encourage, what's next to 18 and what you've done lately. Settings behind one row.
- Setup is two screens: name and birthday. Everything else is optional.
- Text at least 17px; tap targets at least 44px; under about 40 words before the first button on Today.
- Pictures are the pencil-line drawings in `src/components/Art.tsx` (`ArtPanel` for the big version on a strip of doorframe trim). No stock photography: no licensed photo set exists for these activities, and photos of children raise consent and privacy questions. Real photography would need a commissioned, consented shoot.

