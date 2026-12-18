# Clean product reference (image)
USE WHEN: first step for every product. Input = screenshot(s) of the competitor video or listing.
MODEL: nano-banana-pro, aspect 1:1, resolution 2K, count 2. REFS: the screenshot(s).
SLOTS: {product} short name · {background} default "plain light-grey seamless studio" · {angle} default "the same 3/4 angle as the photo"
       {parts} the parts inventory (step 1) · {geometry} proportions (step 2) · {donts} product-specific DO NOT lines

STEP 1 (before writing the prompt): look hard at the screenshot and write the PARTS INVENTORY, the most
important part of this prompt. Count everything and name colours exactly, darkest/most-likely-to-change parts
first. Example (a folding stroller; do the same for any product): "THE BLACK PARTS FIRST: exactly TWO black shoulder straps running from the backrest down to ONE
black plastic buckle on the seat. Exactly FOUR black wheels with small silver hub caps. ONE round padded bumper bar
across the front." Then the main colour and material of every other part.
STEP 2: GEOMETRY, measure don't guess: the overall shape and proportions in plain ratios ("about as tall as it
is long", "seat sits at half the height").
STEP 3: fill the prompt below, then dry-run it (`kie.py batch` without --live) so the checker can catch clashes
(e.g. banning a logo "on the hub caps" while asking for hub caps: say "on any wheel centre" instead).

PROMPT:
A clean master product photograph of the exact {product} in the attached reference image, on a {background}
background, {angle}, the whole product in frame and centred with even space around it. Full frame edge to edge,
no borders, no letterbox.

{parts}

GEOMETRY, MEASURE, DON'T GUESS: {geometry}

Recreate it faithfully: same shape, proportions, colours and materials as the reference. Soft even studio light,
gentle contact shadow, sharp focus, true-to-life colour. A real photograph, not a 3D render.
- Do NOT add, remove or change any part listed above; the counts are exact.
- Do NOT put any text, logo or brand name anywhere on the product.
- Do NOT add burnt-in text, captions, titles, numbers, emoji, stickers or watermarks anywhere in the frame.
- No people, no hands, no props.
{donts}

CHECK BEFORE APPROVING: every count in the parts list, the colour shade, anything the original has that's missing.
