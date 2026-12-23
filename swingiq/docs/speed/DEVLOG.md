# Speed engine development log

## 2026-11-20: camera-only speed engine, native capture, bat tracking

Owner's brief: keep slo-mo uploads, add real-speed tracking with Gapper's own camera; separate engines for exit velo
and bat speed; build a proprietary slow-pitch dataset; no fake precision.

**Audit.** Gapper already measured exit velo, launch angle and pitch speed from slo-mo uploads (ball tracking with
gravity and ball-size rulers, rendered-hit median error 1.4%). Bat speed was derived from exit velo + pitch speed with
the bat's collision efficiency: not a bat measurement. Capture was browser-only (30 fps live, or Camera-app slo-mo
uploads with a manually chosen slow-motion factor). No native app.

**Research** (`RESEARCH.md`). Blast's camera measures ball flight but bat speed comes from its sensor; no public API.
"Ballista Tracking" and the `bq-engineering` reference repo couldn't be found. Ultralytics YOLO and BaseballCV are now
AGPL-3.0: rejected for a commercial app. RF-DETR N/S/M/L is Apache-2.0: chosen. No validated single-camera bat-speed
method exists publicly.

**Decision 1: native capture through a Capacitor shell + one local Swift plugin.** Keeps the web app, hosting,
accounts and analysis as they are. Rejected: native rewrite, React Native, streaming frames over the bridge. The plugin
records HEVC at 240/120 fps with stabilization off, a 1/1000 s target shutter, every frame's timestamp, dropped frames,
lens intrinsics, gravity and gyro, and live setup checks. The video + sidecar go to the existing analyzer, which now
snaps frame times to the camera clock and uses the real focal length. "Real speed": no slow-motion factor to pick.

**Decision 2: a separate bat-speed engine.** New pixel tracker (`battrack.ts`) and physics (`batspeed.ts`): swing-plane
rigid-body fit with the known bat length, local cubic smoothing on real timestamps, `v = v_hands + ω × r` at the
sweet spot (6" from the end, same point as bat sensors). Exit velo stays on ball tracking. The old formula remains as a
labeled fallback and as a cross-check in the explanation.

- First version: 1 of 8 rendered swings passed. Cause: rays toward the hips blocked the bat at contact (in a side view
  the bat at contact points across the plate, which projects down over the legs), and the strongest ray was often a
  moving body edge. Fix: only the arms are excluded; the tracker returns up to three candidates per frame and a dynamic
  program picks the one that rotates smoothly. Result: 8 of 8, mean error ≈ 1 mph.
- Stress tests: noise + 4 px pose jitter → +7% (inside its ±); unknown body scale → fine (bat length alone);
  bat length off by 1" → +4% (so the bat's length matters: the app says when it assumed 34"); 120 fps + 1/120 s shutter
  on a 90 mph swing → −8%, so the ± now grows with lower frame rates and wider blur fans. A level camera with a flat
  swing is refused as edge-on, with the fix in plain words.
- Speed: ~0.3–0.7 s per swing in Node.

**Decision 3: dataset and models before claims.** `ml/` has the annotation schema (ball, bat with knob / sweet spot /
barrel end, hitter, plate; conditions; reference readings), frame extraction from native recordings using the sidecar,
player-level splits with a coverage report, RF-DETR training with a model card, Core ML export with a parity check, and
an evaluator that scores what the speed engines need (ball recall right after contact, center error in pixels, bat
keypoint error) with a regression gate. No model is trained yet: there's no labeled slow-pitch footage yet.

**Decision 4: validation tooling.** Profile › "Export for accuracy testing" pairs Gapper's readings with typed-in
radar/sensor readings; `scripts/validation-report.mjs` produces the full report and refuses to call a target with
fewer than 50 paired swings. `tests/unit/speed-benchmark.test.ts` is a CI regression gate on rendered clips.

**Not verified in this session (no iPhone in the build environment):** the Swift code hasn't run on a phone yet.
Update the same day: a GitHub Actions macOS runner (`gapper-ios.yml`) compiled it cleanly on the first try (unsigned,
arm64), so compile errors are caught in CI from now on. Real-world accuracy of both engines is unknown until
a radar/sensor session.

## 2026-12-22: audit fixes (foot-down rule, file reader, ranges)
- **Foot down** = the front heel comes down and stays down (`findFootPlant` in `src/engine/lowerbody.ts`), not the front
  foot slowing. On the sample clip the old rule said 6 frames before contact; by eye it's about 12 and the new rule says
  14 ± 4. Tracked at 12 to 30 fps it lands on frames 98 to 104 (by eye 102); the old rule wandered from 111 to 123.
- **Every reading of foot-down timing has a ±** (landing plus contact). The verdict, score and cue only call a swing late
  or early when the whole range is outside 0.14 to 0.38 s. Checks under 0.45 confidence show as hints and never score.
- **Frames come from the file** (`src/live/frameReader.ts`, Mediabunny 1.66.8, MPL-2.0) so the same video gives the same
  numbers. Browsers that can't decode it fall back to playback, and the swing page shows the share of frames tracked.
  A file at 100 fps or more is real speed whatever the slo-mo setting says. Not yet tried with a real iPhone slo-mo file.
- **Contact from the ball** when the ball tracker saw it leave the bat; otherwise from sound, then from the hands.
- **Bat speed on flat swings**: when the camera sees the swing plane nearly edge-on (simulated misses up to 15 mph under
  15 degrees) the ± widens, and below a cut-off it refuses. Advice is now a chest-high phone tipped slightly down.

## 2026-12-22: live mode kept missing the front foot
Live tracking on a busy device runs at 12 to 20 fps, unevenly. The front foot itself was read well; the misses came from
averaging over three *frames* (a tenth of a second at 30 fps, a fifth at 15), which flattens anything fast.
- **Swing detector**: hand speed now spans three frames or a tenth of a second, whichever is shorter. Before, real swings
  read "too slow" and the follow-through was caught instead, so contact was about half a second late.
- **Front-foot movement** is averaged only over frames close in time (`smoothNear`). If speed still hides the stride, the
  heel coming up off the ground starts the search for the landing.
- **Landing time** no longer falls back to a too-early frame when the frames right after it are missing.
- **Contact from the hands** is looked for no later than just after the detector's own peak.
- Measured on one real swing (the stock clip): three recorded live sessions went from 20 of 38 swings right (caught, heel
  and contact) to 38 of 38; with frames dropped at random (about 17 fps), misses went from 274 to 4 in 1,000. Results at
  full frame rate didn't change, and no waggle, walk or seated swing was caught. Guarded by
  `tests/unit/slow-tracking.test.ts`.
- **Floor**: in a fresh session around 13 fps, 2 of 8 swings were skipped; at 4 fps it hardly works. Setup already warns
  under 15 fps. Not yet tried on a real phone.
- Tried and dropped: averaging the analyzer's hand speed by time as well. It picked the follow-through more often.

## 2026-12-23: exit velo off a tee and a side toss
Owner's ask: a ball off a tee or a side toss came back "Couldn't find the ball", because exit velo needed a pitch to
pair the hit with.
- **Tee**: the ball leaves a ball-sized empty spot when it goes; the hit is traced back to it, which also pins contact.
  With no arc to use, the ball's own size is the ruler, checked against the size of the spot it sat on.
- **Side toss**: a slow ball that ends where the hit starts. Its change of distance from the camera is undone before
  gravity is used as a ruler. Pitch speed isn't reported for a toss.
- Only the flight before a net or a bounce counts.
- **Slo-mo setting**: a pitch falling at the right rate proves the clock. Off a tee nothing does, so a setting picked by
  hand is taken on trust: confidence is capped lower and the speed card says so.
- **Fallback bat speed** from exit velo uses an incoming speed of zero off a tee and a small one for a toss.
- **Display**: the speed card shows "Off a tee" or "Side toss" in place of pitch speed and pitch drop. Bat DNA keeps tee
  and pitched exit velo apart, and the Bats comparison doesn't pick an exit velo winner across the two.
- Benchmark: `speed-benchmark.test.ts` now scores a tee and side toss set on its own (`tee` in the baseline: 6 of 6
  read, average miss 1.0 mph, worst 3.1 on rendered clips). Browser test: `tee240.webm` (the real batter with a drawn
  ball on a tee) is uploaded and must read "Off a tee" with exit velo near 80 mph.
- Checked on rendered 240 fps clips only (tee 24 of 24, side toss 24 of 24, misses 22 of 22 refused). At 120 fps a
  hard hit filmed close can be missed. Not checked on real tee video or against a radar: no accuracy claim.
- **Phone video color** (found by the tee browser test, which read 55 mph on an 80 mph ball): video keeps color at
  half resolution (4:2:0), so a small ball's color bleeds about a pixel past its edge. The motion mask counts the blue
  channel too, so the ball read about 20% too wide; with its size as the only ruler, exit velo read that much low. A
  ball-sized blob is now also sized from brightness alone (`Blob.lumaD`, `BallObs.dl`) when brightness shows it
  clearly, and that width is used when the ball's own size is the only ruler (off a tee). A ball seen only by its
  color keeps the full mask's width. Guarded by the "half-resolution color" case in `tests/unit/tee.test.ts`.
- Tried and dropped: using the brightness width everywhere. On the real-batter test clips the pitched readings moved
  (85 mph read as 95 and 72), so pitched balls keep the full mask's width; there gravity is the main ruler anyway.
