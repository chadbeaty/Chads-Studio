# Branded box / packaging (image)
USE WHEN: unboxing or run-to-store hooks. Makes the box look like a real shelf product.
MODEL: nano-banana-pro, aspect 1:1, 2K, count 2. REFS: @image_1 clean product reference.
SLOTS: {box_shape} real proportions for this product · {brand} (or "no brand name") · {box_text} e.g. "PORTABLE BLENDER" (what it is, 1-3 words) · {features} 3 short feature callouts with simple icons
       {colors} default: match the product's main colour with white

PROMPT:
A clean master product photograph of a SEALED, FULLY CLOSED retail box for the {product} in the reference image,
standing upright, every flap shut; the product appears only as printed artwork on the box (no window).
GEOMETRY, MEASURE, DON'T GUESS: {box_shape} (e.g. "a real corrugated carton that needs two hands to carry, front face
a landscape rectangle about 1.25x as wide as tall, depth about one third of the width, one die-cut carry handle
hole on the side").
Retail product box for the {product} in the reference image, three-quarter view on a light gray seamless
background. Premium, clean packaging design in {colors}: a large clear photo of the product on the front,
the brand name "{brand}" and the words "{box_text}" in bold clean type, and along the side three feature
callouts with simple line icons: {features}. Spelled exactly as written. Looks like a real product sitting on
a big retail store shelf. Sharp print, crisp edges, photograph.
CHECK: spelling of every word on the box. Fewer words = less garbled text: one line plus the brand is safest.
