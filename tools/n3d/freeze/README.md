# Freeze, rebuilt on the old Nova game's rules (lane n8, 28 Dec 2026)

Owner, after playing on his phone: "the freeze game not work in Nova. Take the detect for freeze from Nova, maybe apply some of the music, and fix the game. It's not good at all, the effects."
"Nova" = the old game in the private repo `dance-project`. Nothing was copied from it: the rules were read, written down with file and line, and written again for this engine.
The full write-up of the old game (493 lines, every number with its file and line) is in the owner's project docs: `claude/SPEC-old-freeze-rules-2026-12-28.md`. It is not in this public repo because it quotes the private code.

Files: `public/n3d/live/freeze-judge.js` (the judge, pure code) · `public/n3d/live/mods/freeze.js` (the game, the effects, the sounds) · `public/n3d/live/t-freeze.json` (the page) ·
small doors in `live/engine.js` (`API.statue`, `API.ice`, `API.songGain`), `live/mods/cues.js` (`"lights": 0`, `API.youDraw`), `live/cuekit.js` (one line).

**30 Dec 2026 (lane n23):** the judge is unchanged. New around it: a talk instead of a speech, six freezes, the shapes star, strong, one leg, low (no animals), our own song (`../fe/song.py`; the old Freeze song has an unknown licence and is not used). See `../SCRIPT-freeze-energy.md`.

## 1. Which old game, and how it decides
Three old Freeze pages exist. The one the owner locked ("decent, close to commercial level - lock it", `docs/MILESTONE-b0.10-freeze.md:3`) is `beta/freeze4.html`; `beta/freeze-nova.html` is the same game and the same judge with random music lengths.
The page that was "machine-certified" (`CHANGELOG.md:21`) is an older one whose judge was later measured as "every freeze a free star" (`docs/FREEZE2-MEASURED.md:34-36`): that judge was NOT used.
freeze4 and freeze-nova share one engine and one judge: `beta/lib/freeze-game.js`, `beta/freeze2/hold.js`, `beta/freeze2/judges.js`, numbers in `beta/freeze2/script.json`, music clock in `shared/music-engine.js`.

| What | The old game | Where |
|---|---|---|
| Music plays / stops | one song on an audio clock; 8 cuts at fixed song times, music before each cut 11.8, 9.6, 9.1, 10.5, 10.0, **1.2 (trick, no warning)**, 10.5, 9.6 s; song ends 3 s after the last hold | `shared/music-engine.js:35-53` |
| Before a cut | shape card 8 beats ahead; 4 beats ahead the melody dips to x0.62 and five ticks rise (1400 to 2220 Hz) at -4, -3, -2, -1, -0.5 beats | `music-engine.js:27-30, :160` |
| The FREEZE call | melody off and a bare beat on in 3 ms (never silence), the "FREEZE!" sting, an ice crack, all on the cut; Nova's pose starts 0.6 s earlier so it lands on it | `music-engine.js:163-174`; `freeze4.html:831-833, :861-869` |
| Grace | nothing judged for 0.6 s | `hold.js:9`; `script.json:53` |
| Which points | shoulders, elbows, wrists + one head point (nose, eyes, ears). Nothing below the waist | `judges.js:7, :19`; `lib/kp.js:34` |
| Sure-ness gate | tracker score over 0.30, then over 0.4; at least 3 points; "there" = both shoulders | `kp.js:14`; `judges.js:31-32` |
| The measure | mean movement of those points since the last NEW camera picture / shoulder width / time = shoulder widths a second; jumps over 0.8 dropped; a copied picture dropped | `judges.js:35-55` |
| Smoothing | energy x0.6 + new x0.4 a picture | `judges.js:54` |
| Own level | 2 s standing still before the music, nothing scored; bar = 2 x that level, held between 1.0 and 1.1 ("a guard rail, not a personalisation") | `freeze-game.js:32, :51`; `judges.js:90`; `FREEZE2-MEASURED.md:47` |
| Gold line | 0.45 | `script.json:20` |
| Sustained only | over a line for 0.25 s in a row; one calm picture starts again | `hold.js:21-34`; `script.json:54` |
| Held / almost / moved | held = never over either line. Almost (silver) = over the gold line, or a hand came or went, or over the bar only after 60% of the hold. Moved = over the bar earlier. Seen under 80% = not judged | `hold.js:38-45`; `freeze-game.js:34, :123-140` |
| Hold length | 2.5 s; the last one 5 s | `freeze-game.js:31`; `music-engine.js:51` |
| Shapes | star, bear, flamingo, frog, statue (trick). The shape is NOT judged, only stillness | `music-engine.js:35-51`; `freeze-game.js:6-7` |
| Stars, medal | one star a held hold; stars / judged holds: 0.9 gold, 0.6 silver, else bronze; no star = no medal; no numbers on screen | `kp.js:47-51`; `play.css:2` |
| Effects | gold light on moving parts; ice rim on the body climbing from the feet in 0.45 s and deepening; a 120 ms pulse when judging starts; frozen window (edge tint, crystals 35% at the cut and the rest over the hold, a ring that empties); gold star = gold shatter 250 ms + flash above the head + sparks + a ding one step higher for every star in a row; silver = silver shatter + 784 Hz chime; moved = melt; three in a row = fire on the hands | `shared/nova-lights.js:127, :191-239`; `shared/frost-window.js:18-119`; `freeze4.html:872-883` |
| Words | never negative ("no, wrong, bad, didn't, missed"); at most 6 words in the game; praise only from judge facts; she speaks after freezes 1, 2, 4, 6, 7 | `beta/tiers.js:13`; `freeze4.html:535, :761, :770` |

## 2. What was wrong with t-freeze before (played by the robot, 28 Dec, main @ 9afce1a)
- The page was a show with a freeze in it: hello, "move your arms", two rounds of "your turn / my turn", and only then the music. **First "Freeze!" at about 52 s.** Only **2 freezes** in a 94 s game, then three more dance bits.
- Nova stopped in whatever pose she had: no shape to copy. The music just stopped: no count-in, silence in the hold.
- The player's half showed gold rings on his joints and a small bar. No ice on him, nothing when he moved, the same small burst for a held hold. In the half-screen layout the engine's big words ("FREEZE!", "YOU HELD IT!") lie UNDER his picture, so only the small words of the cue add-on showed.
- The judge itself was not broken on the robot (held 2 of 2, a mover 0 of 2). It measured how far each point wandered in the hold with a bar of 0.32, grace 0.9 s. It gave one answer, held or moved: no "so close", no stars, no medal.
- Her words after a miss: "Oh! You moved. Next time!" (the old game ruled that kind of line out).

## 3. What the game is now
One add-on plays the whole game: a short look at the player, 2 s standing still (his own level), her line, then **8 freezes** on the song's beat with the old structure, a medal. About 2 minutes; the first "Freeze!" comes about 23 s after the tap.
| Thing | Old number | Here | Why it differs |
|---|---|---|---|
| Points, measure, jump filter, copies, own level, bar 2x between 1.0 and 1.1, gold line 0.45, sustained 0.25 s, almost from 60%, seen 80%, hold 2.5 / 5 s, medal 0.9 / 0.6 | as above | the same | |
| Sure-ness gate | score 0.30 / 0.4 (MoveNet) | visibility over 0.5 and 2% inside the picture | [CLI-FILL] another tracker (MediaPipe); a point guessed outside the picture shakes (`tools/n3d/games/DETECT.md`) |
| Smoothing | x0.6 / x0.4 a picture | the same at 15 pictures a second, written in seconds (0.13 s) | [CLI-FILL] phones give 10 to 30 pictures a second; a slow and a fast phone must read alike |
| Shaky points | the old tracker smoothed its own points (`beta/lib/play.js:94`) | every point is smoothed over 0.08 s before it is measured | [CLI-FILL] MediaPipe gives raw points; a night camera makes them shake. With points shaking 2% of the shoulder width, the old rule as it stands holds only 56 of 216 still holds (144 "so close"); with the smoothing 189 of 216, and still 0 movers (`JIT=.02 holds.cjs`) |
| Gold line | 0.45 fixed | 0.45, or up to 0.65 for a player whose own standing-still level is high (1.6 x the calm quarter of his 2 s); a player who moved through the 2 s gets 0.45 | [CLI-FILL] so a still player on a shaky camera is not told "so close" for ever. Cost: a player who sways gently all the time gets gold now and then (27 of 72 holds on the bench) |
| Grace | 0.6 s | 0.9 s | [CLI-FILL] the bench's player who stops 0.6 s late: "moved" in 195 of 216 holds with 0.6, in 0 with 0.9 (`holds.cjs`). 0.9 was this game's measured grace already |
| "Seen 80%" | counted in pictures | counted in time | [CLI-FILL] a lost picture on a slow phone counted double |
| One arm waving, body still | gold (hidden in the average) | "so close" | [CLI-FILL] each part also read alone, slowly; over 0.9 for 0.25 s = silver |
| Shifting weight all the time | sometimes gold | "so close" | [CLI-FILL] gold also needs the average of the hold under the gold line |
| Music before the cuts | 11.8, 9.6, 9.1, 10.5, 10.0, 1.2, 10.5, 9.6 s | 24, 20, 18, 22, 20, 3, 22, 20 beats of this page's song (2 beats a second) | the cut lands on a beat; [CLI-FILL] the trick is 1.5 s |
| Nova's pose lead | 0.6 s | 0.5 s (one beat) | [CLI-FILL] |
| "Dance first" | none: standing still all game earned gold | a hold earns a star only after 1 s of real dancing (energy over the bar: a slow walk on the spot passes, standing and swaying does not) in that round; else no star, not counted, "Ooh, dance with me first!" | kept from this 3D game (truth rule of 27 Dec). `"fz": {"needDance": 0}` gives the old rule |
| Finger play (no camera) | none | slide = dance, finger still = frozen, the same judge | kept from this 3D game; [CLI-FILL] a sixth of the screen a second = the bar |
Measured on this repo's tracked films (`tune.cjs`, MediaPipe, shoulder widths a second, median / 90%): held shapes 0.08 to 0.27 / 0.14 to 0.39 · standing and swaying 0.5 / 0.75 · shifting weight 0.55 / 1.1 · soft bounce 1.1 / 1.55 · big dancing 2.7 / 3.7.
The old repo's own numbers for the same kinds of film (another tracker): swaying 0.57 / 0.89, active dance 1.14 / 1.56, hype 2.55 / 3.57 (`script.json:18`). So the old bar and gold line fit here without a change.

Effects, by moment (sizes follow his shoulder width; nothing is drawn on a face):
- dance: gold light on his moving parts. Three stars in a row: fire on his hands until a miss.
- 8 beats before: the shape card (her half, bottom left). 4 beats before: the music dips, five rising ticks, the card beats with them, GET READY, one ring closes on his body and one on hers.
- the cut: music off, bare beat on, her "Freeze!", an ice crack, a 120 ms flash on both halves (faces left clear), a ring jumps out from his chest, she stands in her shape (she started into it half a second before), her room goes cold.
- the hold: ice bands on his bones climb from his feet in 0.45 s and deepen; a snowflake grows on every part that is still; a part that moves loses it and glows warm (never red); when the judge counts a move, a crack shows on that part with a small snap; ice crystals grow in from the edges of both halves; a ring in his top corner empties (no digits).
- the answer: gold star = both windows shatter gold, a four-point flash above his head, sparks and snow, a ding that climbs with the row, she cheers with gold light, YOU HELD IT, the star lands on the line between the halves. So close = silver shatter, a soft chime. Moved = the ice melts, NEXT ONE'S YOURS. The music is back at once.
- the end: the music fades, the medal, the stars he won counted once more with their dings, her goodbye.
Words she has no recording for are text with a pencil mark, never a made-up voice: "Stand still for a moment…", "So close! …", "Step back, show me everything!", "Dance with me first, then freeze!".
Recorded lines used: `music`, `freeze`, `held`, `w_p1`, `w_p3`, `c_wow`, `f_dance1`, `f_dance2`, `u_back`, `end`, `u_end0`. "Oh! You moved" is no longer said.

## 4. Music
The old Freeze plays one file, `freezegame/animal-freeze-song.mp3` (132 s). Nothing in the old repo says where it came from or under which licence (no note, no commit message, the file's tags hold only the encoder; the clone is shallow, so the first commit of the file cannot be seen).
Another file, `freeze.mp3` (96 s), is noted as "Suno-generated" in one code comment (`v44.html:1457`), but the game does not play it, and the plan it was made on is not written down.
**So no music was copied into this public repo.** The game plays this page's own song (`puppet/song.mp3`, already public here) with the old game's stop-and-go structure. The ticks, the bare beat, the crack and the dings are made in code, as in the old game.
For the owner: if the old song is his to publish (made by him, or made for him on a paid plan that allows it), say so and it can be put in: the cut times then come back from the old table.

## 5. Proof (robot only)
- `node tools/n3d/freeze/prove.cjs` : 24 pretend players, whole games, through the page's real camera path. Table in `PROOF.md`.
- `node tools/n3d/freeze/holds.cjs` : the judge alone against 7 kinds of player x 4 views x 3 picture rates x 2 hold lengths (1,224 holds). `JIT=.02` = a shaky camera.
  Clean camera: still holds 191 gold + 25 "so close" (hands at the picture's edge, close to a laptop) of 216, 0 "moved"; stops 0.6 s late 169 + 47, 0 "moved"; big and small dancers 0 gold of 144; shifting weight 0 gold of 72.
- `node tools/n3d/freeze/shots.cjs <who> <WxH>` : 22 stills at the game's moments. `clip.cjs` : a film from page pictures (no sound).
- `node tools/n3d/test/all.cjs` : the repo's one test command; the proof run is in it, once a screen size.
The pretend players are MediaPipe points of animated dance films (`tools/n3d/games/lm`), not people.

## 6. What only a person in front of a camera can tell
- Whether a real body, in real light, on his Android phone, is judged right: the films are clean. A real still person may wobble more than the films' "held" (0.1 to 0.4): then gold stars turn into "so close". The numbers to move are in `freeze-judge.js` (`moveTight`, `tightCeil`, `posTau`). After a real game `FZ.holds` in the browser console shows what the judge saw in each hold.
- The sound: the dip, the ticks, the bare beat, the crack, the dings, and how loud they are next to her voice. The robot browser plays no sound; nobody has heard them.
- The speed on the phone: the hold draws on his picture every frame. Measured only on the test computer.
- Whether 2 minutes and 8 freezes is the right length, and whether the one-leg flamingo is fun or too hard.
- No real child has been measured, here or in the old game (`script.json:19` says the same).
