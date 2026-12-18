# Clean product reference (image)
USE WHEN: first step for every product. Input = screenshot(s) of the competitor video or listing.
MODEL: nano-banana-pro, aspect 1:1, resolution 2K, count 2. REFS: the screenshot(s).
SLOTS: {product} short name · {background} default "light gray seamless studio" · {angle} default "three-quarter view"

PROMPT:
Product photo of the exact {product} shown in the reference image, isolated on a {background} background,
{angle}, the whole product in frame and centred with even space around it. Recreate it faithfully: same shape,
proportions, colours, materials, number of parts (count the wheels, straps, buttons, panels) and how the parts
connect. Soft even studio light, gentle contact shadow, sharp focus, true-to-life colour. Photograph, not a 3D
render. No people, no hands, no text, no logos, no watermark, no props.

CHECK BEFORE APPROVING: part count, colour shade, any strap/handle/button the original has.
