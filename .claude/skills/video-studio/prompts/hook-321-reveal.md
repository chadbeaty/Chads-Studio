# Hook: 3-2-1 reveal (video)
USE WHEN: the product has a satisfying "ta-da" (folds out, transforms, pops open). Strong default hook.
MODEL: kling4-ref, 9:16, 1080p, 5-6 s, count 2. REFS: @image_1 product, @image_2 cast, @image_3 folded/closed state.
SLOTS: {person} from the cast · {kid_or_user} who it's for, watching · {place} where the buyer would really use it, e.g. "a sunny kitchen" / "a gym floor" / "a campsite"
       {hidden_how} e.g. "draped under a soft pink blanket" · {reveal} what the product does when revealed

PROMPT:
Vertical handheld iPhone video in {place}. {person} (the woman in @image_2) stands facing the camera holding
the product {hidden_how}, in its closed state exactly like @image_3. {kid_or_user} (from @image_2) stands next
to her looking up at her, excited. She counts down on her fingers "three, two, one" with a playful smile, then
pulls the cover away in one quick motion to reveal the product, which {reveal}, matching @image_1 exactly.
Natural light, real busy background, slight handheld movement. One continuous shot.
BANNED: product changing shape or colour, extra wheels/parts, text on screen, people looking like models, morphing hands.
