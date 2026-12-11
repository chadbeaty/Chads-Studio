---
name: problem-vs-solution
description: Make a "problem vs. solution" split-screen video ad for a dropshipping product, first built for the Blush & Bloom brush spinner (2026-12-11). Left panel shows the old way struggling (hand washing, still dirty), right panel shows the product doing it fast (spin, clean), both playing at once; a "Done ✓" tag pops on the right while the left is still going, then a "Still dirty…" tag on the left. Usually costs nothing because it reuses an existing old-way clip and demo clip. Also lists the other close-up problem/solution formats (old way vs. new way, result first, gross-out hook, satisfying demo). Use when the owner says "problem vs solution", "split screen", "close up problem vs solution", "hand washing vs", "before and after video", or wants this format for a new product. Uses ffmpeg and Playwright; Higgsfield only if a clip has to be made.
---

# Problem vs. solution (split screen)

A short (about 8s) 9:16 video: the old way on the left, the product on the right, side by side. The product finishes first, and that's the whole sell. First run: `blushbloom/content/brush-spinner-run3/splitscreen-handwash-vs-spinner.mp4` (and `-nocaption.mp4`), source in `blushbloom/content/brush-spinner-run3/splitscreen/`.

## What you need

1. **A "problem" clip:** the old way failing, about 8s. For the brush: rinse at the sink, paper towel, fingertip wiped across the bristles comes away covered in makeup, annoyed face. If none exists, make one with the clip A prompt in `.claude/skills/coffee-drop-store/references/prompts.md`.
2. **A "solution" clip:** the product working, problem first and clean result last (clip C in the same file).
3. Use the **raw, uncaptioned** clips, so no old caption shows in the panels.

If both clips exist, this costs zero credits. Only ask the owner about credits if a clip has to be generated.

## Layout (1080x1920)

- Background: the brand's light color (Blush & Bloom: blush #F6DCDD).
- Headline at the top (y about 250), in the brand's display font (Bodoni Moda, plum #3B1F2B, "vs." in italic rose #B04F64). Run 1: "Hand washing *vs.* 10 seconds". Always make a second version with no headline so the owner can add their own text.
- Labels over each panel in the text font (Jost): "Hand washing 😩" and "Bloom Spinner ✨".
- Two panels, each the full frame scaled to 528x939 (no cropping), at x=8 and x=544, y=546.
- Tags near the bottom of the panels: "Done ✓" (rose) on the right when the product's clean result first appears, "Still dirty…" (plum) on the left when the old way's dirt shows. Done comes first.
- Keep the bottom 400px free of anything important; Instagram's buttons and caption cover it.

## Steps

1. **Pick the moments.** Make a frame sheet of each clip (`ffmpeg -i clip.mp4 -vf "fps=2,scale=270:-1,tile=6x3" -frames:v 1 sheet.jpg`). For the right panel, cut the demo down to: dirty item shown, spin, lift out, clean reveal (about 6.5s), then hold the last frame (`tpad=stop_mode=clone`) until the left side ends. The left side plays its whole struggle (about 7.7s).
2. **Render the overlays.** Edit the text and colors in `scripts/overlay.html`, copy it and `scripts/render.cjs` into the run folder, and run `node render.cjs`. It writes `bg.png`, `bg-nocap.png`, `done.png` and `dirty.png`.
3. **Build.** Adapt `scripts/build.sh` (segment times, tag times) and run it once per background. It overlays both panels on the background, adds the tags with `enable='gte(t,…)'`, and mixes both clips' sound-effects tracks (each at 0.8, short fades on every cut, `loudnorm=I=-16:TP=-1.5`).
4. **Check** a frame sheet of the result: the panels line up, the tags don't cover a face or the product, and Done appears before Still dirty.
5. **Deliver** both versions with `SendUserFile`, commit them, and note the cut points in the run's README. Suggested post caption: `Hand washing vs. 10 seconds 🤯 I'm never going back. Link in bio` plus five hashtags on their own line.

## Other close-up problem/solution formats (same footage, all free)

- **Old way vs. new way:** the problem clip, then a hard cut to the solution clip. Caption: "How I used to clean my brushes vs. now".
- **Result first:** open on the clean result, then jump back to how dirty it was, then the spin. Caption: "This brush was disgusting 10 seconds ago".
- **Gross-out hook:** open tight on the dirt and the cloudy water, then the clean result. Caption: "This is what's on your face every day".
- **Satisfying demo:** only the spin, the swirling water and the clean pop-out, no story. Caption: "Wait for it...".

Every version has to show what the product does. Most viewers only see one video.

## Rules

- Sound effects only, no music, no talking. Free sounds: Higgsfield `search_sound_effects` / `download_sound_effect` (Epidemic Sound library, no credits).
- Never blur or paint over old burned-in text; rebuild from the raw clips.
- Don't claim a time the video doesn't support. "10 seconds" is fine for the brush spinner; check for a new product.
- AI skits: don't present anyone as a real customer.
