# Wave, Freeze, Energy: seeing and never-stuck, before and after (27 Dec 2026, night)

Bench: `bench.cjs` runs pretend players through the page's REAL camera path. The points are real: MediaPipe (the page's own model) on real dance films
(`lm_bake.py`), seen four ways: phone 2.3 m, phone 3 m (whole body), laptop leaning back (down to the waist), laptop close (head and chest only).
Wave "child" = the real standing film plus arms built with wave.js's own body picture and real arm shake. Before = commit a9a1e75 (`--old`). Pages: t-wave, t-freeze, t-energy.

## FREEZE (engine.js, page key `"freeze"`)
| Player | BEFORE | AFTER |
|---|---|---|
| Dances, then holds a shape (star, bear, frog) x 4 views, also stopping 0.6 s late, also a slow phone: 16 players, 32 holds | "YOU HELD IT" 4 of 32. The other 28: "Oh! You moved" | "YOU HELD IT" 32 of 32 |
| Keeps dancing big / small bounce / shifting weight x 4 views, body still but one arm waving: 14 players, 28 holds | 0 held | 0 held |
| Walks out of the picture | "YES!" + gold, twice (praise for nobody) | nothing praised; "Come closer! I want to see you move." |
Why it was wrong: (1) points the tracker guesses outside the picture shake (a still player close to a laptop measured 0.6 to 1.1 shoulder widths; inside the picture 0.2);
(2) the judging began 0.55 s after "Freeze!", before a child has stopped; (3) the bar (0.22) was under the wobble of a real held shape (0.15 to 0.28).
Now: only points surely inside the picture for 80% of the hold; judging begins at 0.9 s; bar 0.32 (still players measured 0.04 to 0.28, moving players 0.37 to 1.26).
Top half only: works (3 points are enough: nose and shoulders).

## WAVE (wave.js, page key `"wave": {"fair": {}}`)
| Player | BEFORE | AFTER |
|---|---|---|
| Child, clear or small (half size) wave, phone 2.3 m and 3 m; slow child; shaky tracker x2; 10 pictures/s (7 players) | whole game, animal, win (7 of 7) | whole game, animal, win (7 of 7; one small-wave player needed her to move on once) |
| Real arm-wave film (waves all the time, own tempo), phone and laptop leaning back | all 8 joint and row steps, then STUCK for ever in "catch" | joints, rows and the whole wave pass, the animal comes, 2 waves caught, the game ends (6 min) |
| Standing, arms down (4 views); one arm held out still (also shake x2.5); shifting weight | STUCK for ever at the first step (11 of 11); one passed "wrist" on tracker shake | 0 steps, no win, kind goodbye after 2 to 2.7 min (11 of 11) |
| Dancing film, arms fly about (4 views) | passed ALL 8 joint and row steps (random arm movement), then stuck | 0 steps, no win, ends 2.8 min |
| Both arms together (no wave) | joints pass, then stuck | joints pass (true), no wave, no win, ends 4.4 min |
| Never picks a side | STUCK for ever | three invitations, then goodbye at 65 s (she never picks for the child) |
| Walks away | STUCK for ever | goodbye after 40 s away |
| LAPTOP rows: see "WAVE at a laptop: desk play" below (the two old rows "6 of 11, NOT GOOD ENOUGH" and "cannot be judged" are replaced by it) | | |
What changed: arm points far outside the picture are not used; a joint lift must stay up 0.16 s and the arm must be steady (angle change under 0.6 rad in 0.8 s);
a wave needs steady arms too; she waits at most the usual time + 6 s when "something moves"; two shows without a good try = she goes on; three steps in a row = goodbye.

## WAVE at a laptop: desk play (wave.js, page key `"wave": {"fair": {}, "desk": {}}`; the wave lane, 27 Dec, late night)
Sitting close she now teaches, shows and judges a small BENT-arm wave (elbow low, forearm up, hand next to the shoulder). How and why: `tools/n3d/wave/DESK.md`.
The seated child is a model: real head and shoulders of a person holding still, arms from wave.js's own bent-arm picture, real tracker shake of bent arms. No real film of a seated bent-arm wave exists here.
| Player (laptop, leaning back and close) | BEFORE (this evening) | NOW |
|---|---|---|
| Child, small (half size) bent-arm wave, both views; clear wave, both views; slow child; shaky tracker x2; 10 pictures/s (7 players) | not possible ("show me your whole arm", goodbye, no win) | all 16 steps, animal, 7 waves, win (7 of 7), 3.1 to 5.7 min |
| Sits close, gets up at 70 s and stands 2.3 m back | - | desk play from second 4, the big wave from second 73, all 16 steps, win |
| The same child, but rocks and sways all the time | - | leaning back: 14 of 16 (the two shoulder steps are passed over, she goes on), win; close: 16 of 16, win |
| One bent arm held up, still (calm body, swaying body, shake x2.5; 5 players) | - | 0 steps, no win, kind goodbye |
| Flailing bent arms: big hello, elbows pump (3 players) | - | 0 steps, no win |
| Real film: both arms held up, still (2 views) | - | 0 steps, no win |
| Standing, arms down / shifting weight / dancing film (6 players) | 0 steps | 0 steps, no win |
| Both bent arms together (no wave) | - | joints and rows pass (true), no wave, no win |
| Keeps the arm STRETCHED although she shows the bent arm (leaning back; close) | 6 of 11 / cannot be judged | 4 of 11, no win / 0 steps, no win. She keeps showing the bent arm and says "keep your elbow by your side" |
| Phone: stands at the edge, the stretched arm leaves the picture (2 players) | 4 of 7 and 0 of 3, no win | she changes to the bent arm; 14 of 16 both (the shoulder is passed over on a swaying body), win |
Phone rows (21 players): the same to the second as before (steps, waves, win, end time).

## ENERGY (mods/energy.js; before: a 49 s demo with no game)
| Player | AFTER |
|---|---|
| Dances big: phone 2.3 m, 3 m, laptop leaning back, laptop close, slow phone | 3 levels and the win, in 27 to 35 s of the round (5 of 5) |
| Stands 25 s, then dances big (phone, laptop close) | invited at 8 s, helped at 20 s, then 3 levels and the win (2 of 2) |
| Stands, swaying (real film), 4 views; nobody there | level 0, no win, no gold; ends itself after 46 to 87 s; "The light is waiting" (5 of 5) |
| Soft bounce / shifting weight / slow small arm ripples (as much movement as the standing film) | level 0, no win (the meter cannot tell these from a standing child; see limits) |
| Dances 20 s, then leaves | level 1 kept, "ENERGY LEVEL 1 of 3 · You moved for 14 seconds", no win |
The number: how far the two busiest sure points (head, shoulders, elbows, wrists) are from their own slow average, in shoulder widths. Real dancing .30 to .59, standing films .11 to .25.
Meter starts at .22 (+.05 for a small far player), full speed at .45; sitting close (no hips in the picture) x1.5. One level = 6.5 s of full movement.

## Robots and old pages
`robot.cjs`: t-energy good = 3 levels, win, 42 s; still = no win, 46 s · t-freeze good = ends 94 s · t-wave good = 7 waves, win, 175 s; still = goodbye at 108 s (before: never ended).
`extra/x.cjs all`: 23 of 23. Old pages (nova, uppulse, wave, creature, greeter, groove2) load and play, no errors. Up Groove desk robot unchanged.

## Honest limits
- A bench, not a real child. The films are animated dancers; the "child" arms are a model. Real phone delay not measured (QUESTION).
- Wave at a laptop: desk play is built and passes the bench, but with a MODEL of a seated child, not a real one. A real child on a real laptop is the open test.
- Energy is loose and strict at once: clear dancing fills it fast; small soft movement does not fill it at all. The two were not separable on these films.
- [CLI-FILL] my numbers: freeze grace 0.9 s and bar 0.32; wave hold 0.16 s, steady 0.6 rad, shows 2, quit 3, gone 40 s, edge -8%; energy .22/.45, 6.5 s a level, remind 8 s, help 20 s, move on 34 s (same times as Up Groove), round cap 75 s.
