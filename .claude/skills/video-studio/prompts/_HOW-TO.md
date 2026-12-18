# Prompt templates

Each file is one proven shot type. Fill the `{slots}`, keep the rest word for word, and add anything the
owner asked for. When a template's output gets corrected, fix the template itself (and log it in
`../references/lessons.md`) so the mistake never repeats.

Reference images go in as `refs` in the jobs file, in this order, and the prompt names them:
`@image_1` = product (clean reference), `@image_2` = cast, `@image_3` = product in its other state
(folded, open, in the box...), `@image_4` = box / packaging. Leave out what a shot doesn't need.
On Higgsfield MAGI-2, `scripts/hf.py` rewrites `@image_N` as "reference image N", so the same prompt works on both.

Shared look for every clip (already in each template): shot on an iPhone, handheld, natural light, real
people, real places, vertical 9:16, no on-screen text, no logos or brand names except our own box.
