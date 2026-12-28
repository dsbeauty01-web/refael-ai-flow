# Cues 2 for the Wave (28 Dec 2026)
Rules: `../CUES.md` (section "The Wave speaks the same language"). Code: `public/n3d/live/wave.js` (search "CUES 2"), `live/cuekit.js` (options `spots`, `bands`, `calm`). On in `t-wave` only: `"wave": {"cues": 2}`.
- `lab3.cjs shots|timing|fall|catch|perf`: a drawn pretend player (`player3.js` on top of `../cues/player.js`) does the wave: stills, distance of every light from the DRAWN joint, ring against the click, flash against the decision, fallbacks, cost. Sheets: `../cues2/sheet2.py`.
- `same.cjs`: old pages against an older copy, pixel by pixel.
- The judge: `../games/bench.cjs wave`.

## Before and after
| What | Before | After |
|---|---|---|
| Where | grey, gold and green dots on every joint of her arm; dots of another shape on the player | one gold band on the joint that lifts next, the same on her, on the player's picture and on the animal |
| Light to the drawn joint (7 pretend players, standing and desk) | not measured (other shape) | player at most 0.9% of the body height in the box, Nova at most 2.0%, animal at most 2.9% (target 6%) |
| When | the dot grows while she lifts; nothing in the player's turn | dots one, two, up + a ring that lands on the click: 0 pictures off (of 60 a second), on both bodies, 54 of 54 rings that were not answered earlier |
| Counted | big number over the room | green burst + tick on both bodies in the picture of the decision (57 of 57), a light on top of the box |
| Almost | nothing | dashed ripple + ALMOST, `near`; none for an arm held still (16 standing or arm-held-still bench players, also with a shaky tracker) |
| Player's shoulders on screen | phone: the whole camera width; catch part 117 px wide box | the picture follows the asked arm: 54 px standing, 70 px close to a phone, 108-125 px on a laptop; catch part 179 px (phone) and 230 px (laptop) box |
| Judge (`games/bench.cjs wave`, 56 players) | | the same: steps, waves, lifts, win and end second of every player |
| Cost | 19 draw calls (catch part 37), 222,000 triangles | 21 (39), 227,000 triangles, lights .06 ms, You box +0 to .15 ms on the test computer |
| Old pages wave, wave2 | | every still identical (wave-x, t-up, t-freeze, t-energy: 0 to 2 of 8 stills differ, as many as when the old copy is compared with itself; steps identical) |

## How "almost" is told from shake
A joint number counts at 1.0 for .16 s. Still arms on real tracker noise reach .7 to .95 for a moment, so ALMOST asks: at rest for .4 s before, a top of .8 to .99, over half for .3 s, a steady arm.

## Honest limits
- The pretend player has no tracker error and no camera delay; the bench has real tracker shake but a model of the arms. No child and no real phone yet.
- The judge has no clock: a lift counts whenever it is seen, also before the ring lands (then the green answer replaces the ring). The ring teaches the rhythm, it does not judge it.
- At a desk the elbow is near the bottom edge of the camera picture, so its ring can be cut there.
- On Nova the shoulder band is half hidden by her collar and sleeve; the ring shows the place.
- On the animal at a desk (arms close to the body) the bands sit partly in the fur, and the ring touches its chin.
- Too dark says "I can't see you" (no own sign for dark in this game, no recorded line for it here).
