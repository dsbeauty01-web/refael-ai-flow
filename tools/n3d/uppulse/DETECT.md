# Up Groove: seeing and cues, before and after (27 Dec 2026)

Files: `public/n3d/live/uppulse.js` (game), `tools/n3d/uppulse/` (bench, stills, robots). Page jsons were not changed.
Bench: 36 pretend players through the page's real camera path (real MediaPipe points from dance films, real tracker shake).
"Lifts seen" = of 100 counts, how many the game counted. A step has 12 rounds. Full tables: `BEFORE.md`, `AFTER.md`.

## Children who really do it (must get through)
| Player | BEFORE: rounds passed, lifts seen, a grown-up pressed NEXT | AFTER: passed alone / with her help / she moved on, lifts seen |
|---|---|---|
| Real dancer film, big bounce (2.3 m, far, near, dark, ankles hidden) | 12 of 12, 60-70, 0 | 12 / 0 / 0, 84-92 |
| Real dancer film, small bounce (also to the side, 12 pictures/s) | 12 of 12, 41-43, 0 | 12 / 0 / 0, 81-86 |
| Child, clean timing | 12, 30, 0 | 12 / 0 / 0, 81 |
| Child, usual (a bit late, uneven; also dancing in the intro) | 11, 20, 1 | 12 / 0 / 0, 64-71 |
| Child, small and far (3 m) | 12, 20, 0 | 12 / 0 / 0, 50 |
| Child, near; to the side; 12 pictures a second | 8-11, 13-18, 1-4 | 12 / 0 / 0, 60-74 |
| Child, 10 pictures a second, 12% lost | 3, 8, 9 | 12 / 0 / 0, 60 |
| Child, shaky tracker; ankles hidden | 10-11, 17-21, 1-2 | 12 / 0 / 0, 53-71 |
| Child, slow phone (0.2 s late) | 4, 7, 8 | 12 / 0 / 0, 47 |
| Child, only bounces the knees (soft pass in kid mode) | 8, 11, 4 | 12 / 0 / 0, 62 |
| Child, big moves, loose timing | 12, 49, 0 | 12 / 0 / 0, 65 |
| Child, small moves (half size) | 0, 2, 12 | 9 / 3 / 0, 30 |
| Child, dim room (tracker unsure) | 7, 30, 5 | 8 / 2 / 1, 39 |
Usual time for one round: before 10 to 24 s (many never ended), after 7 to 12 s. Nobody needs NEXT any more.

## Must NOT pass
| Player | BEFORE: rounds passed by mistake, game length | AFTER: rounds passed by mistake, game length |
|---|---|---|
| Standing (2 films, shaky, dark and far, ankles hidden, dim at 10 pictures/s) | 0-2 of 12, stuck 7 min, NEXT 10-12 times | 0, ends itself in 2.5 min |
| Walking on the spot | 4 of 12 | 0 |
| Arms only | 5 of 12 | 0 |
| Down on the beat (child, real film) | 0-1 of 12 | 0 |
| Half tempo, double tempo, only the wrong body part | 0 | 0 |
| Real dancer on her OWN tempo | 12 of 12 | 1 of 8 |
No "must not" player gets the win, the gold, or Bop (checked on `t-up`, both `live.html` and `play.html`).

## What was wrong, and what changed
1. A small child's lift at 2 to 3 m is as big as a standing body's shake on the tracker (both .03 to .06 shoulder widths, measured), so the old size bar lost
   most real lifts. Now a lift counts when it is part of a PULSE: two or three counts in a row rise together on the beat (shake cancels, a pulse adds up).
2. Own calibration: the intro (no score) measures each player's shake on every curve and sets the size bar. Dancing in the intro is noticed.
3. Low picture rate and lost pictures: every count is read on an even grid, so 10 pictures a second judge like 30.
4. Visibility: a body part must be surely seen for a moment (0.5, hands 0.6); it comes and goes slowly, never guessed.
5. Slow phone: the player's steady lateness is learnt (at most about 0.12 s) only from lifts that agree with each other.
6. Graded: PERFECT within about 0.06 s, GREAT 0.12 s, GOOD 0.17 s. Size is forgiving, timing is not.
7. Not fooled: the standing foot is the floor (marching is no lift); big arm swings are not chest or shoulders; a lift that jumps around inside the count (other tempo) is out; a light goes out after 3 empty counts.
8. Never stuck: reminder at 8 s, at 20 s she helps (does it with the child), at 34 s she moves on with one kind line. Three rounds in a row without lifts: "let's just dance". Nobody chose two parts: she chooses.
9. The win (gold, "LIFTS!") now needs a finished step or 4 in a row in the dance. One fix line at most in a round.

## Cues (stills at 390x844 in this folder, read one by one)
`1-count-in` part name, READY, UP! on the beat · `2-ring-closing` a gold ring closes on her lit part and lands just before the click ·
`3-lift-word` small word in the You box · `4-your-turn-far` a far child still fills the You box · `5-shoulders` ·
`6-she-helps` · `7-whole-body` one ring only · `8-ankles-hidden`. The You box names the part ("YOU · KNEES") and has the same ring.

## Proof
Robots on `uppulse`, `groove2`, `t-up`: good, whole, cam finish with 5 parts and 84 lifts; reversed and still: 0 lifts, 0 parts, ends in 153 s. Slow and NEXT robots finish. Extras test `x.cjs all`: 23 of 23 pass. No page errors in any run.

## Honest limits
- All of this is a bench, not a real child on a real phone. The real phone delay is not measured (QUESTION).
- Dim room and very small moves are slower (some rounds need her help; one round was moved on).
- A real dancer on another tempo still got 1 round of 8, when she fell in step with the beat for 4 counts.
- Knees and hips cannot be told apart by the camera (same as before). No new voice lines were made: help and move-on reuse old lines.
- [CLI-FILL] my numbers: help 20 s and move on 34 s (task said "about 20 s"), pulse sizes and windows (tuned on the bench).
