# AUDIT of every cue the child sees or hears, all games, as they are on 1 Jan 2027 (lane n53)

How this was made: the code was read and every game was run in this checkout at 384x693 with a drawn pretend child (never a real person). Pictures: `audit/`. Tools: `shots-wave.cjs`, `shots-any.cjs`, `help.cjs`, `events.cjs`, `lab.cjs` (this folder).
Places are CSS pixels at 384x693, read from the stills (about +-5). "Her pane" = top, "his pane" = bottom. A threshold without a file name is NOT VERIFIED.
Colours: gold `#ffd23f`, ink `#34205f`, green `#5dff9a` (cue kit) and `#5dffb0` (Wave 3 outline), ice `#bfeaff` / rgb 190,236,255.
Not tested here: a real camera, a real child, real sound, the real tracker (jsdelivr is not reachable from the test browser: certificate error).

## The shared pieces (they appear in several games)
| Piece | Code | What |
|---|---|---|
| State badge `#cst` | `mods/chat.js` | white pill, dot + one word, top left at x 65 to 175, y 8 to 40. Text by this rule, in this order: live voice state, else `Talking` (she speaks), else `Listening` (microphone hears), else `Camera off` (finger), else `Watching` when `pl.seen`, else `Looking for you`. Pages with the `chat` add-on only |
| Turn pill `#uturn` | `talkkit.js turn(who, words)` | pill on the seam (top edge of his pane, centre). `me` = dark `#34205fe6` + arrow "WATCH NOVA", `you`/`both` = gold, `ice` = `#bfeaff` "HOLD IT". Gold frame 6 px around her pane (`#uher`) in her turn, around his pane in his turn |
| Honest sign `#usign` / `#c2sign` | `mods/cues.js`, `mods/start.js` | white box with a whole sentence, spoken once in her voice (`voice-up/u_s*`). Rules: shown after 1.2 s, gone after .4 s |
| Start card `#scard` | `mods/start.js` | white card in her pane with a small drawing, a sentence and a gold button ("Stay here") |
| Big word `#big` | engine `big()` | large letters over her pane |
| Cue kit | `cuekit.js` | gold bands on body parts, closing ring, green burst + tick, dashed ripple = almost. Used by Up Groove's dance, Energy, old Wave. NOT by Wave 3, NOT by Freeze 3 (`"cues": {"lights": 0}`) |

---
## 1. nn-wave (= t-wave3; `live/wave3.js`, `wave3see.js`, `wave3show.js`)
Pictures: ![place](audit/nn-wave-1-place.jpg) ![she shows the elbow](audit/nn-wave-3b-elbow-she-shows.jpg) ![together, wrist](audit/nn-wave-3-wrist-copy.jpg) ![all three](audit/nn-wave-4-all-copy.jpg) ![play](audit/nn-wave-6-play-pass.jpg)
Help: ![nobody](audit/help-nn-wave-nobody.jpg) ![too close](audit/help-nn-wave-close.jpg) ![only a face](audit/help-nn-wave-face.jpg) ![far](audit/help-nn-wave-far.jpg)

All lights are 2D on one full-screen canvas `#w3c` (z-index 2). Joint colours `COL`: wrist `#4fd0ff`, elbow `#ffb02e`, shoulder `#ff6fb0`.
| # | What is shown | When | Where (384x693) | Tied to | Honest remark |
|---|---|---|---|---|---|
| W1 | Sign `#w3s`: gold pill, ink letters, 23 to 44 px, pops in. Texts: HI name!, THE WAVE, WRIST, ELBOW, SHOULDER, WATCH, TOGETHER, NOW YOU!, ONCE MORE!, PLAY!, PASS IT, 3 2 1, WAVE!, YOUR WAVE! / n WAVES! | every step, stays until the next one | `me` = low in her pane (centre, y 300 to 340), `you` = on the seam, `mid` = centre at y 110 (in PLAY at y 65 to 105) | the script (`wave3.js SH.sign`), mostly the clock. WRIST / ELBOW / SHOULDER in the hello fall on her spoken words | one sign, 3 words at most: good. The colour changes: gold, joint colour for WATCH / TOGETHER, white for WATCH in PLAY. Its place jumps between three spots |
| W2 | Place outline: white dashed person of light, 6 px line, breathing; near play: one arm and one shoulder | step PLACE until he stands right | middle of his pane (x 192, y 450 to 620) | fixed place, NOT his body. Turns into a green `#5dffb0` skeleton ON his real points when `EY.place().ok` (`wave3see.js place`: shoulders seen, width under .245 of the picture, one whole arm, room at the side 1.55 widths) + sound `tick` | the white ghost lies OVER HIS FACE when he is close (pictures "too close", "only a face"). It is a fixed figure, not an arrow to where he should go |
| W3 | Place sign: STEP IN / TO THE MIDDLE / LIFT YOUR ARM / LIFT ONE ARM / FARTHER AWAY | PLACE, while not ok | `you` = on the seam | `EY.place().why`: nobody, side, arm, close | tracker tied. Other words than Freeze for the same thing ("FARTHER AWAY" here, "STEP BACK" there). No "come closer": a child at 3.5% shoulder width was let in (picture "far") |
| W4 | Buttons "Play close" (white, left) and "Next" (gold, right) | Play close after 20 s in PLACE; Next always | bottom of his pane, screen y 585 to 640 | clock / tap | Next covers his right knee or hand in some poses. Not a cue, but it is in his pane the whole game |
| W5 | Arm glow: gold line along the arm she chose + 3 gold dots | 2.2 s when PLACE ends | his arm | `EY.firstArm()` (the arm held out or seen better), sound `s-catch` | tracker tied, good. Only 2.2 s |
| W6 | HER joint: glow + white/colour ring (radius about 20 px), pulsing on the beat, joint colour; gold arrow with ink edge above it (elbow, shoulder only) | WATCH (she shows, twice), and on through TOGETHER | on her wrist / elbow / shoulder bone (`SH.her`) | script + her own bones. The pulse is the music beat | sits on the right joint (checked in 6 stills; a ring beside her arm in a first still was a fault of the test, see HOWTO-test.md a). No arrow for the wrist |
| W7 | HIS joint: same ring and glow, same colour, radius .26 shoulder widths | only in TOGETHER (`W3.copy`), not while she shows | on his wrist / elbow / shoulder (`SH.hisJ`) | place: tracker. Brightness and size: `EY.m.a` (how much the asked joint moved in the last .7 s over his own shake, `wave3see.js act`) | the only living "closeness" cue in the game: the glow grows with his move. No far / nearly / got it steps, no sound with it. The wanted joint is NOT lit on him while she shows it |
| W8 | Thread: curved line joint colour + white core from her joint to his, 4 dots running along it | TOGETHER, while `EY.m.active` (a over 1) | between the panes, crosses the seam and the sign | tracker (`m.active`) | clear "we are linked" cue. It crosses the TOGETHER sign on a phone |
| W9 | Arrow at HIS joint, gold, bobbing | TOGETHER when he has not moved (`W3.lead` over .4, after about 1.8 s quiet) | .75 shoulder widths above his joint | tracker (no move seen) | the only adapt-to-struggle cue. Points up for every joint; no ghost of the move |
| W10 | Joint done: burst of stars + ring in joint colour on his joint and on hers, event `lift {grade:'good'}`, sound `s-1` / `s-2` / `s-3` | when a part ends and he moved the joint (options `fast` 3.7 s, `good` 2.4 s in wave3.js; the exact rule is NOT VERIFIED) | his joint and her joint | `EY.m.good` = seconds of moving (needs 3.7 s for a quick end, else the part ends by the clock after 5 to 8 s) | the burst also comes when the clock ended the part: then it is only given if he moved (`S.good[j]`), checked in code, NOT VERIFIED by a run with a still child. No grade |
| W11 | ALL THREE: white line along his arm, gold comet running wrist to shoulder on him and on her | step `all`, TOGETHER | his arm and her arm | `EY.F[side]` (flow: hand moved, elbow over, elbow sinks), `W3.wu` | the comet on him runs when the flow started, so it shows a started wave, not only a finished one |
| W12 | PLAY: he stands beside her (cut-out or soft camera picture, left), ball of light gold + white with a trail, "PASS IT", 7 stars under the sign (gold = pass made, last one bigger) | step `play`, 50 s at most | ball on her hand, jumps to his hand, runs up his arm; stars at y 125; he at x 40 to 130 | ball waits on his hand and moves with `EY.F[s].u`; a pass counts on `EY.sum()` (waves counted). Stars = `W3.pass` | the progress stars are the only count in the game. The ring flashes and sparks around his hand cover his face and chest in the still (he is small, 90 px wide) |
| W13 | Pass made: stars, rings gold and white, room brighter, music layer opens, sounds `s-catch`, `s-jump`, `s-big` | each counted wave in PLAY | his hand and shoulder, whole room | `EY.sum()` rising; `lift {grade:'perfect'}` | always "perfect": no ok / good / perfect steps |
| W14 | Speech bubble `#say` (white, e.g. "Just like that!") | with her lines | her pane low, in PLAY centre at y 550 | her voice files | in PLAY it is a second text on screen beside the sign |
| W15 | Help lines, spoken: "Start with your hand", elbow, shoulder, arm; "I can't see you. Step into the picture!"; "Put the phone a few steps away" | no try: one every 8 s, each twice at most; nobody: at 19 s | voice | `F.need`, `S.lead`, `EY.place` | tracker tied. In ALL THREE the first help comes after 4.5 s without a start |
| W16 | State badge | always | top left | `pl.seen` + talking | shows "Talking" most of the time, so "Watching / Looking for you" is hidden exactly when she explains. Says "Watching" for a child of whom only the face is seen |

Missing or inconsistent (the 7 things):
1. Always-present "she sees you" + state: PARTLY. The badge exists but "Talking" hides it; it knows only seen / not seen. Come closer, step back, too dark, only your face exist only as the PLACE sign, only in PLACE. No too-dark cue at all in this game.
2. Wanted part lit on her AND him at the same moment, same colour, with arrow or ghost: PARTLY. Same colour and shape in TOGETHER. While she shows, only she is lit. Arrow only on her (elbow, shoulder) and on him only when he does nothing. No ghost of the move.
3. Living closeness meter on the part with rising sound: PARTLY. The glow grows with `m.a`. No far / nearly / got it, no sound that rises with it.
4. Graded hit on the exact joint: NO. One burst, grade always "good" (lesson) or "perfect" (play). No fail sign: good.
5. Adapts to a strong or a struggling child and to a slow tracker: PARTLY. Quick child: shorter parts (`W3.fast`). Struggling: she leads, one arrow, help lines. Slow tracker: the judge works at 8 results a second (robot "slow camera" passes), but no cue changes; his lights jump with each result.
6. Nothing lit or praised without the tracker: MOSTLY YES (`mayPraise`, `S.good`, robots "still" and "nobody" pass). By the clock: her own lights, signs, the 3 2 1.
7. Same place and colour in every game, one sign of 3 words, nothing on a face: NO. Own colours (blue, orange, pink per joint), own sign element and places, the outline on his face, sparks on his face in PLAY, sign + bubble together.

---
## 2. nn-freeze (= t-freeze; `mods/freeze3.js`, `freeze-judge.js`, help signs from `mods/cues.js` + `mods/start.js`)
Pictures: ![dance](audit/nn-freeze-good-00042.jpg) ![get ready](audit/nn-freeze-good-00054.jpg) ![hold](audit/nn-freeze-good-00046.jpg) ![ice master](audit/nn-freeze-good-00070.jpg)
Help: ![nobody](audit/help-nn-freeze-nobody.jpg) ![close, stays](audit/help-nn-freeze-close.jpg) ![far](audit/help-nn-freeze-far.jpg) ![only a face](audit/help-nn-freeze-face.jpg)

His lights are drawn in the You canvas `#yc2` (so they are cut at his pane). Her pane changes size: 263 px high in the dance, 416 in the hold.
| # | What is shown | When | Where | Tied to | Honest remark |
|---|---|---|---|---|---|
| F1 | Turn pill `#uturn`: WATCH NOVA (dark), DANCE! / DANCE WITH ME! / JOIN IN! / GET READY… (gold), LIKE ME! / HOLD IT (ice blue), STEP BACK! | every phase | on the seam, centre (y 225 to 255 in the dance, y 385 in the hold) | the song's beat (`plan.json`): `FZ.phase` | by the clock, as it must be in this game. 2 words: good. Another element, place rule and colours than the Wave sign |
| F2 | Gold frame 6 px around his pane | dance and cue (his turn) | edge of his pane | phase | by the clock. Shown also when nobody is there: NOT VERIFIED |
| F3 | Dance light: soft gold glow (rgb 255,210,90) on the joints that move, bigger and brighter the faster | `dance` | his wrists, elbows, knees, ankles, shoulders (`ICEJ`), never the face (`noFace`) | tracker: speed of each drawn point over .22 shoulder widths a picture (`freeze3.js youDraw`) | the best living cue of all games: it answers him inside one camera picture. It does not tell him "enough for a star": the bar `FZ.dancedS` / `danced` has no meter |
| F4 | Figure card: cream card with gold edge, her picture in the figure + its name (STAR, BEAR, FLAMINGO, FROG); turns ice blue in the hold | 8 beats before each stop, through the hold | top left of her pane, x 8 to 120, y 58 to 180 | the song | by the clock. The figure is never judged, yet it is the biggest picture on the screen |
| F5 | Count-in ring: one ice-blue circle around his chest that closes (radius 4.9 to 1.7 shoulder widths, line 2 to 4.5 px) | `cue`, the 4 beats before the stop | his pane, centre = between his shoulders + .9 widths down | place: tracker; size: the beat (`FZ.cutB - API.beat()`) | good: it lands on the stop. Thin and pale on a light wall. No ring on her |
| F6 | Big word FREEZE! | the stop | low in her pane, over her shins (y 370 to 400 when her pane is 416 high) | the sound clock | by the clock. Grey-blue letters on a dark room, weak contrast in the still |
| F7 | Ice: frost frame with branches around BOTH panes, ice lines with a bright rim on every bone of his body climbing from the feet up in .45 s, snowflakes on his joints | `hold`, 2.8 s (last one 5.6 s) | his whole body, never the face; frame on all edges | place: tracker. The ice on a joint falls off when that joint moves over the judge's bar (`J.st.joint`, `J.st.thr.move`) | tracker tied, honest: it is the judge's own measure. There is no "nearly": ice on or off |
| F8 | Hold ring: small round timer that empties | `hold` | top right corner of his pane (x 350, y 433) | the clock of the hold | far from his body, small (about 22 px) |
| F9 | Result: gold star + shower and ICE MASTER! big word (3 in a row) or a star in the row; silver; ice melts; big words ALMOST!, SO STILL! | after each hold | star row: dark strip at the top of her pane, x 135 to 370, y 55 to 82, 8 stars (gold, ice blue, grey); showers over his head and chest | `freeze-judge.js` (danced AND still 2.5 s = gold; stopped late or moved at the end = silver; still without dancing = ice star "So still!") | tracker tied. Three grades exist here (gold, silver, ice), but they are shown in the star row in her pane, not on his body. The shower crosses his face (picture "ice master"). "SO STILL!" is said to a child who only stood (by design) |
| F10 | Fire on his hands | `FZ.fire` (3 gold in a row), in the dance | his wrists | tracker place, streak | only for strong players |
| F11 | Sign "I can't see you. Step into the picture!" (`#usign`, white box, 7 words, spoken) | nobody for 1.2 s | in her pane | `pl.seen` false (`mods/cues.js`) | tracker tied. Long sentence |
| F12 | Start card: drawing + "Put the phone down and step back until I see your knees." + gold button "Stay here / head, shoulders and arms" | when hips or knees are not seen; she says it at 15 s and again at 40 s; plays close by herself after 24 s | her pane, x 15 to 370, y 240 to 400 (over her legs) | `mods/start.js` + tracker (which points are seen) | 12 words + a button. Covers her lower body. A child whose face fills the picture gets the same card, then plays with DANCE! and the badge says "Watching" |
| F13 | Too dark, too close, far away sentences | when true for 1.2 s | `#usign` | `mods/cues.js`: brightness under 42, shoulders under 4.6% of the picture (`farBelow`) | NOT seen on this page: the far child (shoulders 3.5% of the picture) got no sign in 60 s (picture "far"). A child in a picture at 12% light, still found by the pretend tracker, got no dark sign in 40 s (![dark](audit/help-nn-freeze-dark.jpg): his pane is almost black, the pill says GET READY…, the badge says Watching); whether that picture was under the bar of 42 was not measured, and a real tracker might have lost him |
| F14 | Buttons AGAIN (white, left) and NEXT (gold, right) | always in the game | his pane, y 585 to 640 | tap | they lie over his feet and knees (AGAIN covers a shin in the stills). After the end the tests note "Play again over the player" |
| F15 | Sounds: the song itself (dip and rising ticks 4 beats before a stop, ice crack on the cut, slam back), `win` | on the beat | sound | the song file | by the clock. No sound is tied to his own moves in the dance |
| F16 | Her lines after a freeze ("So still!", "Dance first. Then freeze!"), at most one, never in a hold | after freezes 1 2 3 4 7 | voice | judge result; names the part whose ice fell | tracker tied |
| F17 | State badge | always | top left | as in the Wave | "Talking" hides it. "Looking for you" was seen for nobody |

Missing or inconsistent:
1. "She sees you" + state: PARTLY. Badge as in the Wave. Step back = a 12 word card; nobody = a 7 word sentence; only-your-face has no cue; far and dark did not show in the test.
2. Wanted part on her and him, same colour, arrow or ghost: NO wanted part in this game. The figure is shown on a card and on her, never on him (no outline of the figure in his pane).
3. Living closeness meter with rising sound: PARTLY. The dance glow lives, but nothing shows how near he is to "danced enough", and nothing in the hold shows "nearly still". No sound follows him.
4. Graded hit on the joint: PARTLY. Gold / silver / ice exist, but as stars in her pane. The body only gets a shower.
5. Adapts: PARTLY. Play close, own stillness measure, a judge that works with 4 results a second. The cues themselves do not change; the ice and glow jump at 5 results a second (smoothing .6 a result).
6. Nothing without the tracker: YES for stars and words (17 pretend children: the statue gets ice stars, never gold; nobody gets nothing). Clock only: pill, card, ring size, FREEZE!, frame.
7. Same place and colour, one sign, nothing on a face: NO. Ice blue is a third action colour, the pill is another element than the Wave sign, pill + card + big word + badge can stand together, the gold shower crosses his face.

---
## 3. nn-up (= t-up; short lesson `live/isokit.js` + `isoup.js`, dance `uppulse.js` + cue kit; add-on `mods/try.js`)
Pictures: ![her turn](audit/nn-up-good-030.jpg) ![his turn](audit/nn-up-good-045.jpg) ![dance](audit/nn-up-good-060.jpg)
| # | What is shown | When | Where | Tied to | Honest remark |
|---|---|---|---|---|---|
| U1 | Sign `#isign`: HIPS, KNEES, CHEST, SHOULDERS, HEAD (dark pill, white, in her pane) and YOU! (gold pill, on the seam) | her turn / his turn of each part | `me`: low in her pane; `you`: on the seam at y 350 | the bar machine (beat) | by the clock. Third sign element with the same look |
| U2 | Shade: both panes darkened (rgb 14,7,36, up to 56%), a soft hole of light around the wanted joint on her and on him | lesson | around the joint | her: bones (`G.her`); him: `G.his(part)` points through `g.__cam` | strong focus cue, same on both. It darkens his own picture by half, so he sees himself badly. In the still the hole and ring on him sit on his face and chest for "shoulders" |
| U3 | Glow on the joint in the part's colour (knees `#ff5a4e`, others per part) + gold arrow with ink edge, bobbing on the beat | her turn on her, his turn on him | beside the joint | place: tracker; time: beat | same colour on both, but never at the same moment: first she, then he. Head gets no glow (never on a face) |
| U4 | Flying light (comet) from her joint to his joint and back | between the turns | across the seam | clock | says "your turn" without words |
| U5 | Tower: 5 floors at the left edge of his pane, each fills in the part's colour, gold roof when full; current floor has a gold edge | lesson and dance | his pane, x 12 to 66, y 370 to 560 | `ISO.fill[part]` = hits / 2 | tied to counted hits when he is seen; in the dance-along (nobody seen) it fills by the clock (see U9). It stands in his pane beside his body, 54 px wide |
| U6 | Hit: white ring burst with coloured dots, the part's instrument sounds (drum, bass, chord, clap, melody), floor fills | each hit in his turn | ring on his joint | `isokit.js hit(by)`: event `trying` (try-judge: the asked part moves over 1.5 x his own shake) or `lift` (game judge) | the only game where a SOUND answers his move. `trying` can fire for a sway (about 1 in 12 s, tools/n3d/cues/README.md). No grade |
| U7 | Gold frame around his pane | his turn | edge of his pane | turn | clock |
| U8 | Dance: DANCE! pill, cue-kit bands (gold) on his knees / hips / chest / shoulders / crown, closing ring, green `#5dff9a` burst + tick mark | the 32 count dance | on his body in `#yc2`; on her 3D bands | `uppulse.js` judge, ring = the click (`cuekit.js closing`) | tracker tied and graded in the kit (ok .5, good .72, perfect 1 = burst size). A different light language than the lesson before it (bands, not glows) |
| U9 | Help: start card "Put the phone down. Step back until I see your knees." + "Stay here"; white box "I can't see you, so just dance along with me!" (spoken) | card at 6 s when knees are not seen, said again at 21 s; the box at 26 s for nobody | card and box in her pane, over her chest; the box touches the sign | `mods/start.js`, `pl.seen` | run: ![nobody](audit/help-nn-up-nobody.jpg). An EMPTY room is told twice to step back until she sees the knees; then the lesson goes on as a dance-along by the clock. In the still of the empty room a glow and an arrow hang in the middle of his pane (`isokit.js hisL` falls back to the middle of his half), the gold frame is on, and the tower fills floor by floor: measured `ISO.fill` = 1 for all five parts and the whole-body part by the end, with `ISO.hits` empty, no `iso hit` event, no `lift`, no praise line. So the progress picture and the lights run with nobody in the picture; sounds and words do not. A close child: the card, then the top-half parts. A far child (3.5%): no sign. Dark: NOT run |
| U10 | Help words from `mods/try.js` ("Just a tiny one, with me", "Show me big") | still 4.5 s in his turn | voice | try-judge | tracker tied, at most 10 a game |
Found by the repo's own tests today (`test/all.cjs --quick`, `start t-up` and `talk t-up`, 390x844): the count dots `#udots` lie on HIS FACE ("on his face: udots", 6 cases fail for it before any change). NOT looked at in a still here.
Note: with the QA lane's made-up child the page was at its end after 75 s (`P.n = done`); the length of the dance was NOT VERIFIED.

Missing or inconsistent: (1) badge as above; (2) lit on both in the same colour but one after the other, arrow yes, ghost no; (3) no closeness meter on the part; a hit is on / off; (4) grades only in the dance, by burst size; (5) try.js lowers the bar 7% after three near misses and raises it 5% after three clean: the only game that adapts the bar; no slow-tracker change; (6) hits need the tracker, BUT with nobody in the picture the dance-along shows a glow, an arrow, the frame and filled floors in his empty pane (still above); the lesson moves on by the clock; (7) own sign element, shade over his picture, ring on his face for shoulders.

---
## 4. nn-energy (= t-energy; `mods/energy.js` + `mods/cues.js` with the cue kit)
Pictures: ![arms](audit/nn-energy-good-030.jpg) ![everything](audit/nn-energy-good-060.jpg) ![full](audit/nn-energy-good-070.jpg)
| # | What is shown | When | Where | Tied to | Honest remark |
|---|---|---|---|---|---|
| E1 | Turn pill: WATCH NOVA, ARMS UP… AND DOWN, YOUR TURN: ARMS, YOUR TURN: EVERYTHING, DANCE! | each part | on the seam | script | up to 4 words |
| E2 | Meter `#en`: upright bar that fills gold from the bottom, 3 stars beside it that turn gold | whole game | left edge of his pane, x 10 to 35, y 330 to 560 (in her turn a bar stands at the left edge of her pane) | `ENERGY` meter: movement of arms and bounce in shoulder widths, starts at `e0` .22, full at `e1` .45, fills in 5 s, drains in 14 s (`t-energy.json`) | a true living meter, but beside the body, not on the part. It is the only far / nearly / got it display of all games |
| E3 | Gold bands (cue-kit rings) on his shoulders and wrists that grow with his own movement | his turn | on his shoulders and hands | `mods/cues.js` rise per part, same camera picture | tracker tied. On the drawn child they look like small plates |
| E4 | Gold glow (aura) around his whole body | grows with the meter | his body | meter | covers his face in the stills (the whole pane turns orange) |
| E5 | Closing ring on the shoulders on every beat | from 72% of a level | his shoulders | meter + beat | "nearly" cue, tied to the tracker |
| E6 | Level up: green burst, tick, star pops, big word YOUR STAR! / LEVEL n / FULL POWER!, sound | on the next beat after a level is full | his body; big word low in her pane | meter | tracker tied |
| E7 | Soft mover: dashed ripple + MORE! + line "I see you moving! Give me a little more!" | seen moving under the bar for 2.5 s | his body, voice | meter | the only "nearly" word in any game |
| E8 | Help: white box "I can't see you. Step into the picture!" at 1.2 s; start card at 17 s; spoken "You're too close. Take a small step back!" at 32 s | nobody / close | her pane | `mods/cues.js`, `mods/start.js` (`t-energy.json` `start.stay` and `start.wide` = `u_sClose`) | run: ![nobody](audit/help-nn-energy-nobody.jpg). WRONG LINE: an empty room hears "You're too close" at 32 s, because the start add-on uses that line for "stay" whatever the reason |
Missing or inconsistent: (1) badge as above; (2) wanted part lit on him (bands) but not on her at the same moment: NOT VERIFIED on her; (3) meter yes, but at the pane edge, no rising sound; (4) levels, no per-joint grade; (5) NOT VERIFIED; (6) yes (all.cjs: still and nobody never win); (7) aura over his face, up to 4 words.

---
## 5. rio-up (`live/rioup.js`; no chat, no cue kit, own canvas `#rc`)
Pictures: ![knees](audit/rio-up-good-010.jpg) ![dance](audit/rio-up-good-040.jpg) ![end](audit/rio-up-good-080.jpg)
| # | What is shown | When | Where | Tied to | Honest remark |
|---|---|---|---|---|---|
| R1 | Sign `#ryou`: TOGETHER!, STEP IN, STEP BACK, TO THE MIDDLE, DANCE!, GREAT!; colour of the part (knees red `#ff5a4e`, then blue, green …) | each part | on the seam, centre (y 325 to 365) | script; place words from his eyes `EY` | one sign, 2 words: good. Fourth sign element. The colour changes with the part |
| R2 | Sign `#rme` (dark): part names, YOU DANCED!, YOU MADE THE SONG! | his turn to show, end | top left of Rio's pane | script | |
| R3 | Glow on RIO's part in the part's colour | each part | his knees / shoulders / chest … | Rio's bones | |
| R4 | Faint dots on HIS part in the same colour | the same time | his knees / shoulders … in his pane | tracker place | same moment, same colour on both: the only game that does this while the teacher shows. The dots are small (about 6 px) and easy to miss |
| R5 | Song blocks: 5 small tiles with a figure at the left edge of his pane; one lights gold / green for every part he woke up | whole game | x 12 to 52, y 430 to 630 | `RUP.fill`, counted bounces | progress tied to the tracker |
| R6 | Hit ring: orange ring on the part | a counted bounce | his hips / knees | `rioup.js` bounce judge (down by more than his own shake, and up again) | tracker tied; no grade |
| R7 | Place outline: person of light head to knees, green when right | PLACE, 6 s at most | his pane | `EY` | same idea as Wave 3 |
| R8 | No state badge at all | | | | a child is never told "I see you" except by the dots |
| R9 | Help, run here: nobody = sign STEP IN, spoken "Step back, so I can see you!" at 4 s (wrong for an empty room), then "Hey, where did you go? Step back into the picture!" at 15 s and 30 s. Too close or only a face = sign STEP BACK, at 8 s "Okay, right here is fine. We use the top half!" and the game goes on with shoulders and head | PLACE | sign on the seam | `EY` in rioup.js | ![close](audit/help-rio-up-close.jpg) the quickest and kindest of all games for a close child. The first spoken line does not know the reason |
Missing or inconsistent: (1) NO badge; (2) yes for the same moment and colour, no arrow, no ghost; (3) no; (4) no; (5) plays near ("right here") for a close child; NOT VERIFIED for the rest; (6) yes after fix n46 (nobody: waits and invites); (7) own colours per part, own elements.

---
## 6. t-magic (`mods/magic.js`)
Pictures: ![pick](audit/t-magic-good-015.jpg) ![animal](audit/t-magic-good-050.jpg)
| # | What is shown | When | Where | Tied to | Honest remark |
|---|---|---|---|---|---|
| M1 | Five round picture buttons with a name (Tiger, Monkey, Frog, Dragon, Five of me) | pick step | around his body in his pane, left and right of his shoulders and hips | his hand over a button (tracker), or a tap, or his voice | the buttons stand in his own picture; "Five of me" lies over his thigh |
| M2 | Big word (TIGER! …) and her line | after the pick | her pane | pick | |
| M3 | His picture grows fur, then he is the animal beside her | arms lifted (NOT VERIFIED which threshold) | his pane, then the whole screen | tracker | NOT VERIFIED: the made-up child never lifted both arms; the still at 50 s shows the result all the same, so the moment also comes by the clock |
| M4 | Buttons "Another animal", "Dance with Nova", "Back to me" | in her room | low, centre | tap | |
No badge, no sign pill, no body lights. Of the 7 things only (6) can be asked, and it is NOT VERIFIED.

---
## 7. Old t-wave (one paragraph)
`live/wave.js` with `"wave": {"cues": 2}` and the short lesson (`iso`). This paragraph is from the notes `tools/n3d/CUES.md` and `tools/n3d/cues3/README.md` and two stills, not from a code read. Pictures: ![t-wave lesson](audit/t-wave-good-040.jpg) ![t-wave later](audit/t-wave-good-080.jpg). It speaks the cue-kit language: one gold band on the joint that lifts next, on her, on his picture and on the animal; dots one, two, up and a ring that lands on the click; green burst + tick when counted; a dashed ripple + ALMOST (rose to 80 to 99% of the bar, .3 s, steady arm); signs "I can't see you", "Show me your whole arm". His picture is a small box that follows the asked arm. It has what Wave 3 dropped: a ring on the click, ALMOST, one gold colour. It lacks what Wave 3 added: the thread between the two joints and her copying him. Its lesson part uses the isokit shade and glows (as Up Groove). One test of its lesson fails today ("two people": AGAIN button over the player), before any change.

---
## The same cue in every game
| Cue | nn-wave | nn-freeze | nn-up | nn-energy | rio-up | t-magic |
|---|---|---|---|---|---|---|
| The one sign | `#w3s` gold pill; low in her pane / on the seam / top centre | `#uturn` pill on the seam; gold, dark or ice blue | `#isign`: dark in her pane, gold on the seam | `#uturn` on the seam, gold | `#ryou` on the seam in the part's colour + `#rme` dark top left | big word only |
| "She sees you" | badge top left (hidden by "Talking") | badge top left | badge top left | badge top left | none | none |
| Nobody | sign STEP IN on the seam + white dashed outline + line at 19 s | white box, 7 words, in her pane, spoken | card "step back until I see your knees" (wrong reason), then white box "…dance along with me!" | white box 7 words at 1.2 s, card, then spoken "You're too close" (wrong) | sign STEP IN, spoken "Step back…" then "where did you go?" | NOT VERIFIED |
| Step back | sign FARTHER AWAY on the seam, outline over his face | card with 12 words + "Stay here", or pill STEP BACK! | card with 10 words + "Stay here" | the same card + spoken "You're too close" | sign STEP BACK, plays near after 8 s | none |
| Come closer | none | none seen at 3.5% | none seen at 3.5% | NOT run | NOT run | none |
| Too dark | none (run at 12% light) | none seen at 12% light | NOT run | NOT run | NOT run | none |
| Only your face | FARTHER AWAY (same as too close) | same card as too close | NOT run | NOT run | STEP BACK, then plays on with the top half | none |
| Wanted part on HER | ring + glow in the joint colour (blue / orange / pink), arrow | none (figure card) | hole of light + glow in the part colour + gold arrow | NOT VERIFIED | glow in the part colour | none |
| Wanted part on HIM | the same ring, only in TOGETHER | none | the same hole + glow + arrow, in his turn | gold bands on shoulders and wrists | small dots, same moment as on Rio | picture buttons |
| Your turn | sign TOGETHER / NOW YOU! | pill DANCE! + gold frame on his pane | sign YOU! + gold frame + comet | pill YOUR TURN: … | sign TOGETHER! | none |
| How close (nearly) | glow on the joint grows; no step, no word | dance glow by speed; ice on / off | none (hit or nothing) | bar at the pane edge + aura + ring from 72% + MORE! | none | none |
| Got it | star burst + ring in the joint colour on both joints, tone per joint | gold star in the row in her pane + shower on him, ICE MASTER! | white ring + dots on the joint, instrument sound, floor fills | green burst + tick + star, big word | orange ring, tile lights | fur |
| Grades | none | gold / silver / ice, in her pane | none in the lesson; burst size in the dance | 3 levels | none | none |
| Progress | 7 stars under the sign (PLAY only) | 8 stars at the top of her pane | tower at the left of his pane | bar + 3 stars at the left of his pane | 5 tiles at the left of his pane | none |
| Sound tied to his move | on a counted joint / wave only | none (all in the song) | yes, every hit | level up | NOT VERIFIED | NOT VERIFIED |
| Action colour | blue, orange, pink + gold | gold + ice blue | 5 part colours + gold | gold + green | 5 part colours + gold | none |
| Over a face | place outline; sparks in PLAY | shower after a gold hold | light hole and ring for shoulders | aura | not seen | not seen |

## The five worst things, in order
1. There is no steady "I see you" cue. The badge is the only one, it says "Talking" most of the time, it knows only seen / not seen, and rio-up and t-magic have none.
2. Four different sign elements (`#w3s`, `#uturn`, `#isign`, `#ryou`) with different places and colour rules, plus `#big`, `#say`, `#usign`, `#scard` that can stand at the same time. The help text is 7 to 12 words in Freeze, Up Groove and Energy.
3. The same thing has different words and shapes: FARTHER AWAY (Wave), STEP BACK! / a long card (Freeze, Up Groove, Energy), STEP BACK (Rio). The help does not know its reason: an empty room is told "step back until I see your knees" (Up Groove), "You're too close" (Energy) and "Step back, so I can see you" (Rio). No come-closer and no too-dark cue was seen in any run.
4. Only Energy tells him how near he is, and it does so at the pane edge. Wave 3 has the number (`EY.m.a`) and shows it only as glow size. Nothing has a rising sound.
5. "Got it" is never graded on the joint, and three games put lights over his face (Wave outline, Freeze shower, Energy aura).
