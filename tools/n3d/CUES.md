# CUES: how a child knows WHERE, WHEN and DID IT COUNT (27 Dec 2026)
For every Nova movement game. Code: `public/n3d/live/cuekit.js` (the lights), `live/mods/react.js` (her face), used by `live/uppulse.js`
when the page json says `"uppulse": {"cues": 2}`. Lab: `tools/n3d/cues/`. Numbers marked [look] were tuned on stills, the rest has a source.

## The language (one sentence each)
1. WHERE = a gold band ON the body part. The same band on Nova (3D, on her bones, her body hides its far side) and on the player
   (drawn on the camera picture in the You box). Knees: a band on each knee. Hips: a belt. Ribs: a chest hoop. Shoulders: a band on each
   shoulder. Head: a crown on top of the head, never on the face. The shape differs by part, so colour is not the only signal.
2. WHEN = one ring closes on every lit band and touches it exactly on the click, then pops white. It is there on the two count-in clicks too,
   so the first judged click is the third time the child sees it land. Three dots fill on those clicks; the third is green with an up arrow.
3. COUNTED = within one picture of the game's decision: the band jumps green, a ring bursts out with rays, a tick mark, a word in the top band
   (PERFECT / GREAT / GOOD), the win sound. Bigger and louder for a better grade. Her band does the same in the same picture.
4. ALMOST = a small rise on the click that did not count yet: a soft dashed ripple and the small word ALMOST. No colour change, no sound, never a cross.
5. NOT SEEN = no light. A part the camera cannot see surely gets no band, and one kind line says why (list below).
6. Gold is the only action colour, green only means "counted". Nothing red, nothing on the face, at most one ring per band, one word at a time.

## Sizes
- By the body, with limits: a band on the player is .25 (knee), .21 (shoulder), .60 (chest), hip width + .24 (belt), .30 (crown) of the
  shoulder width in the picture, never under 9 and never over 22 (pairs) or 49 (belts) You-box pixels (box = 240 wide). [look]
- On Nova: band radius .125 (knee), .115 (shoulder), .30 (belt), .285 (chest), .21 (crown) of her hips-to-head length. [look]
- The ring starts 1.6 band radii out (1.0 for belts; at most 44 box pixels on the player) and lands at 1.32 radii = touching the band. [look]
- Lines have a dark edge (ink #34205f): her room is bright, added light alone does not show on it (measured on stills: old rings vanished on the wall).
- You box: 56% of a phone's width (was 38%), 30% of a laptop's width and beside her (was 26%, far right). The picture follows the player:
  any camera shape, the body fills the box under a 23% band for the word. Measured body height on screen: 187-205 px on a 390 phone
  (was 111-124), 320-380 px on a laptop (was 210-360 with the head filling the box at a desk).

## Timings (76 counts a minute: one count = .79 s)
- Ring: closes for .86 of a count, lands on the click (measured: within 1 picture at 60 a second; before: 2-3 pictures early), pops for .14.
- Counted flash: in the same picture as the decision. The sure decision reads a count from .7 before the click to .3 after, so it comes .30 s after
  the top. An EARLY look (.9 before to .1 after) may count a lift .14 s after the click, but only inside a row the sure look has just confirmed and
  only with good timing. Measured: 57 of 76 lifts of a steady player are shown early. Alone, the early look fails late children (bench), so it only adds.
- Before any decision the band already answers the player's own rise (bigger, brighter): feedback inside one camera picture.
- Lives: counted burst .5 s, almost ripple .42 s, word .75 s (skill game-vfx-juice: hits 250-450 ms, labels 700).
- Signs wait 1.2 s before they show (a tracker blink is not a sign) and .4 s before they go.

## Events a game fires (add-ons listen; `live/mods/README.md`)
`cue {part, parts, at, mode}` · `lift {part, grade, n}` · `near {part}` · `miss {part, why}` · `streak {n}` · `still {part}` ·
`lost {part, why}` · `found {part}` · `step`, `stepdone`, `win`. Her answers (react.js + alive.js): eyes and head to the cued part, nod + grin on a
lift, soft brows and a small smile on near, joy that grows with the streak, a lean-in when the player stops or is lost, relief when found.

## Fallbacks (each: what the player sees · what she says · can they play)
| When | Sign in the You box | Voice | Game |
|---|---|---|---|
| No camera (finger) | "No camera, so I can't see you. Dance along with me!" | her normal teaching lines | dance-along: she shows each part 8 counts, nothing judged, nothing praised, ends with the "come back" line |
| Camera, nobody / walked out | "I can't see you. Step into the picture!" | `u_back` now and then | paused; after 25 s it goes on as a dance-along ("I can't see you, so just dance along with me!"); judging returns when she sees the player |
| Too dark | "It's too dark for me to see you. Can you turn on a light?" | none (no recorded line fits) | same as nobody |
| Too close, head or shoulders cut | "You're too close. Take a small step back!" | `u_back` | paused, then dance-along |
| Top half only (desk, or close to a phone) | "Top half game: chest, shoulders, head. Stand 2 m back for knees and hips." for 7 s | normal | playable: knees, hips and whole body are left out |
| Knees cut off | "I can't see your knees. Take a small step back!" | normal | playable: no knee bands on the player, the lift is read from the hips |
| Too far (shoulders under 4.6% of the picture) | "You're far away. Come a little closer!" | normal | playable |
| Slow phone | nothing changes on screen | normal | playable: same judging (even grid), the two small lamps on her body are off at level 2 |
The signs SPEAK (27 Dec, late): a six year old cannot read them. Lines in `live/voice-up/`: `u_sFinger, u_sNobody, u_sDark, u_sClose, u_sFar, u_sKnees, u_sTop` (top half),
`u_sAlong` (the dance-along after 25 s), `u_sMore` (Energy). Rules: said when the sign appears; only when she is silent; her next game line waits until it has ended
(Up Groove) or the sign line waits for a quiet stretch of the script (Freeze, Energy); "I can't see you / too dark / too close" come again while she waits (14 s, then 18 s
later, three times at most), the others once a game; a missing line = a red banner, never a silent text. Made with the free local pipeline, each read back by Whisper
(`tools/n3d/cues2/voice`). Nothing in them is negative. Check: `tools/n3d/cues2/a.cjs signs` (every fallback: which sign, which line, no two lines at once).

## Test recipe (no person needed)
```
export NODE_PATH=/opt/npm-tools/node_modules PORT=<your port> TMPDIR=/dev/shm/tmp
node tools/n3d/cues/lab.cjs shots all <out>        # 16 pretend players you can SEE, 14 moments each, light-to-body distance
python3 -I tools/n3d/cues/sheet.py <out> <out>/sheets   # one sheet per player + table.md   READ THE SHEETS
node tools/n3d/cues/lab.cjs timing stand            # ring against the click, flash against the decision
node tools/n3d/cues/lab.cjs fall all <out>          # the eight fallbacks to the end of the game
node tools/n3d/cues/lab.cjs perf t-up 390x844       # draw calls, ms a picture
PAGE=play.html CFG=t-up node tools/n3d/uppulse/bench.cjs   # 36 players: must pass / must not pass
```
Targets: every light under 6% of the body's height in the picture from its part (now: under 1.1% on the player, under 2% on her; before: up to 28%) ·
ring within 1 picture of the click · flash in the decision's picture · every fallback ends by itself · bench not worse than `uppulse/AFTER.md`
(tables: `cues/BENCH-before.md`, `cues/BENCH-cues2.md`) · about +4 draw calls, +2 ms (now +1 call, +2,950 triangles, +0.5 ms).
The pretend player is drawn (head, shirt, legs) from the same points the tracker gets, and the lab measures against the DRAWN body through
the place where the game really put the camera picture, so a wrong crop, mirror or zoom shows up as distance.

## Freeze and Energy speak the same language (`live/mods/cues.js`, 27 Dec late)
A sixth part, `hands` (a band on each wrist), and two quiet states were added to the kit; nothing else is new.
| Moment | On the player's own body (You box) and on Nova | Word in the box |
|---|---|---|
| Freeze: dance | gold bands on knees, hips, shoulders, hands, beating | DANCE! |
| Freeze: count-down | three dots fill on the last three counts (two soft ticks); one ring closes on the belt (at a desk: the shoulders) and lands on "Freeze!" | |
| Freeze: the moment | the ring pops white, the third dot is the stop square, her "Freeze!" | FREEZE! |
| Freeze: hold | thin ice-white bands = still. A part that moves gets its gold band back, bigger the more it moves, with a dashed ripple; calm again .4 s after it stops | HOLD STILL + a bar that fills to the end |
| Freeze: held | every band jumps green, one burst and one tick mark, in the picture of the judge's answer | YOU HELD IT! |
| Freeze: moved | a dashed ripple on the part that moved most (the "almost" of the kit), no colour, no cross | SO CLOSE! |
| Energy: moving | gold bands on shoulders and hands that grow with the player's movement in the same camera picture; a gold glow around the body grows with the meter | three stars + YOUR ENERGY |
| Energy: nearly a level | from 72% of a level the ring closes on the shoulders on every beat | |
| Energy: level-up | waits for the next beat (at most 1.2 s), then green burst, tick mark, the star pops | LEVEL 1! / FULL POWER! |
| Energy: soft mover | seen moving, but under the bar that fills, for 2.5 s: dashed ripple, once the line "I see you moving! Give me a little more!" | MORE! |
The hold light uses the judge's own measure (how far a point travels, in shoulder widths, over the last .4 s) and starts at HALF the judge's bar, so it can only
show where the judge could also say "moved", and a still player sees no light (bench: `games/bench.cjs freeze` prints `hold-light` for every hold).
The meter of Energy stands beside the You box (it was at the far left of the screen, next to nothing of the player).
Calm colour: ice white (#e6f5ff). It is not an action colour; gold stays the only one, green still only means "counted".
Test: `tools/n3d/cues2/lab2.cjs` (drawn pretend players that dance, stop and hold; the same distance measure; timing; fallbacks; cost; clips), tables in `tools/n3d/cues2/README.md`.

## The Wave speaks the same language (`live/wave.js`, page key `"wave": {"cues": 2}`, 28 Dec)
Six places instead of body parts: wrist, elbow, shoulder of each arm (left to right on the screen). The kit got a place list (`spots`), a band list (`bands`) and `calm`; nothing else is new.
| Moment | On Nova, on the player's picture, later on the animal | Word in the box |
|---|---|---|
| She shows one joint | a gold band on that joint of the asked arm, on both bodies; dots one, two, up; the ring lands on the click where her joint is at its top | the joint: WRIST / ELBOW / SHOULDER |
| She shows a row or the whole wave | the band travels: one lit joint per count, in the order of the step, a ring on every joint | the joint that lifts now |
| The player's turn, one joint | same band; every four counts: dots one, two, ring + up arrow, rest. A lift counts at any time (the judge has no clock) | the joint |
| The player's turn, a row or the wave | the light WAITS at the next joint until the camera saw it lift, then goes on; the ring lands on the next click. In the fast catch two joints a beat | the joint |
| Counted | green burst + one tick in the picture of the decision; a row = its three bands, the wave = all six; one green light more on top of the box | GREAT! / YOUR WAVE! (last row of a side: the big FURRY ARM! instead) |
| Almost | dashed ripple on the joint: from rest it rose to 80-99% of the bar, stayed up .3 s, on a steady arm, and went down; or a row stopped one joint before its end. 3 s apart, at most 3 a step | ALMOST |
| Not seen | no light on an arm the judge does not use. Nobody: "I can't see you. Step into the picture!" + her line; arm out: "Show me your whole arm" + her line | |
| Catch the wave | her wave on her joints, then the ball, then the player's joints on the animal AND in the box | YOUR WAVE! |
| Her turn cue without words (29 Dec) | the ring and the dots go on, the frame of his half glows gold | YOUR TURN |
| No camera (finger) | the same lights on Nova only; the count (1, 2, 3) is the big number | |
The You box keeps its wide shape (a stretched arm is wide) but follows the player: the asked arm, or both, fills it. It is bigger than before in the catch part.
Test: `tools/n3d/cues3/lab3.cjs`, numbers in `tools/n3d/cues3/README.md`.

## For the next game
Import `cuekit.js`, hand it a state every picture (`{t, b, parts, rings, done, cue, hit, near}`), fire the events above, list `react` after `alive`.
Give every cue a body part and a click. If a cue has no body part the camera can name, redesign the cue (skill movement-tracking, rule 7).
Sources: skills game-cues-lights, game-vfx-juice, movement-tracking, performance-feedback-ai, lexi-ux-patterns; osu! hit circle (approach ring);
Just Dance (word above the dancer, glow before a gold move, sound + effect on it); CMU ETC "Designing innovative rhythm games" (look-ahead,
confirm every input in two senses, say how well); "Superimposed skilled performance in a virtual mirror" (PMC7805859: the model shown on the
learner's own mirror image helped more than the mirror alone).
