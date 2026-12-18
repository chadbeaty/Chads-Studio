# Hook: run to the store / "coffee drop" (video)
USE WHEN: "you need to run to Target for this" energy. She sees it on the shelf and drops what she's holding.
MODEL: kling4-ref, 9:16, 1080p, 5-6 s, count 2. REFS: @image_1 product, @image_2 cast, @image_4 box.
SLOTS: {store} e.g. "a Target aisle in the baby section, red shelf labels, bright store lighting"
       {person} · {holding} default "an iced coffee"

PROMPT:
Vertical handheld iPhone video in {store}. {person} (from @image_2) walks down the aisle holding {holding}, notices
the box from @image_4 on the shelf at eye level, stops, her jaw drops and she lets the drink fall to the floor in
shock, then grabs the box with both hands. Shelves stocked with other plain unbranded products. Real store
lighting, slight handheld follow. The box matches @image_4 exactly. One continuous shot.
BANNED: readable logos of real brands on other products, text overlays, product box changing design.
