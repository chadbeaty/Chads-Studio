# Cast reference (image)
USE WHEN: any clip has people. One cast image keeps the same people across every clip.
MODEL: nano-banana-pro, aspect 3:4, 2K, count 2. REFS: none (or a vibe screenshot).
SLOTS: {who} the buyer (ICP) and anyone the product is for, e.g. "a woman in her early 30s" / "a dad and his 6-year-old son" / "a man in his 50s"
       {look} e.g. "brunette, loose bun, neutral beige knit and jeans"
       {setting_hint} where they'll be filmed, for wardrobe that fits

PROMPT:
Casual full-body photo of {who}, standing together, facing the camera, natural relaxed expressions. {look}.
Everyday real people, not models; natural skin texture. Plain light background, soft daylight, shot on an
iPhone. Outfits suit {setting_hint}. No text, no logos.
NOTE: never copy the competitor's actors; describe new people.
