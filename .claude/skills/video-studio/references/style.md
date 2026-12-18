# House editing style (owner-approved defaults)

Change this file when the owner changes their style. `scripts/edit.py` reads its defaults from here in spirit;
the numbers below are what the EDL should use unless the owner says otherwise.

## Structure (one video per hook, all sharing the same B-roll)
1. **Hook** (one clip, 4-6.5 s): the 3-2-1 reveal, unboxing, or run-to-store shot. Trim dead air at the start.
2. **Beat drop** lands exactly on the cut from the hook into the first B-roll (`drop_on: 1`).
3. **B-roll** after the drop: 3-5 shots, **2 s max each** (owner's rule), default 2 beats (~1.6 s). Order:
   lifestyle → lifestyle → how it works → proof. Use each clip's best moment (`in`).
4. **End**: last B-roll shot carries the call to action. Total 10-15 s.

## Text
- Font: TikTok Sans ExtraBold (`fonts/TikTokSans-800.ttf`), white with a thin black outline, centred, 78 px on 1080×1920.
- Hook text: 0-3 s, top of the block at 30% of the height. Formula: pick from `references/hooks.md` text formulas, e.g. "Don't show this to a {niche person} {emoji}".
- Call to action: on the last shot until the end: "Comment {WORD} if you want one {niche emoji}".
  WORD is short and fits the niche (e.g. ROLL, GLOW, LINK: one word tied to the product). Comments drive reach; the owner replies with the link.
- Sentence case, one emoji per line at most, no hashtags in the video.
- Everything inside the safe zone (6-84% across, 10-78% down) so TikTok's buttons and caption never cover it.

## Picture and sound
- 1080×1920, 30 fps, H.264, music only (clips' own audio muted), 0.35 s fade at the end.
- Music: the trending sound the owner picks, cut 15 s either side of the drop (`audio.py`).

## Delivery
- Upload finals to Drive: `Video Studio/Videos/<YYYY-MM-DD> <product>/`, named `<product>-<hook>.mp4`.
- Post as AI-generated content (TikTok and Instagram labels on).
