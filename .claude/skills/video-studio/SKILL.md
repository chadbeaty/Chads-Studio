---
name: video-studio
description: The owner's automated organic dropshipping video workflow (adapted from Jake Dabrowski's Claude workflow). From a reference product (competitor screenshot, video or listing photo) it makes clean reference images, cast and box references, plans hooks and B-roll with the owner, generates every clip at once on Higgsfield (MAGI-2, the owner's pick) or Kie.ai, then edits finished TikTok/Reels videos itself (hook text, beat-drop cut, B-roll pacing, call to action), checks them, delivers them to Google Drive and drafts the posts. Use when the owner says "check my setup", "run the video workflow", "make videos for this product", "new product", sends a competitor video or product photo to recreate, asks for hooks, B-roll, reference images or an edit, or asks what was made before for a product.
---

# Video Studio

The owner is the creative mind; you execute. They talk, you do the clicking. Batch everything, ask
multiple-choice questions before spending credits, and never make the same mistake twice.

Read first, every time: `references/style.md` (house editing style), `references/lessons.md` (fixes),
then the private memory doc in Drive (below). `references/jake-workflow.md` is the source this copies.

## Where things live
- **This skill (public repo):** workflow, scripts, prompt templates (`prompts/`), house style, generic lessons.
  The repo is public: never write product names, suppliers, brand names or results here.
- **Google Drive, private (via the Google Drive connector):** folder `Video Studio/`
  - `Video Studio Memory` (Google Doc): every product (name, angle, ICP, references chosen, hooks made, keepers,
    texts used, results the owner reports, product-specific fixes). Read it at the start (`read_file_content`),
    update it at the end with the Google Docs connector (`update_doc`), adding to the right section.
  - `Inbox/`: the owner drops competitor videos, screenshots, product photos and songs here from their phone.
  - `Videos/<YYYY-MM-DD> <product>/`: finished videos (and `refs/` with the approved reference images).
- **Working files in the session:** `~/studio/<YYYY-MM-DD>-<product-slug>/` with `inbox/ refs/ clips/ edit/ final/`.
  Sessions are temporary: anything worth keeping goes to Drive before the session ends.
- **Higgsfield (default for video clips, owner's choice 2026-12-18: MAGI-2 is cheaper):** a connector, so no key.
  Credits come from the owner's Higgsfield plan; check with the Higgsfield `balance` tool.
- **Reference photos are free by default (owner's ask):** supplier photo cut out onto white here, extra shots
  (cast, box, other state) made by the owner in the Gemini app from a prompt you write, dropped in `Inbox/`.
  vidIQ daily credits (`vidiq_daily_credits_claim`, then `vidiq_image_generate`) are the automatic backup.
  Paid image models (Kie, Higgsfield) only when the owner says so.
- **Kie.ai key (optional backup engine):** saved as a network secret for `api.kie.ai` and `kieai.redpandaai.co` (the proxy adds it). Never
  ask for it in chat. If it's missing, use the `request_credential` tool for each host.

Getting files: search Drive (`title contains`, newest first) for what the owner says they uploaded. Files up to
~20 MB: `download_file_content` and decode the base64 to disk. Bigger: ask them to set that one file to "Anyone
with the link", then `curl -L "https://drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t"`,
and tell them to switch it back after. Sending files to Drive: `create_file` with `base64Content` set to a file
reference `sha256:<hex>:<absolute path>` and `disableConversionToGoogleType: true`.
Showing things: `SendUserFile` (display "render") puts images and contact sheets on the owner's phone right
away; that's this setup's "pop it up on my screen".

## The run

### 0. Check setup (when asked, or at the start of a product)
`bash scripts/check_setup.sh`, plus confirm the Drive folder opens and check Higgsfield credits (Higgsfield
`balance` tool). Report in plain words: ready / what to fix.

### 1. Product intake
Get the competitor clip or screenshots and the product page if there is one. If it's a video, pull a frame
every ~0.5 s around each cut (`ffmpeg -vf fps=2`) and look at them. Write a one-paragraph read: what the product
is, who buys it (ICP: often not the user, e.g. mom buys for the kid), the angle the competitor uses, and the
shot list of their video. Never re-upload or re-cut a competitor's video: everything is made from scratch.

### 2. Clean reference image (the base of every clip)
Free first (owner's rule). If there's a clear supplier or listing photo, `python3 scripts/cutout.py photo.jpg
--out refs/` cuts the product onto plain white (add `--aspect 9:16` or `--bg none` if needed). Look at it and send
it with `SendUserFile`: check thin parts (straps, cables, clear plastic) weren't clipped.
If no usable photo exists, or a shot needs a new angle: write the prompt from `prompts/ref-product-clean.md`
(parts inventory and geometry first: that detail is what makes it come out right), give it to the owner ready to
paste into the free Gemini app with the photo attached, and pick up the result from Drive `Inbox/`. Backup without
the owner: claim vidIQ daily credits and use `vidiq_image_generate`. Paid engines (Kie `--live`, Higgsfield) only
when the owner says so. Make 2, owner picks. If it's off, they say what's wrong; fix that part and redo only that.

### 3. Show and tell → shot plan
Owner sends a screenshot per competitor clip and says what happens in each, plus their own twists. Turn it into
a shot plan table: for each shot, the template, slots, refs, and what's different from the competitor.
Default package: **3 hooks + 3-4 shared B-roll** (2 lifestyle in the niche setting, 1 how-it-works, 1 proof).
Pick the 3 hooks that fit THIS product from `references/hooks.md` (Jake's 3-2-1 / unboxing / run-to-store are only
one option) and propose them with a one-line reason each. Every product gets its own buyer, settings and words:
work them out from the product, never reuse another product's. Suggest niche-specific settings (a travel product →
packing for a trip; a kitchen gadget → a messy weeknight dinner). Ask only what's undecided, as multiple choice: cast look, store, brand name on the box,
settings. Decide which extra references are needed: other product state (`ref-product-state.md`), cast
(`ref-cast.md`), box (`ref-box.md`). Make them the same free way as step 2 (one Gemini prompt card per image,
all at once), 2 copies each, owner picks.

### 4. Generate everything at once
Write `jobs.json` (format in the `scripts/kie.py` header): every hook and B-roll, `count: 2`, 9:16, 5 s.
Dry-run first: `python3 scripts/kie.py batch jobs.json --out clips/` checks every prompt (unfilled slots,
missing references, banned-vs-asked contradictions, length) and sends nothing. Fix what it flags.

**Higgsfield MAGI-2 (default).** Model `magi_2`: 1080p, 4-30 s, up to 10 reference images, about 2.5 credits a
second (5 s = 12.5). Leave its sound off (`generate_audio: false`): the song goes on in the edit.
1. Upload the approved refs: `media_upload` (all files at once), `curl -X PUT` each file to its upload URL,
   `media_confirm`. Write `refs/media.json` mapping each ref path to its media id.
2. `python3 scripts/hf.py plan jobs.json --media refs/media.json --out clips/` builds the requests (groups of 12)
   and an estimate; it turns `@image_N` into "reference image N".
3. Confirm with `estimate_video_cost` (one shot, `count` = copies), show the owner the shot list and total
   credits, get a yes. Then `generate_video_batch` once per group, exactly as planned.
4. `jobs_wait` in groups of 12 until all done; save each reply to `clips/hf-wait-N.json`. Then
   `python3 scripts/hf.py fetch clips/hf-wait-*.json --plan clips/hf-requests.json --out clips/` saves
   `NAME_01.mp4`, `NAME_02.mp4`. Show the batch once with `show_generation_by_ids`.
A failed job comes back with a reason: fix that prompt and rerun only that shot. Never retry a billing refusal
on another balance without the owner's yes.

**Kie.ai (backup, needs the key).** `python3 scripts/kie.py batch jobs.json --out clips/ --live` (in the
background). Models `kling4-ref` (Kling 4.0 reference-to-video), `h3-ref`, `kling45-i2v`. Kie logs real credits in
`kie-log.jsonl` (1 credit ≈ $0.005).

Record which model wins for which shot type in `references/lessons.md`.

### 5. Review
Make one contact sheet per clip (3-4 frames) and send them; also upload the clips to Drive
`Videos/<date> <product>/clips/` so they can watch on their phone. The owner names keepers ("first 3-2-1, second
unboxing..."). For a bad clip: they say what's wrong; fix the template slot or BANNED line, regenerate only that,
and log the fix.

### 6. Music
Owner gives the song as a file (a saved TikTok/Reel using the sound is fine) in Drive Inbox, plus where the beat
drop is. YouTube links don't download from cloud sessions. A TikTok/Instagram link can work through vidIQ:
`vidiq_video_upload` with `url` → download its `videoUrl` → use that file. Otherwise fall back to the file.
`python3 scripts/audio.py SONG --out edit/song.m4a --drop 0:57` → reports BPM and whether the loudness jump agrees
with their drop. If it disagrees, tell them and ask which to use.

### 7. Edit plan
Ask for (or propose) the hook text and the call to action (`references/style.md` formulas). One EDL per hook in
`edit/`: hook shot, then the shared B-roll (best 2 s of each, `in` set to where the motion is), `drop_on: 1`,
`broll_beats: 2`, texts. Remember owner notes like "B-roll no longer than 2 s".

### 8. Render and check
`python3 scripts/edit.py edit/edl-321.json final/<product>-321.mp4` then `python3 scripts/verify.py final/<product>-321.mp4`.
Look at every `.sheet.jpg` yourself: text readable and in place, product looks right, cuts clean. Fix and
re-render before showing. Then send the sheets and upload the finals to Drive.

### 9. Post drafts
Upload each final to vidIQ (`vidiq_video_upload` with `localFile`: run the command it returns, then call again
with the `uploadId`), then `vidiq_social_post_draft_create` per brand account
(`vidiq_social_account_list` for ids; connect missing ones with `vidiq_social_account_connect` only when the owner
asks). Caption: one short line + 3-5 niche hashtags. Set the AI-generated label (TikTok `isAiGenerated`,
Instagram `isAiGenerated`) since the people are AI. TikTok privacy, comments and music confirmation are the
owner's choice: ask. Never publish without the owner's yes.

### 10. Save memory
Update the Drive `Video Studio Memory` doc (product section: refs chosen, prompts' slot values, keepers, texts,
song + drop, files, open ideas). Add generic fixes to `references/lessons.md` and template changes to `prompts/`,
then commit and push them (no product details). Tell the owner in two lines what was made and where it is.

## Rules
- Ask before spending: show the job list and credit estimate, get a yes. Never regenerate something already
  approved unless asked.
- Plain, short updates to the owner (not a developer). They talk via dictation: read past typos.
- Every new hook type or shot that works becomes a template in `prompts/`. Every correction becomes a lesson.
- Never present AI people as real customers in captions ("I bought this"); keep claims to what the product does.
- If the owner wants several products or videos at once, run them in parallel in one batch.
