# Cue lab (27 Dec 2026)
Pretend players you can SEE, for judging where the lights sit. Rules of the cue language: `../CUES.md`.
- `player.js` (page side): a drawn person (head, hair, shirt, arms, trousers, shoes) in a fake camera picture, plus the MediaPipe-shaped points of
  that same person, handed to the page through `__n.fake`. Adult or child, any camera shape, standing or at a desk, off-centre, leaning, dark, gone.
- `measure.js` (page side): every light's distance from the DRAWN body part, in % of the body's height in the picture. The truth goes through
  the place where the game really drew the camera picture (crop, mirror, zoom), so a wrong You box shows up as distance.
- `lab.cjs`: `shots` (16 players x 14 moments: stills + numbers), `timing` (ring against the click), `fall` (9 fallbacks to the end),
  `perf` (draw calls, ms), `clip` (a short film from page pictures). `sheet.py`: one sheet a player + `table.md`.
- `BENCH-before.md`, `BENCH-cues2.md`: the 36-player detection bench on `play.html?c=t-up`, old code and cues 2 (same seeds).

## Before and after (all 16 players; worst case of each)
| What | Before | After (cues 2) |
|---|---|---|
| Light to its body part, player, standing | knees 9-11%, shoulders 10-11% of body height (one blob between the knees, one on the neck) | 0.1-0.5% |
| Light to its body part, player, sitting at a laptop | shoulders 27-28%, knees and hips lights OUTSIDE the box, chest light on the box edge | 0.6-1.0%, no light for a part that is not seen |
| Light to her bone, Nova | 0-3% (but soft blobs in front of her, the head ring above her head, rings invisible on the bright wall) | 0-1.9% (bands on her body, rings with a dark edge) |
| Player's body height on a 390 phone / a 1280 laptop | 111-124 px / 210-360 px | 187-205 px / 320-382 px |
| Head light | on the nose (covers the face) | a crown on top of the head |
| Whole body | five blobs hide the whole player | five thin bands, one ring |
| Ring lands | 2-3 pictures (of 60 a second) before the click | within 1 picture of the click |
| "It counted" after the click | 0.30 s | 0.14 s inside a row (57 of 76 lifts), 0.30 s for the first of a row |
| Almost / the player stops / lost | nothing on screen | dashed ripple + ALMOST · she leans in · a kind sign |
| Nobody, too dark, no camera | "Step back a little" for ever / 2.5 min of nothing | honest sign, dance-along after 25 s, ends by itself in 100-120 s |
| Cost | 24 draw calls, 1.7 ms a step | 25 draw calls (+2,950 triangles), 2.3 ms |
Honest limits: the pretend player has no tracker error, so the real distance on a real body is this plus MediaPipe's own error (not measured here);
the real camera delay between the picture and the points is not measured; nothing here was seen by a child or on a real phone.
