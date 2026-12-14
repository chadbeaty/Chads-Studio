# Design: "The doorframe"

Concept: the pencil marks families make on a doorframe as children grow. The app is the wall by the kitchen door: warm plaster, a painted trim edge, each child's name written in their own pencil colour with a height-mark underline. Progress is pencil tallies, not charts. It's specific to childhood at home and wouldn't fit another product by swapping the name.

- **Type**: Literata (serif headings), Red Hat Text (UI and reading), Shantell Sans (handwritten pencil marks: names, tips, notes). All new to this repo.
- **Colour**: plaster #F2EFE8, paper #FBFAF6, graphite #23252A, lead #5A5D64, dust #8B8E93, rule #DCD7CB; painted olive trim #4D5532 / #3B4226. Child pencils: tomato #C4553E, ochre #B7841C, teal #2A7774, berry #A13D61, cobalt #3C63A3, moss #5C8638.
- **Signatures**: painted trim strip down the left of each child's day; name with a pencil-line underline; ruler-notch evidence marks (4 notches = strong … 1 = expert-informed); a pencil tick drawn on completion; tally marks for the week; doorframe notches for short lists; "the road ahead" drawn as a doorframe with the child's mark at their stage; line-drawn activity motifs in code (`src/components/Art.tsx`).
- **Surfaces**: sheets of paper with a crisp edge, no soft drop shadows; three tabs only (Today, Roadmap, Progress) with Family behind the header.
- **Tone**: calm, warm, no guilt ("Missed a day? Nothing is lost"), no streaks, no scores, no comparisons.
- Avoided: the default AI look (centred hero stacks, icon-card rows, stat grids, gradients, glass, emoji icons) and every font and palette already used in this repo.

## Simplicity rules (owner, 2026-12-14)

Designed for a busy parent who opens the app for 30 seconds and doesn't want to read.

- One main action per screen. Everything else sits one tap away in quiet fold rows (`src/components/Fold.tsx`), never deleted.
- Under about 40 words on a screen before scrolling. Text at least 17px; tap targets at least 44px (the done circle is 56px).
- Setup is two screens: name and birthday. Time per day defaults to 15 minutes; interests and materials are set later in Family.
- Today shows only picture, activity name, minutes and a big done circle per activity. The tip folds away; one "Was today easy to fit in?" question appears only after everything is done.
- Activity pages lead with the steps. Safety stays visible; "Make it easier or harder", "Why it helps" and "The research" fold.
- Roadmap and Progress open with one line, then fold rows. The CDC milestones and pediatrician note stay one tap away.

