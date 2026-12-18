# Branded box / packaging (image)
USE WHEN: unboxing or run-to-store hooks. Makes the box look like a real shelf product.
MODEL: nano-banana-pro, aspect 1:1, 2K, count 2. REFS: @image_1 clean product reference.
SLOTS: {brand} (or "no brand name") · {box_text} e.g. "TRAVEL STROLLER" · {features} 3 short feature callouts with simple icons
       {colors} default: match the product's main colour with white

PROMPT:
Retail product box for the {product} in the reference image, three-quarter view on a light gray seamless
background. Premium, clean packaging design in {colors}: a large clear photo of the product on the front,
the brand name "{brand}" and the words "{box_text}" in bold clean type, and along the side three feature
callouts with simple line icons: {features}. Spelled exactly as written. Looks like a real product sitting on
a Target shelf. Sharp print, crisp edges, photograph.
CHECK: spelling of every word on the box.
