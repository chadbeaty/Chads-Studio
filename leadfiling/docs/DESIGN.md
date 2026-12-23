# The two-flat and the fence

Subs already know how to find who to call. They drive past a job, read the contractor's sign on the fence, and dial. This site is that fence, for the whole city.

And nobody in the trades should have to read a menu. So the menu is a building: a Chicago two-flat cut open, roof to footing. You tap the part you work on.

## Parts
- **The two-flat** (`art/house.mjs` draws `static/house.svg`). Twelve zones, one per trade, in real materials: common brick, pink batts, mudded drywall, half-rolled paint, subway tile, oak, copper, sheet metal, EMT conduit, footings with rebar. Tap spots live in `lib/house.mjs`. Labels are blue painter's tape, the way a super marks up a job. Your trade gets orange.
- **The fence** (`.fence`, `.sign`). Chain link with contractor signs zip-tied on. The contractor's name is the biggest thing on the sign. Each company keeps its own sign color, picked by code from its name. It isn't their real branding.
- **The street blade** (`.blade`). Green Chicago-style street sign for the address.
- **The barricade** (`.work`). Orange and white rails around the signup.
- **The street** (`.answers`, `.foot`). Asphalt with a double yellow.

## Rules
- **Type:** Overpass only, the open descendant of Highway Gothic. Black weight for headlines and contractor names. Capitals only on street blades, because that's how the real ones are.
- **Color:** overcast sky `#C6D3D8`, ink `#1B1C1D`, sign green `#006747`, work orange `#FF7F1F`, tape blue `#1C62A3`, asphalt `#2A2D2F`, stripe yellow `#F3C019`, soil `#5B4433`.
- Orange means "do this" or "this is you". Nothing else on the page is orange, apart from small tools in the drawing.
- Signs have square corners. No soft shadows, no rounded cards.
- Phone first, one thumb, bright sun: big type, dark on light, every tap spot at least 44px. The whole building fits on the first screen.
- Words: short and spoken. No permit talk. No "wire", "feed", "digest", "intel".

Replaced on the same day, before launch: "the corner sign" (green overhead sign with a button grid, white panels on a punched post). Don't reuse it.
