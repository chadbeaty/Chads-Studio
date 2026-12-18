# Hip and shoulder turn: hidden prototype and belt-phone test

Status (2026-12-18): **prototype, hidden.** Players never see these numbers. The app, the score, the sample report and
How Gapper measures still say hip turn is **Not measured**. That only changes if the belt test below passes.

## What's built

- `src/engine/turn.ts`: hip and shoulder turn in degrees from one camera, from the pose points every saved swing already
  keeps. Two estimators of the same angle so the test can pick a winner:
  - **Depth**: the hip line's angle straight from MediaPipe's 3D points (its depth guess is the weak part).
  - **Shape**: how wide the hip line looks on screen against its full width (foreshortening). Only the direction comes
    from the depth guess.
  - **Blend**: the average of the two.
  Every angle is measured from the stance (0°), positive = opening toward the pitcher. Per swing: coil (most closed),
  at foot plant, at contact, most open, whole turn (most open − coil), fastest turn, camera-style hip-shoulder
  separation. Separation from shoulder points runs about 2x the lab's trunk-to-pelvis number (see
  `docs/research_notes/Slow pitch lower body mechanics/metric_definitions_benchmarks.md`), so it can't be compared to
  K-Vest or Driveline numbers.
- `/lab/belt` (hidden page, `src/lab/belt.ts`): a second phone worn on the hips records its gyroscope. Only rotation
  around gravity counts, so it works in any orientation. It catches each swing (hips turning faster than 300°/s) and
  saves the turn curve. Nothing leaves the phone until you share the file.
- `/lab/hips` (hidden page): runs the prototype on the hitter's saved swings, loads the belt file, pairs swings by clock
  time (it works out how far apart the two phones' clocks are) or by order, and shows how far off each method is.
  "Share the results" exports a file with the numbers and curves (no video, no photos).

Neither page is linked from the app, and both tell search engines not to list them.

## Running the test (owner steps)

You need two phones. Phone A films (it has your Gapper hitter). Phone B is the belt phone.

1. On phone B, open **getgapper.com/lab/belt**. Put phone B snug on your hips: a tight running belt, or tucked firmly
   in your waistband at the small of your back. It must not move around.
2. Tap **Start** (on iPhone, tap Allow for motion). Keep its screen on. Twist your hips hard once: "Swings caught"
   should go up. That's your check it works.
3. On phone A, start a **live session** in Gapper as normal (side view first) and take 10–15 swings.
4. On phone B, tap **Stop**, then **Share the file** and AirDrop it to phone A.
5. On phone A, open **getgapper.com/lab/hips**, tap **Load a belt file** and pick it. The table shows how close the
   camera got. Tap a swing to see both curves.
6. Repeat with the behind view and the front view if you can.
7. Tap **Share the results** and send the file to Claude in a session. That's all the analysis needs.

Uploaded videos work too, but their clock time is when they were processed, not filmed, so use "Match by order" and
record the same swings in the same order.

## When it can ship

Only if one method, over at least 30 swings and two camera views, misses the belt's whole hip turn by **15° or less on
average** with a correlation of **0.7 or better**. For scale: Uplift's two-iPhone system missed hip-shoulder separation
by 14.6° on average in Driveline's lab check. If it passes, hip turn would show as **Estimated** with its ± range from
the test. If it doesn't, hip turn stays **Not measured**, which is honest.

Shoulders aren't checked by the belt (the phone sits on the hips). A second run with the phone strapped high on the
upper back would check them the same way.

## Limits to keep in mind

- The belt phone measures the phone, not the pelvis bone: a loose fit adds error. Snug matters.
- Live mode tracks at about 30 fps, so "fastest turn" is very rough. The whole-turn number is the one to judge.
- Phone clocks can be a few seconds apart. The lab finds the offset by lining up the most swings.
