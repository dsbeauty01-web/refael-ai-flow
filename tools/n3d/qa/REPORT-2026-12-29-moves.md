# Wave and Up Groove after the robots' first report (29 Dec 2026, lane n14-moves)
Same robots, same tracker, free. Before = main f590f61. After = this change. Three robots (good, shy, statue), phone 390x844 and laptop 1280x720, `--nodoor`.

| | before | after |
|---|---|---|
| Wave, wrist, good kid (both sizes) | 0 lifts counted, both wrist steps passed over (0 of 4) | **10 of 10** lifts, 4 of 4 steps |
| Wave, elbow / row / whole wave / catch / send back, good kid | 10 of 10 / 6 of 6 / 2 of 2 / 6 of 6 / 6 of 6 | the same |
| Wave, shoulder, good kid | 4 of 6 | 6 of 7 |
| Wave, shy kid (half-size moves) | no win, sent home after 134 s and 174 s | **win both times** (315 and 324 s; wrist 4 of 6, elbow 3 of 3, shoulder 2 of 4, row 5 of 5, whole wave 2 of 2) |
| Wave, good kid, whole game | 292 s, 290 s | 199 s, 204 s |
| Wave, statue | nothing counted, no win | nothing counted, no win |
| Wave, "Your turn. Show me!" / "Now you. I'm watching." in one game | 7 to 8 times each | no line more than twice |
| Up Groove, shoulders or head not seen (robot that does not move them) | 41 s and "No rush" twice in a row (first report) | 19 s and 20 s: she leads 8 counts, no praise, goes on |
| Up Groove, longest time with nothing new, statue | 12.1 s | 9.2 s (her own opening show; in the lesson about 7) |
| Energy, the same, shy and statue | 14 s | 8.7 s |
| Up Groove, words on her face at the end | "You kept the pulse the whole song" at 155 s | none |
| False hits, praise for the statue | 0 | 0 |

The dummy changed too (a real hand instead of a stub), so the wrist line is rule + dummy. Split: with the old stub the tracker gives .011 to .025 of a wrist lift, with the new hand .042 to .061, the old bar was .075. The old rule fails with both hands. `WAVE-SEEING.md`.
Up Groove shoulders and head are still counted for the good robot only with the declared bypass.

Found on the way
- **Her two most used Wave prompts had no sound on the live page.** `u_alone` and `u_alone2` were missing in t-wave's list of sounds to load: her mouth moved, the words stood there, nothing was heard. Fixed.
- A row of three was passed by a still arm now and then (old test, seen in the lab: 2 times in 30 s). Fixed: all three joints must move.
- A child who sways a little in Energy waited up to 24 s for something new (bench players, not the robots). Now under 9 s.

Lines worth recording later (NOT made, nothing paid): the turn cues work now with old lines and silence. If there is a voice session anyway:
"Go on, your arm!" · "Follow the light with your hand." · "I'll wait. You go." · (shoulders or head not seen) "Let's do this one together." · (friends) "Look, they're bouncing! Join in!"

Only a real person on a real phone can prove: a real child's wrist at 2 to 3 m (the drawn hand is a drawing, the real films show an adult dancer); a real shrug and chin lift; whether the friends make a shy child move.
Not changed: desk play numbers of the Wave (only: the wrist counts up or down); a child out of the picture still waits up to 20 s between two calls.

Checks on the published code (main with the voice lane's work of 29 Dec): `test/all.cjs` 155 of 155 cases pass (run in parts: 78 phone size, 62 laptop size, 15 others). `games/bench.cjs wave`, 56 pretend players: every child on a phone wins (8 of 8), every "must not pass" player on a phone gets nothing it did not do; a slow child at a laptop passes 14 of 16 steps and wins.
