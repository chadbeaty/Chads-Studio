# Design notes

## Concept: the pause sign

Two upright videos side by side make a pause sign. That's the logo and the reason for the name: an ad has one job first, which is to make a thumb stop. The idea then runs through the site in working parts, never as decoration. A package is drawn as one bar per finished ad, so you count what you get. A closed question or row is a play sign and an open one is a pause sign. Lime means "playing" or "picked" and nothing else.

It wouldn't survive swapping the name for another business, which is the test.

## The pause, turned on competitors

Since January 1, 2027 the studio sells competitor ad research first. The same idea carries it: an ad somebody hasn't paused is a clue. Near the top of the home page is **the board**, a list of ads still running, each a bar that ends at today. It starts as three bars, one per brand on the same idea, and opens in place to all eight. Bars share one ink; the ones using the same idea go solid and the rest fade. Under it, always, is what the numbers can't show. The report a client gets is the same board with real brands and links.

## A calm home page

The owner found the first version busy and confusing (January 1, 2027): ten sections, all open, 18 phone screens. Now it's five parts: what we do with one button and one ad, the idea in three bars, three examples, the details as six shut rows, and the ask. A row gives a short answer while it's shut. Anything new goes on its own page first, and on the home page only as a row. A browser test holds the line on sections, words and length.

## Directions considered

- **The pause sign** (chosen).
- **Call sheet.** Film-set paperwork: schedules, slates, tape. Dropped: too close to the work-order ticket on Fantastic Lettering and the forms on Sample Room.
- **Contact sheet.** Dark page, rows of frames, grease pencil. Dropped: close to WorldSwerve's light table, and a dark page with one bright accent is what most AI-made sites look like.

## Type

- **DM Serif Display** (the owner's pick) for headlines, prices and the wordmark. One weight, sentence case, tight. It never goes below about 20px and never sits on an ad.
- **Commissioner** for everything you read, and for captions on ads (bold), so the ads look like ads.
- Both are open licence (OFL) and served from the site (`src/app/fonts`). The type printed on the made-up products is Bricolage Grotesque, used only inside the pictures.

## Colour

Paper `#F6F4EF`, ink `#17191D`, coral `#FF6848`, lime `#B8E986`, grey-blue `#DDE4ED`. Coral fills the opening and the last call, and nothing between is a full block of it except small marks. One dark panel: the mixer. Text on coral is always ink (6.1 to 1); white on coral fails contrast, so never use it.

## Signature parts

- **The board.** See above. Tap an idea to light up every ad that uses it. One sentence under it says the same thing in words, for people who can't see the bars.
- **They / We'd.** On the work page, every example is boiled down to what the market does and what we'd do.
- **The player.** With a video it plays the video. Without one it steps a still through opening, middle and ask with hard punch-in cuts, the way a phone edit moves. Captions are white boxes with ink text. "Concept" never leaves the frame.
- **One idea, twelve ads.** Three openings, two middles, two asks: pick and watch one script become twelve.
- **A month with us** as clips on an editing track that overlap, because the work does.
- **Packages** as wide rows, not cards, with a bar for each ad.
- **Industries** as the first line we'd write for each one.

## Pictures

Every still is a 3D scene made in code for this site (`scripts/stills`, Blender's Python module), so there are no stock photos, no borrowed brands and no invented people. To remake one: `pip install bpy pillow fonttools`, run `prep.py`, then `scenes.py <name> 720 1280 80 1 final`, then `web.py`.

## Motion

Only the hero ad starts by itself, once. Everything else waits for a tap. With reduced motion on, nothing starts by itself and the punch-in is off.

## Keep out

All-caps labels above headings, numbered sections, monospace labels, arrows on buttons, rounded cards in threes, fade-up on scroll, client logos or quotes we don't have, countdowns, "only 2 spots left".
