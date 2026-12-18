---
name: video-studio
description: The owner's automated organic dropshipping video workflow (adapted from Jake Dabrowski's Claude workflow). From a reference product (competitor screenshot, video or listing photo) it makes clean reference images, cast and box references, plans hooks and B-roll with the owner, generates every clip at once on Kie.ai, then edits finished TikTok/Reels videos itself (hook text, beat-drop cut, B-roll pacing, call to action), checks them, delivers them to Google Drive and drafts the posts. Use when the owner says "check my setup", "run the video workflow", "make videos for this product", "new product", sends a competitor video or product photo to recreate, asks for hooks, B-roll, reference images or an edit, or asks what was made before for a product.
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
- **Kie.ai key:** saved as a network secret for `api.kie.ai` and `kieai.redpandaai.co` (the proxy adds it). Never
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
`bash scripts/check_setup.sh`, plus confirm the Drive folder opens. Report in plain words: ready / what to fix.

### 1. Product intake
Get the competitor clip or screenshots and the product page if there is one. If it's a video, pull a frame
every ~0.5 s around each cut (`ffmpeg -vf fps=2`) and look at them. Write a one-paragraph read: what the product
is, who buys it (ICP: often not the user, e.g. mom buys for the kid), the angle the competitor uses, and the
shot list of their video. Never re-upload or re-cut a competitor's video: everything is made from scratch.

### 2. Clean reference image (the base of every clip)
`prompts/ref-product-clean.md`: write the parts inventory and geometry first (that detail is what makes it
come out right). Ask (AskUserQuestion, recommended option first, with a one-line reason each): background,
angle, aspect, copies. Dry-run, fix anything the checker flags, then `--live`. Generate 2, show both, owner picks. Point out what to check (part count, colour). If it's off, they say
what's wrong; fix that part of the prompt and rerun only that.

### 3. Show and tell → shot plan
Owner sends a screenshot per competitor clip and says what happens in each, plus their own twists. Turn it into
a shot plan table: for each shot, the template, slots, refs, and what's different from the competitor.
Default package: **3 hooks + 3-4 shared B-roll** (2 lifestyle in the niche setting, 1 how-it-works, 1 proof).
Pick the 3 hooks that fit THIS product from `references/hooks.md` (Jake's 3-2-1 / unboxing / run-to-store are only
one option) and propose them with a one-line reason each. Every product gets its own buyer, settings and words:
work them out from the product, never reuse another product's. Suggest niche-specific settings (a travel product →
packing for a trip; a kitchen gadget → a messy weeknight dinner). Ask only what's undecided, as multiple choice: cast look, store, brand name on the box,
settings. Decide which extra references are needed: other product state (`ref-product-state.md`), cast
(`ref-cast.md`), box (`ref-box.md`). Make them in one batch, 2 copies each, owner picks.

### 4. Generate everything at once
Write `jobs.json` (see `scripts/kie.py` header): every hook and B-roll, `count: 2`, 9:16, 1080p, 5-6 s.
Dry-run first: `python3 scripts/kie.py batch jobs.json --out clips/` checks every prompt (unfilled slots,
missing references, banned-vs-asked contradictions, length) and sends nothing. Fix what it flags.
Then show the list and the **cost estimate** and get a yes. Kie reports real credits per task in
`kie-log.jsonl`; use the last run's numbers for estimates (1 credit ≈ $0.005). Then:
`python3 scripts/kie.py batch jobs.json --out clips/ --live` (run in the background; it saves `NAME_01.mp4`, `NAME_02.mp4`).
Default video model `kling4-ref` (Kling 4.0 reference-to-video: product + cast images, no start frame). Alternatives:
`h3-ref` (MiniMax H3), `kling45-i2v` (start frame). If Kie adds Seedance (Jake's people-moving model), test it with
`kie.py raw` and add it to `MODELS`. Record which model wins for which shot type in `references/lessons.md`.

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
