---
name: problem-vs-solution
description: Make the six-scene "The problem... / Vs.. / The solution" AI video ad for a dropshipping product, first built for the Blush & Bloom brush spinner (run 4, 2026-12-05). One woman, close-up and no talking. Scenes 1-3 show the problem (struggling at the sink, soap and mess, fed up), scene 4 introduces the product, scenes 5-6 show it working with ease and her thrilled reaction to the clean result. Hook captions "The problem...🤦‍♀️", "Vs..", "The solution 🤭💕". Also has the side-by-side split-screen variant (hand washing vs. the product). Use when the owner says "problem vs solution", "close up problem vs solution", "the problem the solution video", "split screen", or wants this format for a new product. Uses Higgsfield (image and video generation) and ffmpeg.
---

# Problem vs. solution (six scenes, close-up)

About 25s, 9:16, one woman, she never talks. The first run is `blushbloom/content/brush-spinner-run4/problem-solution-sfx.mp4` (its `README.md` has every job ID). Look at it when unsure how something should look.

| Scenes | What happens | Caption |
|---|---|---|
| 1-3 (clip A, 12s) | Struggling with the dirty items at the sink; soap, foam, dirty water and mess everywhere; she looks into the lens totally fed up. They never come clean. | `The problem...🤦‍♀️` |
| 4 (clip B, 6s) | The product is introduced: her hands set the kit on the counter, slow push-in hero shot. | `Vs..` (higher up, on the wall above the product) |
| 5-6 (clip C, 10s) | Effortless use: into clean water, spin, water turns cloudy, spin dry, out perfectly clean; gasp, thrilled grin, clean item in sharp focus with her face blurred behind. | `The solution 🤭💕` |

The hooks came from a reference reel the owner liked (text only, not its scenes or product).

## Owner's rules

- **She never talks.** No speech, no lip movement like talking. Gasps and sighs only, mouth held still.
- **The problem stays a problem.** The brushes never come clean in scenes 1-3.
- **One product, attached the whole time** in scenes 5-6. Use a product-in-hand still as the first reference.
- **Captions:** big white bold text with a black outline, no box, low on the frame (y about 930 of 1280) so it never covers her face. Check every caption on frames from each scene.
- **Sound effects only, no music.**
- Show the owner the cast and product stills before rendering video. Never spend Higgsfield credits without the owner's go-ahead.

## Steps

1. **Inputs:** 2 to 3 product photos (upload with `media_upload`, curl PUT, `media_confirm`), the product described part by part, and what "dirty → clean" means for it. Save the run in `<brand>/content/<product-slug>-<run>/` with `gen/`, `raw/` and a `README.md`.
2. **Cast still** (`nano_banana_2_1`, 9:16, make 2): waist-up at her bathroom sink, a few dirty items in a cup. Run 4: a woman about 30, black hair in a loose claw clip, oversized heather-gray sweatshirt with sleeves pushed up, moody bathroom with deep navy vertical tile, walnut vanity, brass faucet and round brass mirror. Use a new person and room each run.
3. **Product-in-hand still:** same woman holding the assembled product with ONE dirty item fitted, clean-water bowl and stand on the counter, "curious, hopeful half-smile". Optional **hero still**: the kit on the counter, her hand reaching in, the top third calm and blurred (room for "Vs..").
4. **Clips** (`seedance_2_5`, `omni_reference`, 9:16, 720p; prompts in `references/prompts.md`): A 12s (cast still), B 6s (hold still + 2 product photos), C 10s (hold still + in-use photo + kit photo). About 154 credits for all three; check with `estimate_video_cost`. If credits run short, scene 4 can be a free slow push-in on the hero still: `ffmpeg -loop 1 -i hero.png -vf "scale=2160:3840,zoompan=z='1+0.0016*on':x='iw/2-(iw/zoom/2)':y='ih*0.52-(ih/zoom/2)':d=75:s=720x1280:fps=25" -frames:v 75 scene4.mp4`.
5. **Check** each clip with a contact sheet (`fps=2,scale=180:-1,tile=8x3`) against the rules.
6. **Captions:** `node scripts/caphook.cjs 'The problem...<span class="e">🤦‍♀️</span>' cap-problem.png`, `node scripts/caphook.cjs 'Vs..' cap-vs.png 300 84`, `node scripts/caphook.cjs 'The solution <span class="e">🤭💕</span>' cap-solution.png`. Overlay each on its part (`scale=720:1280,fps=24` then `overlay`), then join the three parts with the concat demuxer.
7. **Sound:** free from the Epidemic Sound library through Higgsfield (`search_sound_effects`, `download_sound_effect`, place with `adelay`; see the `coffee-drop-store` skill, Step 4): faucet, rubbing bristles, soap pump, squelchy foam, dripping, a frustrated exhale; a whoosh on scene 4; button click, small motor whir, water swish, droplets on glass, a delighted gasp. Or the paid route: `seed_audio_1_5` foley from each clip's video job (about 4 to 5 credits a clip). Normalize to `loudnorm=I=-16:TP=-1.5`.
8. **Deliver** with `SendUserFile`; commit with job IDs in the run's README. Keep a silent copy.

## Variant: side-by-side split screen

The old way on the left, the product on the right, playing at once; "Done ✓" pops on the right before "Still dirty…" on the left. About 8s and free when an old-way clip and a demo clip already exist. First run: `blushbloom/content/brush-spinner-run3/splitscreen-handwash-vs-spinner.mp4`. Files in `scripts/split-screen/`: edit text and colors in `overlay.html`, render with `node render.cjs` (writes `bg.png`, `bg-nocap.png`, `done.png`, `dirty.png`), then run `build.sh <bg.png> <out.mp4>` from the run folder (clip paths, cut points and tag times are at the top). Panels are the full frame at 528x939, x=8 and x=544, y=546; keep the bottom 400px clear for Instagram's buttons. Always make a no-headline copy too.

## Honesty rules

AI skits: don't present her as a real customer or write the post like a review. Don't claim a cleaning time the video doesn't support.
