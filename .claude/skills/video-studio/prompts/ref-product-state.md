# Product in its other state (image): folded, closed, packed, in use...
USE WHEN: a hook or B-roll shows the product in a second state (folded, closed, packed, filled, switched on). Makes that
state come out right instead of the video model guessing.
MODEL: nano-banana-pro, aspect 1:1, 2K, count 2. REFS: @image_1 clean reference (+ a competitor screenshot of that state if there is one).
SLOTS: {product} · {state} e.g. "fully folded and latched, standing upright" · {background} same as the clean reference

PROMPT:
The exact {product} from the reference image, {state}, on a {background} background, three-quarter view, whole
product in frame. Same colours, materials and parts as the reference; only its position changes, nothing is
added or removed. Soft even studio light, photograph, no people, no text, no logos.
