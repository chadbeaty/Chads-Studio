---
name: coffee-drop-store
description: Make the "coffee drop at the store" AI video ad set for a dropshipping product, first built for the Blush & Bloom makeup brush spinner (run 3). One woman, no partner, no talking. Clip A is the old way failing at home (she tries a home fix and it stays dirty). Clip B is the store reaction (she's walking through a department store with a coffee, sees the product, drops the coffee, it splashes, she gasps with a frozen delighted face, the camera whips to the product in a case). Clip C is the clean demo with the product (problem first, clean result last). It also covers the combined edit (store reaction cut straight into the demo) and a no-text version. Use when the owner says "coffee drop", "coffee dropping store", "the store one where she drops her coffee", or wants this set for a new product. Uses Higgsfield (image and video generation, Epidemic Sound effects) and ffmpeg.
---

# Coffee drop at the store

One woman, three clips, all 9:16, and the owner's favorite edit: the store reaction cut straight into the demo. The first run is in `blushbloom/content/brush-spinner-run3/` (its `README.md` has every job ID and lesson). Look at it when unsure how something should look.

For the couple version (she spots it, her boyfriend grins like he found the gift, no coffee drop) use the `makeup-brush-at-store` skill instead.

What changes per run: the product, the woman, the store and the two bathrooms (or whatever room the product is used in). The beats stay the same.

## Owner's rules for this set (all from feedback on run 3)

- **No talking. Ever.** Not even lip movement that looks like talking. In the store she gasps with her mouth frozen in an "O", then a frozen grin. Put "She NEVER speaks in this video. No talking, no words, no lip movement like speech" in every prompt, and drop every quoted line from the prompt (the model speaks quoted words).
- **Happy, not scared.** Delighted, eyes sparkling, hands on cheeks. Not shocked or fearful.
- **Directions match.** Where she looks when she notices it, where she points, and where the camera whips must all be the same side. Check frame by frame. A free fix for a wrong-way glance or walk is mirroring that shot (`hflip`) when nothing readable is in it. Run 3 mirrored the first 2.75s of the store clip.
- **The old way fails on camera.** The home fix ends with her wiping a fingertip across the bristles and lifting it to the lens covered in makeup. The brush never looks clean.
- **One product, attached the whole time** in the demo. Make a "product in hand" still first (Step 2) or the model invents a different device and adds a second brush.
- **Sound effects only, no music, no voice lines.**
- **Captions:** no box behind the text, never on a face, the hook on every clip. Run 3's hook: `The perfect gift for a girl doesn't exi.... 🙏🏼😍😃`.
- Show the owner the cast and bathroom stills before rendering any video. Never spend Higgsfield credits without the owner's go-ahead.

## Step 0: Inputs

1. Product photos (2 to 3: kit, product alone, product in use). Upload with `media_upload`, PUT with curl, `media_confirm`. Record media IDs.
2. The product in plain words, pasted the same way into every prompt.
3. The "dirty → clean" story, including any finishing step (for the brush: the spin-dry inside the jar).
4. Cast: one woman. Run 3 was "about 40, pretty and natural, honey-brown highlighted hair". Ask the owner, or pick and say what you picked.

Save the run in `<brand>/content/<product-slug>-<run>/` with `gen/`, `raw/`, `covers/` and a `README.md`.

## Step 1: Cast still

`nano_banana_2_1`, 9:16, 2k, count 2: full body in the store holding a takeaway coffee. Template in `references/prompts.md`. Show both to the owner and use the one they pick for every clip.

## Step 2: Product-in-hand still (for the demo)

Same woman, waist up, in the demo bathroom, holding the product assembled for use with the dirty item already on it, clean-water bowl on the counter. Make 2, pick one. This still is the first reference for clip C.

## Step 3: The clips

Model `seedance_2_5`, mode `omni_reference`, 9:16, 720p. 8s is 56 credits, 12s is 84; about half comes back. Prompts are in `references/prompts.md`.

- **A, the old way (8s):** cast still only. Ordinary bathroom (different from the demo one). Disgust at the lens → rinse under the faucet → paper towel → extreme close-up of the dirty fingertip → "seriously?" look.
- **B, coffee drop (8s):** cast still + 2 product photos. Walk and sip → glance and stop → cup slips → low floor angle as it splashes → frozen gasp, hands on cheeks, frozen grin → whip pan to the product in a lit glass case.
- **C, clean demo (12s):** product-in-hand still + in-use photo + kit photo. Shows dirty → into clean water → close-up from above as it spins and the water goes cloudy → lift halfway, spin dry inside the bowl → out clean, big surprised smile → clean bristles in sharp focus, her face blurred behind.

Check every clip with a contact sheet (`ffmpeg -i clip.mp4 -vf "fps=2,scale=270:-1,tile=6x3" -frames:v 1 sheet.jpg`) against the rules above before showing it.

## Step 4: Sound effects (free)

Use the Epidemic Sound library through Higgsfield. It costs no credits:

1. `search_sound_effects` for each sound, then `download_sound_effect` (one download per sound per video), then curl the URL.
2. Find each sound's start with a loudness envelope (decode with ffmpeg to 8 kHz mono, RMS per 50 ms), and the video's moments with scene detection (`select='gt(scene,0.2)',showinfo`) plus frame sheets.
3. Place each sound with `adelay` in one `amix` (`normalize=0`), then `loudnorm=I=-16:TP=-1.5`.

Sounds that worked on run 3 (search words in quotes):
- Store: "shopping mall indoor ambience crowd" low under the walk, "water splash spilled on floor" on the cup hit, "woman gasp" on the face, "fast whoosh whip" on the pan.
- Old way: faucet running, rubbing, paper towel.
- Demo: "female disgusted" (one short "ew", soft) on the dirty brush, a quiet brown-noise room tone so the bathroom isn't dead silent, "electric toothbrush small motor whirl" looped with `acrossfade` for the spin, "water swirl small" under it, a second gasp and "magic shimmer twinkle" on the clean reveal.

The older paid route (Higgsfield `seed_audio_1_5` foley from the clip's video job, about 4 to 5 credits a clip) is in the `makeup-brush-at-store` skill.

## Step 5: Captions and covers

Render the hook as a transparent PNG (`makeup-brush-at-store/scripts/caption.html` and `render-caption.cjs`) and burn it in with `makeup-brush-at-store/scripts/finish.sh`. White, about 34px, soft outline, low over her clothes. Keep the uncaptioned files.

Cover: pull the best face frame (`ffmpeg -ss <t> -i clip.mp4 -frames:v 1 -q:v 2 covers/cover.jpg`). The owner likes the wide-eyed surprised face.

## Step 6: The combined edit (the owner's favorite)

Store clip B straight into demo clip C, about 13 to 14s. Run 3's cut, in source frames at 24 fps:
- Store (raw clip B): frames 4-66 mirrored, then 66-122, then 138-186 (drops the wrong-way glance).
- Demo (raw clip C): frames 20-50 (disgust), 93-146 (into the water and spin), 194-214 (lift out), 236-289 (clean reveal).

Build it with `trim=start_frame:end_frame` per piece, `concat`, `scale=1080:1920:flags=lanczos`, then add the sound track. End text: "Comment BRUSH / Link in bio!" (only if the owner will answer the comments).

**No-text version:** never blur or paint out burned-in text. Rebuild the same cut from the raw clips. If the owner edited it themselves, find their cut points by matching every frame of their edit against the raw clips (downscale to 36x64 gray, mask the caption band, smallest difference wins; try mirrored too), then rebuild from the raws.

## Step 7: Deliver

Send with `SendUserFile`, commit on the session branch, and write job IDs, cut points and sounds into the run's `README.md`. Post captions: short hook, a reason to buy now, "Link in bio", five hashtags on their own line.

## Honesty rules

These are AI skits. Don't present her as a real customer, don't write the post like a review, and don't say the product is sold in stores. Leave any "AI info" label Instagram adds.
