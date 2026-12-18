# Source: Jake Dabrowski's organic dropshipping video workflow

Reviewed from the owner's 30-minute screen recording of Jake's YouTube video "the claude workflow for ai organic
dropshipping" (watched 2026-12-18). This is what the video-studio skill copies and adapts. No content from his
video is reused; only the process.

**His stack:** Claude Code (Opus, bypass permissions) in VS Code on a Mac, working out of a `dropshipping` folder
that acts as memory (products tested, every video made, proven prompts, editing style, corrections). He
talks to Claude; Claude writes the prompts and runs `tools/kie-img.py` (images) and `tools/kie-gen.py` (clips) on
Kie.ai. He mentions Codex/ChatGPT for images out loud, but on screen every reference image went through Kie
(2K, 1:1, 2 copies). The image script dry-runs by default and lints each prompt for contradictions before
`--live` (it caught "no logo on the hub caps" vs "silver hub caps"). His image prompts open with a counted parts
inventory ("exactly TWO black shoulder straps... exactly FOUR black wheels"), then "GEOMETRY, MEASURE, DON'T
GUESS" proportions, then a list of DO NOTs. Video clips (Seedance for people
moving, Kling for product showcase B-roll). Prompt templates per shot type with slots (`prompts/seedance-321-reveal.md`,
`kling-showcase-broll.md`...). Topaz app to upscale. A Claude skill with `edit.py` and `verify_text.py` cuts the final
videos with ffmpeg: 1080×1920 60 fps, B-roll 1.6 s (two beats), the song's drop lined up with the first B-roll cut,
text checked. Outputs land in a "video generations" folder and pop up on screen with a chime. Dictation with Wispr
Flow. "Filming mode" keeps private products out of recordings.

**His process:**
1. "Check my setup."
2. Find a product on a burner account; screenshot the competitor's video.
3. Clean reference image: light gray seamless, 3/4 angle, 1:1, 2 copies, pick one. Then extra references:
   product folded, cast (mom + daughter, new people, not the competitor's), branded box (3 features, icons).
4. Show and tell: a screenshot of every competitor clip + what happens in each + his own twists (more B-roll,
   under-the-seat moved onto the plane). Claude asks multiple-choice questions so nothing is regenerated.
5. Three hooks sharing one B-roll set: 3-2-1 reveal at the airport, unboxing at home while packing for a trip,
   run to Target "coffee drop". B-roll: terminal windows, jet bridge, fold, under the seat.
6. All clips generated at once, 2 copies each (16 clips), approve, redo only what's off.
7. Pick keepers by name, upscale.
8. Text: "Don't show this to a travel mom 😮", CTA "Comment ROLL if you want one". B-roll ≤ 2 s each.
9. Song: link + beat-drop timestamp (0:57), 15 s either side.
10. Claude renders all three, checks, opens them. Post to TikTok, Instagram, Facebook.
11. Corrections go into memory so the same mistake doesn't happen twice.

**His rules:** never rip a competitor's video (no creativity, gets flagged); always show and tell; owner is the
creative mind, Claude executes; batch everything; reference images over start frames.

**Adapted for the owner (2026-12-18 decisions):** runs in Claude Code cloud sessions (no Mac), Kie.ai for
generation, clips made at 1080p (no upscale step; `topaz-upscale` model is there if a keeper is soft), music baked
in (songs come in as files via Drive because YouTube blocks cloud downloads), finished videos and private product
memory in Google Drive (this repo is public), post drafts through vidIQ for the owner to approve.
