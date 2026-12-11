---
name: makeup-brush-at-store
description: Make the three-clip AI video ad series for a dropshipping product, first built for the Blush & Bloom makeup brush spinner. Clip 1 is a store reaction ("Don't show your girlfriend or wife this..."), where a couple spots the product on a shelf. Clip 2 is a first-person Christmas (or any occasion) unwrap that reveals it. Clip 3 is the same woman using it at home, showing the problem first and a clean result last. Swap the product, the people and the backgrounds, and keep the script and beats. Use when the owner says "makeup brush at store", "store boyfriend", "coffee not dropping store boyfriend" or "the couple at the store", asks for the store reaction / unwrap / demo videos for a new product, or wants the same video series with a different product. Uses Higgsfield (image and video generation) and ffmpeg.
---

# Makeup brush at store

A three-clip series for Reels and TikTok, all 9:16. The beats stay the same every time. These change per run:

- **Product:** what it is, what it looks like, and what "dirty → clean" (or "problem → fixed") means for it.
- **Cast:** the woman and her partner. Same two people in every clip of one run.
- **Backgrounds:** the store aisle, the living room and the room where it's used.
- **Occasion:** Christmas by default. Could be a birthday, Valentine's Day or Mother's Day.

The first run is in `softreset/content/` (ad-01-faint, ad-02-unwrap, ad-03-clean). Look at it when unsure how something should look.

Related skills: `coffee-drop-store` (one woman, she drops her coffee when she sees it, no partner) and `problem-vs-solution` (split screen, old way vs. the product).

## Step 0: Get the inputs

Get these from the owner's message or the store. Ask only for what you can't find.

1. **Product photos:** 2 to 3 clear shots from the supplier page or store: the full kit, the product standing alone, and the product in use. These matter most, because the video copies them.
2. **Product description in plain words:** colors, parts and size, e.g. "white spinner handle with rose-gold ring, blush silicone collars, clear jar with blush rim, blush stand." Write it once and paste the same words into every prompt.
3. **The demo story** for clip 3: the "before" (gross, broken, messy), the action, and the "after" (clean, fixed). If the product has a finishing step, like the spin-dry, list it as its own beat.
4. **Cast and settings:** use the owner's picks. If they gave none, choose your own and say what you chose. Don't reuse the last run's people unless asked.
5. **Caption for clip 1.** The default is `Don't show your girlfriend or wife this... 😳😤`. Adapt the wording to the product's buyer if needed, e.g. `Don't show your boyfriend this...`.

Save everything for the run in `<brand>/content/<product-slug>/` with folders `refs/`, `gen/`, `raw/` and one `SHOTLIST.md` per clip.

## Step 1: Upload the product photos to Higgsfield

Use `media_upload`, then PUT the file with curl, then `media_confirm`. Record each media ID in the shot list so later runs can reuse them.

## Step 2: Make the cast still

- One still image fixes her face and outfit for all three clips. Use `nano_banana_2_1` or `gpt_image_2_6`, 9:16, high quality, about 2 credits.
- Write a full-body photo prompt: realistic iPhone photo, both people standing in the store aisle, everyday clothes, her holding a coffee. The template is in `references/prompts.md`.
- Make 2 versions, pick the most natural one, and record its job ID. Show it to the owner if they're around. If not, pick one and keep going.

## Step 3: Generate the three clips

- Model: `seedance_2_5` in mode `omni_reference` with `image_references`, 9:16, 720p.
  - 8 seconds costs 56 credits; 12 seconds costs 84. Half usually comes back as cashback.
  - Run `estimate_video_cost` first if you're unsure.
- References for each clip:
  - **Clip 1, store reaction:** cast still and 2 product photos. 8s.
  - **Clip 2, POV unwrap:** 2 product photos. Hands only, in the same sleeves as the cast still. 8s.
  - **Clip 3, use demo:** cast still and all 3 product photos. 12s, because it has the most beats.
- Prompts are in `references/prompts.md`. Fill in every `{slot}`, and keep the time-coded beats.
- You can start all three at once with `generate_video_batch`, then `jobs_wait`.

## Step 4: Check each clip before showing it

Pull frames with ffmpeg (for example 1 frame per second into a contact sheet) and look at them. Re-generate if any of these fail:

- The product matches the photos: colors, parts and size compared with a hand.
- Clip 1: she stays standing. He reacts like he found the gift. The camera ends on the product shelf.
- Clip 2: no face shown. The product comes out of the box clearly at the end.
- Clip 3:
  - Disgusted face at the start.
  - Every action beat is visible (for the brush: into the water, spin, lift above the water but still inside the jar, spin dry).
  - The last shot has the clean result in sharp focus, with her face soft behind it.
- No garbled text, logos or brand names anywhere in the frame.

## Step 5: Finish

- **Sound effects, no music (owner's choice, 2026-12-05).** The video model's own audio mixes music into the sound effects, and stem splitting can't pull them apart. So:
  1. Drop the original audio: `ffmpeg -i raw.mp4 -an -c:v copy clip-silent.mp4`.
  2. Generate foley for each clip with Higgsfield `seed_audio_1_5` in mode `generate`, with the clip's video job as `video_references`. Use a prompt that starts "Realistic foley sound effects only, perfectly synced to the reference video, NO music, no melody, no speech or words:" and then lists the clip's sounds. That costs about 4 to 5 credits a clip.
  3. Put it under the video, normalized: `ffmpeg -i clip.mp4 -i sfx.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-16:TP=-1.5:LRA=11,apad" -c:a aac -b:a 192k -shortest out.mp4`.

  Keep the silent version too, in case the owner wants a trending sound in the app instead.
- **Caption on clip 1:** render the caption as a transparent PNG with `scripts/caption.html` and `scripts/render-caption.cjs`, then burn it in with `scripts/finish.sh raw.mp4 out.mp4 caption.png` (drops the audio too). Never let the video model write the text; it garbles letters.
- Send the finished files with `SendUserFile`. Commit them on the session branch, with job IDs and prompts in each `SHOTLIST.md`.

## Lessons from the first run (follow these)

- **Product size:** say how big it is next to a hand, e.g. "palm-sized". For the brush, the owner wanted a small dome blush brush about half the size of the model's first pick. Run 2 still came out with a full-size brush: put the size in the cast or prop description and again in the final beat.
- **Finishing step as its own beat:** the spin-dry needed its own time slot and exact wording ("lifted above the waterline but still inside the jar, spins dry") before the model showed it. On run 2 a low side angle at the jar still let the brush spin just above the rim, so for the spin-dry ask for the camera to look down into the jar from slightly above, with the jar rim visible above the bristles.
- **Focus on the result:** end on a slow push-in with the clean item in sharp focus and her face blurred behind it.
- **No faint:** clip 1 was first written with her fainting. The owner dropped it, so she just stops, eyes wide, hand over her mouth.
- **Matching clothes:** use the same sleeves and nails in clip 2 as on the cast still, so the clips cut together.
- **Sound effects, no music** by default (see Step 5).
- **Product-in-hand still for clip 3 (run 3 lesson):** before clip 3, make a still of her holding the product assembled for use (for the brush: the spinner with one dirty brush already clicked into the collar) with the clean-water jar on the counter, and use it as the first reference. Without it the model invented a different device and added a second brush. Say "only ONE brush, attached the whole time".
- **The old way stays dirty:** if there's a "before" clip with a home remedy, it has to fail on camera. For the brush, end on a fingertip wiped across the bristles with makeup on it.
- **Happy, not scared:** for the store reaction ask for a delighted squeal, big smile and hands on cheeks, or the model gives a shocked, fearful face.
- **Captions (owner's style):** no box behind the text. White text, about 34px, with a soft dark outline and shadow, placed low over her clothes and never on a face. Check it on frames from every beat before burning it in. The hook caption goes on every clip of the set, not just the first.
- **Directions match:** where she looks when she notices it, where she points and where the camera pans must all be the same side. Check frame by frame. A free fix for a wrong-way glance is mirroring that shot (`hflip`) if nothing readable is in it.

## Honesty rules

- These are AI skits. Don't caption anyone as a real customer, and don't write the post like a review.
- The store shelf is part of the skit. Don't say the product is sold in stores.
- If Instagram adds an "AI info" label, leave it.
- Caption ideas: `he already knows what he's getting me 😌 link in bio` (clip 1), `best gift I got this year` (clip 2, only as a skit line, never as a real review), `the water doesn't lie 🤢➡️✨` (clip 3).
