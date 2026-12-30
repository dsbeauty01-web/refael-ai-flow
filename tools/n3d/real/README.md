# His laptop (lane n20, 30 Dec 2026)
Three real talks on Refael's laptop died or went deaf. This folder plays them again for $0 on a slowed computer, measures, and shows the talk as a play.

`NODE_PATH=/opt/npm-tools/node_modules V=1 node laptop.cjs C size=1366x768 slow=4 cam=/dev/shm/n20/cam.mjpeg out=/dev/shm/n20/run` (needs: camera film `node camera.cjs wave-desk2 14 cam.mjpeg`, his sentences as wav in `WAVS`, three + tasks-vision unpacked)
- `talks.cjs`: A, B, C = his three talks word for word at his seconds · D door -> game · R the line dies without closing · X it is cut (1006) · H the page stands still 7 s · N no name yet · W, U whole games by voice.
- `SITE_DIR=<older checkout>/public/n3d` = the same talk on older files. `trace=<s>` a browser trace, `prof=<s>` a profile, `shots=1` stills.
- `read.cjs <run.json>`: the numbers, `V=1` the talk. `decide.mjs`: sentences and what they must mean.
Measured where a person feels it: microphone sound where it ARRIVES (the stand-in), a tool where it is ASKED, her answer from his last sound to her first.

## What froze her
The body tracker asked the graphics card for its answer on the page's own thread (`readPixels`, .7 to 2.7 s a picture on a slow or missing card). The microphone sender, the voice socket, the tool answers and the game's clock stood in the same line; a picture of 900 ms also counted as only 100 ms of game time, so every wait took up to nine times as long.
- 1006 = the page was closed or reloaded while it stood still: nobody could say goodbye on the line.
- "No user message received" = the line is open, but the page (or the computer) sends nothing for a minute.
- A full, slow internet line gives nearly the same picture (another session measured it for the same talk C on his phone: silence alone was about 340 kbit/s). Which of the two it was in his three talks can not be told from the service's record; the Log's `speed` line will tell next time (`longest stop` = the page, `line quiet` = the line). Both are repaired.

## What is different now
| Part | File | Rule |
|---|---|---|
| Tracker in its own thread, one picture on the way, fewer while somebody talks, processor instead of card when the card is slow | `live/track.js`, `track.worker.js` | the page never waits for it |
| Voice line in its own thread: socket, microphone, pings, tools (answered in .23 s whatever happens), a dead line known after 3 s, his last seconds sent again on the new line | `live/mods/voice-line.js`, `voice.worker.js` | the page may stand still, the line does not |
| Drawing: a new picture only when the last is finished; lighter step by step (`PERF.level` 0 to 4), kept for the next page | `engine.js` `loop()` | clock = real clock |
| Everything built before the talk: shaders, textures, sounds, tracker | `engine.js` `warm()`, `prep()` | nothing heavy after the tap |
| Door and game in one page (a frame under the old one) | `live/shell.js` | she talks over the change |
| One place decides what his words mean | `live/decide.js` | a wish counts only when it is the whole meaning |
| Teaching lines as files in her live voice `l_*` | `voice-wave2`, `voice-up2` | on the move, never lost |
Switches for tests: `&trk=main`, `&sock=main`, `&stage=0`.
The Log has a line `speed` every 5 s and header line 11.

## Found with the real agent (30 Dec, evening)
- ONE SHORT WORD WAS NEVER ANSWERED. The service closes his turn when it hears QUIET after his word. The page keeps silence back to spare a weak line, so after "Wave." the service waited for ever, and every note of ours waited with it. Now the quiet is sent on until the service has written his words or she speaks (8 s at most), also after a note of ours. Stand-in: `eot=2600` behaves like the real service. Real agent, published page: "Wave." answered 2.4 s after his word, tool answered, she went on ("The Wave! Woo, my favourite!").
- THE LIVE HOST LETS THE BROWSER KEEP NO FILE: every change door -> game -> door fetched about 5 MB and 80 files again, and the game waited for all of them. In the real talk she said three lines and then stood silent for 25 s. Now `live/keep.js`: one visit = one download, the games' files come while they talk at the door, the game starts without the last voice files, and she goes on chatting until the game is there.
## Films
`node laptop.cjs FW slow=1 film=1 player=1 stop=1 out=<dir>` then `python3 film.py <dir> film.mp4`: door -> whole game -> "A new game." -> door, by voice only. `say.py` makes free words for him and, with `MOCK_VOICE=<folder>`, for the stand-in. In a film the live answers are the stand-in with a free voice, only the `l_*` lines are her live voice; the player is drawn and its points go straight to the game.
## Before / after, his talk A at 1366x768, main thread 4x slower, software graphics
| | before | after |
|---|---|---|
| longest stop of the page in the open talk | 2,677 ms (50 over .5 s) | about 120 ms |
| stop while loading | 9,901 ms | about 650 ms |
| microphone gaps over 300 ms | 72, worst 2,654 ms | 0 |
| tool answer | 859 to 970 ms | 7 to 54 ms |
| his last word -> her sound | 5.1 to 6.5 s | 1.1 to 1.2 s |
| the talk opens after the tap | 26.5 s | .6 to 1.5 s |
| "Wave." opens the game | never | yes |
NOT reached (last runs, 4x slower): in the change door -> game the page still stands .2 to .85 s, several times in about 10 s (her voice, the microphone and the tools go on meanwhile); in the Wave 2 or 3 stops of .2 to .5 s near the start; the change itself takes 8 to 20 s on such a machine. 6x slower at 1920x1080 the game was not up yet 23 s after the word; she keeps talking.
Whole test of 30 Dec: 171 of 174; the 3 others (an echo tried 5 s late, a microphone box the owner had removed, a second hello in Energy) were fixed in test or game and pass, with all live-voice cases, on their own.

# His PHONE, 30 Dec 16:38 Bangkok (door conv_9001mb350wdve8prfvep7gvna34b, Wave conv_4701mb352mxmecpvetqegq662b0q)
Replayed word for word: `laptop.cjs P | Q size=390x844 slow=2 net=8,150 cam=<wave-mid>`; single points: `QP` (too close, "Can you see me now?"), `QN` ("Okay, next." twice, "Yes please!"), `QM leak=1` (the stand-in blurts an instruction; he asks for the song), `QU` (the same wish in Up Groove).
| His fault | Why | Now |
|---|---|---|
| over 30 s from "Let's play Wave" to the game | parts loaded one after the other; camera, tracker and voice thread began last (the voice thread waited behind 100 sound files); after 20 s of loading the game did not begin by itself but waited for a tap | all side by side, the chosen game's files first (`engine.js` `ST`, `keep.js` `first`), begins by itself. Same test: 20.3 and 23.1 s -> 9.8 and 10.0 s. The Log line `perf.boot` tells the seconds on his phone |
| the list of games four times in 20 s | the prompt said "answer, then offer the games again" | once a visit: note `OFFERED` (brain.js) and LIST LAW in the prompt |
| "Can you see me now?": she guessed, the page said something else a moment later | her voice did not know what the camera shows | `camNote`: what the camera shows, in words, at every change; after his question he gets 9 s before "Ooh, you're close!" |
| "No words. Just watch the screen." spoken aloud | she paraphrased how she should behave | `LEAK` / `cutLeak`: the line ends after the sentence before it, on the letter clock; rule NOTES STAY INSIDE in the prompt |
| asked for the game and a song in part 5 of 8, got the lesson | nobody read it as a wish | `decide.js` act `play`: the music part starts at once (Wave: catch; Up Groove: dance). Two parts passed over in a row: "Want the music now?" once (`l_w_music`), yes = music, silence = the lesson goes on |
Not explained: 2.8 s of the 4.1 s before her answer to "Can you see me now?" are neither the turn, the model nor the voice in the service's own numbers.
Tests of this version: the whole test 174 of 174 (four small changes came in while it ran), then, after merging main (cues, test link), the 59 cases of the live voice, door, Wave, Up Groove, talks and log again: all pass. NOT tested with the real agent: the cap of the job was used up.
Left as it is: with the new cues she sometimes gives two reactions to the first try ("There goes your arm!" "I saw that one!").

# THE CHANGE DOOR -> GAME, second round (30 Dec, evening)
Left open by the first round: the page stood still .2 to 2.6 s while the game came up under her talk. `prof=<s>` in `laptop.cjs` now also writes `prof.json`: the profile is laid over the stops, so each stop has a name.
| Cause | Now |
|---|---|
| about 100 sounds asked for in one go at the first moment of the game (each request costs the page some thousandths of a second) | `easy()` in `keep.js`: six at a time with air between (chat, live, try, cues) |
| the canvas thrown away and made new although its size was the same, or twice for one change | `size(pr)` in `engine.js`: nothing when nothing changed; size and sharpness in one step; the hidden page takes its half-screen shape before it is shown |
| his camera picture went to a graphics card that is not there and back (2.9 s of 26 s) | no card: the 2D canvas is mixed by the processor (`willReadFrequently`), and a bit coarser at the lightest steps |
| her fitted body, her outline, three chimes calculated on every page | once a visit (`shape.js`, `KEEP`) |
| 16 "what is visible" questions to the browser in every picture | 16 times a second (`start.js`) |

Measured, main @ d529f76 -> 6c9c29b (which also holds 0749ea6), stand-in, software graphics:
| | before | after (3 runs without the profiler) |
|---|---|---|
| laptop 1366x768, 4x slower: "Wave." page opening -> game runs | 11.8 s | 7.7 to 7.9 s |
| longest stop of the page in that change | 2,612 ms | 362 to 477 ms |
| phone 390x844, 2x slower, weak line: the same | 8.4 s | 6.5 s |
| longest stop | 536 ms | 300 ms |
NOT reached: the goal of 200 ms. Six to eight stops of .2 to .48 s are left in the ten seconds of the change; no single task is over .3 s, they are many small ones in a row. A game opened directly still stops once for .58 s when the screen turns into two halves. Her voice, his microphone and the tools run in their own threads meanwhile. A run WITH film recording shows up to .74 s: that is the recorder of the test.
Also: "Pick two!" was said twice in the same words; the second time is now "Any two you like. Just say them!" (`l_two2`, 16 credits; the recorded voice still repeats the old line).
`film.py`: films made before this evening have the sound sliding up to 12 s early after quiet stretches (the recorder leaves them out). Repaired.
Whole test on the merged version: 178 of 178.
