# Design notes

## Concept: the pause sign

Two upright videos side by side make a pause sign. That's the logo, the hero, and the reason for the name: an ad has one job first, which is to make a thumb stop. The idea then runs through the site in working parts, never as decoration. Ads sit in pairs. A package is drawn as one bar per finished ad, so you count what you get. A closed question is a play sign and an open one is a pause sign. Lime means "playing" or "picked" and nothing else.

It wouldn't survive swapping the name for another business, which is the test.

## Directions considered

- **The pause sign** (chosen).
- **Call sheet.** Film-set paperwork: schedules, slates, tape. Dropped: too close to the work-order ticket on Fantastic Lettering and the forms on Sample Room.
- **Contact sheet.** Dark page, rows of frames, grease pencil. Dropped: close to WorldSwerve's light table, and a dark page with one bright accent is what most AI-made sites look like.

## Type

- **Bricolage Grotesque**, weight 800 only. Width 75 for headlines, about 92 for captions on ads, 84 for the wordmark. Sentence case. No single word picked out in another colour.
- **Commissioner** for everything you read.
- Both are open licence (OFL) and served from the site (`src/app/fonts`).

## Colour

Paper `#F6F4EF`, ink `#17191D`, coral `#FF6848`, lime `#B8E986`, grey-blue `#DDE4ED`. Coral fills the opening and the last call, and nothing between is a full block of it except small marks. One dark section: the mixer. Text on coral is always ink (6.1 to 1); white on coral fails contrast, so never use it.

## Signature parts

- **The hero pause sign.** Two players, one switch. Pausing either pauses both.
- **The player.** With a video it plays the video. Without one it steps a still through opening, middle and ask with hard punch-in cuts, the way a phone edit moves. Captions are white boxes with ink text, like captions made in the app. "Concept" never leaves the frame.
- **Same ad, different opening.** Three openings, two middles, two asks: pick and watch one script become twelve ads. It explains variations better than a paragraph.
- **How it works** as clips on an editing track, each starting where the last one ends.
- **Packages** as wide rows, not cards, with a bar for each ad.
- **Industries** as the first line we'd write for each one.

## Pictures

Every still is a 3D scene made in code for this site (`scripts/stills`, Blender's Python module), so there are no stock photos, no borrowed brands and no invented people. To remake one: `pip install bpy pillow fonttools`, run `prep.py`, then `scenes.py <name> 720 1280 80 1 final`, then `web.py`.

## Motion

Only the two hero ads start by themselves, once. Everything else waits for a tap. With reduced motion on, nothing starts by itself and the punch-in is off.

## Keep out

All-caps labels above headings, numbered sections, monospace labels, arrows on buttons, rounded cards in threes, fade-up on scroll, client logos or quotes we don't have, countdowns, "only 2 spots left".
