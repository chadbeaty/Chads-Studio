# Visual design plan and homepage wireframe

Status: proposal for the owner's review (2026-12-10). Brand name is a placeholder (Holdwater).
Visual reference: the owner's chosen Framer template "Xirex" (godly.design/templates/xirex). Inspected live:
near-black #0F0F0F, orange-red #FF5843, Geist + Geist Pixel Grid + JetBrains Mono, corner-tick frames, dotted
geometric line drawings, blurred black-and-white portraits, one white "light" interlude section, ".01."
numbering everywhere, and a giant logo + wordmark footer.

We take its **language** (dark, editorial, oversized type, orange-red accent, framed panels, dotted line art,
asymmetry, a light interlude, a huge footer) and not its parts.

## Design concept

A business is a vessel, and every lost customer is a leak. The whole site is drawn like an engineer's
cross-section of that vessel: thin dotted flow lines, measured readings, flanged panels bolted at the corners.
The hero shows the vessel leaking from six points, each stream labelled with the leak it is (missed calls,
slow replies, estimates never chased, no-shows, one-and-done customers, reviews never asked for). As the
visitor scrolls, an audit beam finds the leaks, a plug seals each one, pipes join the plugs into one system,
and in the last section the vessel holds. Orange-red means "leaking." A quiet patina green means "held."
That colour logic, the cross-section drawing and the plug are specific to revenue recovery; swap in another
business and the concept stops making sense.

## Checked against the repo's rules (CLAUDE.md)

| Rule | How this plan complies |
|---|---|
| No Inter/Roboto/Geist-style defaults | Familjen Grotesk (display) + Golos Text (text). Neither used elsewhere in the repo. Xirex's Geist is not used. |
| No condensed all-caps display + small uppercase mono labels | Display is a wide-ish grotesk in sentence case. No monospace anywhere. Labels are sentence case. |
| No "01 / 02" section numbers | Xirex numbers everything; we don't. The story steps are verbs: **Leak, Find, Plug, Connect, Hold.** |
| No centered hero stack, icon-in-tinted-square cards, 4-box stats, Step 1-2-3-4 columns, plus-icon FAQ default | Hero is a full-width headline over a full-bleed drawing. Plug cards are line drawings of the plugged leak, in an asymmetric grid. No stat boxes. Process is one pipe route. FAQ (if any) is a two-column list. |
| No gradients/glow/glass/emoji icons | Flat fields, hairlines, dotted strokes. Icons are our own line drawings. |
| Palette not reused | **Overlap to note:** dark + orange is what the owner asked for, and the Fantastic Lettering "Press run" concept is graphite + bone + ink orange. We separate it with a green-black slate ground, limestone (not bone), a patina second colour, different type and different motifs. |

## Palette

| Token | Hex | Use |
|---|---|---|
| Slate (ground) | #121514 | Page background; green-black like wet slate |
| Slate 2 | #1A1E1D | Raised panels |
| Line | #2B302E | Hairlines, panel edges, dotted drawings |
| Limestone | #ECE9E2 | Main text on dark; ground of the light interlude section |
| Mute | #9AA19E | Secondary text (passes contrast on slate) |
| Leak | #FF4B2B | Leaks, primary buttons, the one thing that matters per screen |
| Held | #8FB3A8 | Plugged / recovered states only |

## Type

- **Familjen Grotesk** 600–700 for display: 64–120px headlines on desktop (clamp), tracking −0.035em, line-height 0.95, sentence case.
- **Golos Text** 400/500 for body and UI: 17px body, 14px small, tabular figures for money and meters.
- Two families, four sizes per screen. No monospace.

## Signatures (what makes it ours)

1. **The vessel** — cross-section drawing with six labelled leaks; the hero and the story's spine.
2. **Flanged panels** — key panels have small bolt circles at the corners (our answer to Xirex's corner ticks).
3. **Leak meter** — a big figure that counts what's leaking per month, always captioned as an example estimate and linked to the calculator.
4. **Dotted flow lines** — every illustration is drawn in dotted strokes (our answer to Xirex's dotted geometry), with orange streams for leaks.
5. **The plug** — a ring that snaps over a hole; used in the logo, the cards, and the scroll animation.
6. **Oversized wordmark footer** — the vessel mark plus the name set edge to edge.

## Motion

- Scroll-driven, transform/opacity only: leaks drip in the hero; plugs seal them one by one through the story;
  the water line rises in the "Hold" section; slight parallax between the vessel's layers.
- Buttons and cards: 150–200ms hover (stream stops, ring closes). No bouncing, no auto-playing carousels.
- `prefers-reduced-motion`: everything renders in its final, plugged state.

## Photography

No stock photos of people, no AI faces. Xirex's blurred portraits become **real** photos later (the founder,
real Omaha clients with permission) in a slate-and-limestone duotone. Until then, drawings carry the page.

## Homepage wireframe (desktop → phone)

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│ [vessel mark] Holdwater      How it works  Solutions  Industries  Pricing   [Free leak audit ▸] │
├───────────────────────────────────────────────────────────────────────────────────┤
│ HERO                                                                              │
│  Stop losing customers.                                                           │
│  Plug your revenue leaks.                       (headline spans the full width)   │
│                                                                                   │
│  Short line: we find where customers slip away and plug each leak for you.        │
│  [Run a free leak audit ▸]  [Estimate your leak]          Leaking / month         │
│                                                            $18,400  (example)     │
│        ┌──────────── THE VESSEL (full-bleed drawing) ────────────┐                │
│        │  cross-section tank, six holes, orange streams fall to   │               │
│        │  the band's bottom edge, each labelled at its end        │               │
│        └──────────────────────────────────────────────────────────┘               │
├───────────────────────────────────────────────────────────────────────────────────┤
│ LEAK — "Where the customers go"                                                   │
│  sticky big title (left 5/12)   │  six leak rows (right 7/12): name · what it      │
│                                 │  looks like day to day · which plug fixes it    │
│                                 │  each row's stream stops as you scroll past it  │
├───────────────────────────────────────────────────────────────────────────────────┤
│ FIND — light limestone section — "The audit finds them"                           │
│  Sample audit sheet (printed-report look)       │  How it works in 3 sentences    │
│  Verified / Potential / Couldn't check tags     │  [Audit my website ▸] URL field │
│  (clearly labelled sample)                      │                                 │
├───────────────────────────────────────────────────────────────────────────────────┤
│ PLUG — "One plug per leak"                                                        │
│  asymmetric grid: one large card (Missed-call text-back) + five smaller           │
│  each card = dotted drawing of the leak, sealed; hover shows before → after       │
│  "Start with one. Add the rest when it pays."                                     │
├───────────────────────────────────────────────────────────────────────────────────┤
│ CONNECT — "Connected, they hold"                                                  │
│  one pipe route across the screen: first call → reply → estimate → booked →       │
│  job done → review → next job; a token travels the route on scroll                │
├───────────────────────────────────────────────────────────────────────────────────┤
│ HOLD — the vessel again, full; water line rises                                   │
│  What you see every month (report preview)  │  Founding clients: 3 Omaha spots,   │
│  calls answered, replies <1 min, estimates  │  setup waived, honest terms. Real   │
│  chased, reviews asked, est. recovered $    │  results appear here once shared.   │
├───────────────────────────────────────────────────────────────────────────────────┤
│ INDUSTRIES — giant type list: Plumbing  HVAC  Roofing  Landscaping  Cleaning      │
│  Remodeling — hover/tap reveals that trade's biggest leak and links its page      │
├───────────────────────────────────────────────────────────────────────────────────┤
│ PRICING — three horizontal rows (not cards): Starter $297 · Growth $597 ·         │
│  Complete $1,197 · single plugs from $99 · month-to-month                         │
├───────────────────────────────────────────────────────────────────────────────────┤
│ CLOSE — "Find your leaks." + website field + [Run the audit ▸]                    │
├───────────────────────────────────────────────────────────────────────────────────┤
│ FOOTER — links · contact · Now serving the Omaha metro (Omaha, Council Bluffs,    │
│  Bellevue, Papillion, La Vista, Gretna, Elkhorn)                                  │
│  [vessel mark] HOLDWATER — wordmark set edge to edge                              │
└───────────────────────────────────────────────────────────────────────────────────┘

Phone (390px): nav collapses to mark + [Audit] + menu. Headline (2–3 lines, ~44px), the vessel full width
with streams shortened and labels moved into a list under it, then both buttons full width. Every later
section stacks: title, picture, content. The pipe route turns vertical. Industries list stays giant but
scrolls sideways with snap. Footer wordmark scales to the screen width.
```

## Other pages (same system)

- **How it works:** the five verbs as a long scroll (Leak, Find, Plug, Connect, Hold), each with its drawing.
- **Solutions + one page per plug:** what it does, a live simulation, what it costs, which leak it plugs.
- **Industries + /omaha/{trade}:** the trade's leak math, local data with sources, the right package.
- **Audit:** one calm form column → progress → report (verified / potential / couldn't check) → email + book.
- **Calculator:** inputs left, result drawn large right (the vessel's leak meter), labelled estimate.
- **Pricing:** rows, plug add-ons, honest FAQ (contracts, cancellation, usage, A2P texting setup time).
- **About:** the founder, the why, real photos only.
- **Admin:** same palette, denser; tables first.
