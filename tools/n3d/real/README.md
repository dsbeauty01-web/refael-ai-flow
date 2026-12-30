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
