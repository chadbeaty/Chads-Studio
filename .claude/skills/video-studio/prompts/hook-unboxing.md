# Hook: unboxing at home (video)
USE WHEN: you have a box reference. Feels like a real customer.
MODEL: kling4-ref, 9:16, 1080p, 5-6 s, count 2. REFS: @image_1 product, @image_2 cast, @image_4 box.
SLOTS: {place} niche-specific home scene, e.g. "a bedroom with an open suitcase on the bed, packing for a trip"
       {person} · {kid_or_user} (optional) · {first_reaction}

PROMPT:
Vertical handheld iPhone video in {place}. {person} (from @image_2) sits on the floor with the box from @image_4
in front of her, opens the lid and lifts out the product from @image_1, holding it up toward the camera,
{first_reaction}. {kid_or_user} peeks in beside her. Warm natural window light, lived-in real home, slight
handheld movement. The box and product match the references exactly. One continuous shot.
BANNED: text on screen, extra items appearing from the box, product changing colour or shape.
