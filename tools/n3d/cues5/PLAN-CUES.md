# PLAN CUES (lane n53, 1 Jan 2027)

Owner, 1 Jan 2027, 11:34 Bangkok: "We need smart detecting cues, and start to implement cool games and features. The little touch-ups that make Nova the coolest."
Job: the child always knows, without reading, what Nova sees on his body, what she wants next, and how close he is. Cost 0.
Branch `lane/n53-cues` of refael-ai-flow. Push proven at 04:41 UTC. Pictures: `tools/n3d/cues5/audit/` (drawn pretend child only).
Picture links: https://github.com/dsbeauty01-web/refael-ai-flow/tree/lane/n53-cues/tools/n3d/cues5/audit

## (a) Audit: every cue today
The full audit, cue by cue (what, when, where, tied to what, one honest remark) is in the repo: `tools/n3d/cues5/AUDIT.md`. It was made by running all six games at 384 x 693 with a drawn pretend child. 41 pictures.

| Game | Worst thing found | Pictures (in audit/) |
|---|---|---|
| nn-wave | The white place outline lies over his face when he is close. The wanted joint is lit on him only in TOGETHER, not while she shows. Got it has no grade. No too-dark and no come-closer cue. Three joint colours (blue, orange, pink) plus gold | nn-wave-1-place, nn-wave-3-wrist-copy, nn-wave-4-all-copy, nn-wave-6-play-pass, help-nn-wave-close, -face, -far, -nobody |
| nn-freeze | Step back is a card of 12 words. The three grades (gold, silver, ice) are stars in HER pane, not on his body. The gold shower crosses his face. Nothing shows "danced enough" or "nearly still". A far child and a dark picture got no sign | nn-freeze-good-00042, -00046, -00054, -00070, help-nn-freeze-close, -dark, -face, -far, -nobody |
| nn-up | With nobody in the picture the whole tower fills by the clock and a glow, an arrow and the gold frame stand in his empty pane. Count dots lie on his face (the repo's own tests fail on it today) | nn-up-good-030, -045, -060, help-nn-up-nobody |
| nn-energy | An empty room hears "You're too close. Take a small step back!". The meter is at the pane edge, not on the body. The aura covers his face | nn-energy-good-030, -060, -070, help-nn-energy-nobody |
| rio-up | No state badge. An empty room is told "Step back, so I can see you". It is the only game that lights the part on both bodies at the same moment in the same colour | rio-up-good-010, -040, -080, help-rio-up-close |
| t-magic | No state badge, no help signs seen | t-magic-good-015, -050 |

Across the games (the table "The same cue in every game" in AUDIT.md):
1. No steady "I see you". The badge says "Talking" most of the time and knows only seen or not seen.
2. Four different sign elements (`#w3s`, `#uturn`, `#isign`, `#ryou`) at different places and in different colours, plus `#big`, `#say`, `#usign`, `#scard` that can stand at the same time. Help texts of 7 to 12 words.
3. The same thing has different words: FARTHER AWAY, STEP BACK!, a long card. The help does not know its reason (an empty room is told it is too close).
4. Only Energy shows how near he is, and at the pane edge. Nothing has a sound that rises with it.
5. Got it is never graded on the joint. Three games put lights over his face.

## (b) What his own plays showed
| Play | What happened | What it means for cues |
|---|---|---|
| Wave, phone, 31 Dec | 21 s of "Step back until I see your arms" with the phone in his hand at 0.4 m, only his face in the picture. The lesson went on, he could not succeed, he tapped Next 6 times | The state "only your face" needs its own moving picture, and the game must wait on it. A card with a time-out is not a cue |
| Wave, phone, 31 Dec | About 50 tries, nearly all "close", 1 counted. She said "a little more", never what | HOW CLOSE must be on the joint and must say which way. One tip at a time, never the same twice |
| Freeze, laptop, 31 Dec | He held very still (0.14, gold is under 0.45) and got "nodance" twice. Tracker 5 results a second, he had danced 0.8 s | With a slow tracker the cue must be forgiving and must show during the dance that it counts. TRUE also means: what he really did is shown |
| Freeze, laptop, 31 Dec | Tracker 5 to 11 results a second, game 20 pictures a second | Under 8 results a second: forgiving mode, nothing that needs fast tracking |
| Both | Signs at different places and colours between the two games | ONE PLACE |

## (c) The design, made exact (each rule can be checked; R numbers go into SKILL-cues-trying.md)
One shared add-on. File name: `live/mods/scues.js`, page key `"scues"`, global `CUES5`. The order says `mods/cues.js (new)`, but that file exists since 27 Dec (Freeze and Energy use it), so the new one gets its own name. [CLI-FILL]

Colours (the only ones): quiet white = she sees this joint · gold `#ffd23f` = she wants this part · green `#5dff9a` = counted · ink `#34205f` edge under every line. Nothing red.

| Rule | Exact | Checked by |
|---|---|---|
| R1 SEEN light | While a sure tracker result is not older than 0.6 s (slow tracker: 2.5 result times), a soft white dot (radius 0.09 shoulder widths, 45 % strong) sits on each of HIS joints that matter now (the task's joints, else wrists, shoulders, hips). No dot on nose, eyes, ears | test `seen`: dots within 6 % of body height of the drawn joints; 0 dots with nobody |
| R2 state badge | One pill at the top left of HIS pane, 32 high, with a small moving picture and at most 3 words: "I see you" · "Come closer" · "Step back" · "Too dark" · "Only your face" · "Move over" (half out at the side) · "Where are you?" (nobody). Never the word error. A state must hold 0.6 s before it shows and 0.4 s before it goes | test `badge`: each pretend child gets its state, and never another one for more than 1 s |
| R3 help picture | When the state is not "I see you" for 1.5 s, a moving picture (a small figure that walks back, comes closer, a lamp, a body that slides in) stands at the bottom middle of his pane, 72 high, never on his head box | look + `QA.covers()` |
| R4 WANT | `want(part, side, move)`: a gold ring on HER joint and on HIS joint in the same picture (same colour, radius by the body: 0.22 shoulder widths on him). With it a ghost: a faint gold outline of where the arm or body should go, drawn from his own shoulder with his own arm length, plus one arrow from his joint toward it | test: both rings present in the same step; ghost end within 8 % of the asked place |
| R5 mirror | side is HIS side. His right arm (points 12, 14, 16, right of the screen) is her Left bones. The pretend child "left-right confused" uses the other arm: the ring stays on the asked arm and one tip "other arm" comes (an arrow that hops from the wrong hand to the right one) | test `mirror` |
| R6 HOW CLOSE | `near(v)`: v 0..1. The ring on the joint fills like a clock (arc = v). Under 0.6 far (gold), 0.6 to 1 nearly (ring tightens to 0.8 of its size, bright gold, a soft tick), 1 got it. A tone rises with v (330 to 660 Hz, at most one note every 0.12 s). "Nearly" is on the screen and in the sound log within 0.2 s of the tracker result that crossed 0.6. Never a cross, never a low tone | test `near`: time from crossing to picture and to sound |
| R7 GOT IT | `hit(grade)`: on the exact joint, in the picture of the call: green flash, a ring that bursts (0.45 s), a short sound. Grades ok, good, perfect = 1, 2, 3 small stars over the joint and a bigger burst. No fail sign exists in the file | test `hit`: place within 6 % of body height, same step as the call |
| R8 SMART level | level 0 clean (3 hits in a row: no ghost, ring 0.75 size, no arrow) · level 1 normal · level 2 help (2 tasks in a row without a hit, or 6 s without nearly: ghost 1.5 times as thick, `CUES5.pace` = 0.75 so the game counts slower, one tip at a time). `help()` never gives the same tip twice in a row | test `smart`: good child reaches level 0, shy and slow child level 2; tip list has no equal neighbours |
| R9 slow tracker | Results counted on the game clock over 3 s. Under 8 a second: `CUES5.slow` = true, closeness is held between results and eased over one result time, the hit may come up to one result time late without losing its grade, no closing ring, no beat cue | slow run at 5 a second: same hits as at 20, no flicker (ring alpha never jumps more than 0.35 in one picture) |
| R10 partly out | A wanted joint that is not sure (visibility under 0.5, or outside the picture) is not judged and not lit. An arrow at the edge of his pane points in, the badge says "Move over" or "Step back" | child "half out": 0 hits refused wrongly counted, arrow on the right edge |
| R11 TRUE | `near` and `hit` do nothing and return false when he is not seen or the joint is not sure. A still child gets no nearly and no hit from the lab tasks (except freeze, where still is the task and needs a dance before). Nobody: no light at all | children "still" and "nobody": 0 lights on him, 0 sounds; `empty.cjs` stays as it was |
| R12 ONE PLACE | badge top left of his pane · help picture bottom middle of his pane · stars over the joint · at most one sign of at most 3 words from this file at a time · nothing of this file inside his head box (grown by 15 %) or her face box | test `place` on every film picture |
| R13 cost | At most 1 ms of page work a picture at 4 times slowed processor, no extra draw call in 3D (one 2D canvas) | `cost` run |
| R14 old cues | `?cues=old` = the page as before, the add-on does not load | test |

Call list of the file: `CUES5.seen()` (the state now) · `want(part, side, move)` · `near(v)` · `hit(grade)` · `help(kind)` · fields `level`, `slow`, `pace`, `state`.

## (d) Order of work
1. `live/mods/scues.js` + test page `c=cues-lab` (New Nova; four tasks: raise a hand, wrist wave, freeze, bounce; buttons for each pretend child).
2. Pretend children as body-point makers (`tools/n3d/cues5/kids5.js`): good, slow, wild, shy, small, too close, half out, left-right confused, still, nobody; a slow-tracker run at 5 a second. A film of each at 384 x 693. Machine checks of R1 to R13.
3. Round 1: a helper that built nothing watches the films as a child of 6 who cannot read, an active child of 8, a mother, a game designer. Publish, message the owner.
4. Switch on in nn-wave and nn-freeze by one key (`"scues": 1`), adapters inside the add-on read `W3` and `FZ`, so the game files of the other lanes are touched as little as possible.
5. Rounds 2 to 5 as far as they go: fix the worst thing named, film, judge, publish. Every score written.
6. The games' own tests again (Wave 3 robots 21, Freeze 3 children 17, speed). Rules into SKILL-cues-trying.md. REPORT-CUES-2027-01-01.md.

## Known before the start
- The real body tracker cannot load in this test machine (certificate error on the tracker's download). Every test here feeds body points straight into the page's camera path. `empty.cjs` cannot be judged here.
- No real phone, camera or child.
- Baseline before any change: Wave 3 robots 21 of 21 (also with New Nova), Freeze 3 with New Nova 17 of 17 games end clean, speed nn-wave 4.1 / 9.8 ms and nn-freeze 5.2 / 13.5 ms (middle / slowest tenth at 4 times slowed processor).
