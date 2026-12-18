# B-roll: product in use in the real setting (video)
USE WHEN: after the beat drop. 2-4 of these, each a different spot in the same world. Only the first ~2 s are used.
MODEL: kling4-ref, 9:16, 1080p, 5 s, count 2. REFS: @image_1 product, @image_2 cast.
SLOTS: {scene} e.g. "wiping down the kitchen counter with it after dinner" / "using it on a morning run along the beach path"
       {camera} default "smooth tracking shot from the side at hip height"

PROMPT:
Vertical iPhone video: {person} (from @image_2) {scene}. {camera}. The product is clearly visible the whole
time and matches @image_1 exactly. Movement starts in the first second. Natural light, real location, relaxed
happy mood. One continuous shot.
BANNED: slow starts, product leaving frame, text, extra parts, warped wheels.
