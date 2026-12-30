# The log and the video (`public/n3d/live/mods/log.js`), 28 Dec 2026, lane n7-log

Owner: "u need to add a log", "and record? each game, all full logs and even record the mp4".
On in `home`, `home-talk`, `t-up`, `t-wave`, `t-freeze`, `t-energy` (`"mods": [..., "log"]`, before `brain`). `&log=off` or `"log": {"off": true}` = the page without it.

**The owner's test link** (30 Dec 2026, lane n26-qa): with a code on the device the same log and film send themselves, nothing is asked. See `tools/n3d/qa/README.md`, part "The test link". Everything below is what everybody else gets, unchanged.

## What the player sees
- A small **Log** button (in a game: the low right corner of Nova's half; on the start screen: the left edge). While a video records it reads **● REC 1:23 · Log**.
- Once, on the start screen: "Record this game so we can fix it? The video stays on your phone until you send it." Yes / No. The answer is kept
  (`localStorage["nova.rec.v1"]`) and can be changed in the sheet. No answer = no recording, and the question comes again next time. **Never a recording without the yes.**
- The sheet: the last 15 lines, **Send log** (share sheet with a .txt file; cannot share a file = copied), **Send video** (share sheet with the file; cannot = saved to downloads),
  **Copy log**, **Delete** (two taps), recording on/off, and the list of the videos kept. The end screen of a game shows Send log / Send video once.
- The page uploads nothing. Sending = the phone's own share list, a download, or the clipboard.

## The log
One text line per event: seconds since the visit began, a kind, the details. On top a title and 10 lines (worked, failed, device, camera and microphone, body tracker,
game, hits, almost and misses, talk, picture and problems). Kinds:
`page device screen build permit net` · `media` (camera / microphone asked, on, failed, track ended or muted) · `START part STEP stepdone cue HIT almost MISS streak WIN DONE`
`freeze held level help moveon still lost found` · `say saycut snd big beat` (beat: every 16th) · `VOICE TOLD HEARD heard name pick chat listen door tap` · `socket` (opening, OPEN,
CLOSED code and reason; the address without what follows "?") · `pose` (once a second: tracker pictures a second, seen, which body parts are in the picture, shoulder width,
body height, a distance guess) · `fps` (every 5 s: median, low, longest picture) · `ERROR warn BANNER` · `rec` · anything another add-on sends with
`API.fire('log', {k: 'voice.tool', ...})` or `NLOG.add(kind, data)`.
Kept: `sessionStorage["nova.log.v1"]` + one key a page (so the door and the game it opens are one log; a new visit starts after 30 min without a page), and a copy of the whole
text in IndexedDB `nova-log / visits` every 10 s (the last 5 visits).

## The video
A canvas 540 px wide in the shape of the screen: her 3D canvas and the camera canvases are copied in right after the 3D picture is drawn, words, bubbles, buttons and count
dots are drawn again from the page (read 5 times a second), a small REC stamp. 20 pictures a second (15 once the engine has slowed a weak phone), 900 kbit video + 64 kbit sound.
Sound: `AudioNode.connect` to a context's `destination` also feeds a recording tap (only after the yes), so music, clicks, her recorded and her live voice are in.
Microphone: mixed in only when the page itself has one open (the live voice: `mic {stream}` event, `__brain.micStream`, or any `getUserMedia({audio})` the page makes).
**This file never opens a microphone**, so on pages without live voice the player's own voice is NOT in the video.
Format: the first the browser can write of mp4 (H.264 + AAC, H.264 + Opus), then webm (VP8 + Opus). The log line `rec ON format=...` says which.
Pieces go to IndexedDB `nova-log / chunks` as the recorder gives them; one file per page; closed on the way to another page (the door waits up to 1.5 s for it),
3 s after the game's end, and after 20 s hidden (a short look away only pauses it). The last 3 recordings are kept.

## Tests
- `node tools/n3d/log/rec.cjs check [WxH]` quick (in `tools/n3d/test/all.cjs`): no recorder without a yes, the log of a whole Wave game, the sheet, one log over a page change.
- `node tools/n3d/log/rec.cjs play t-wave good|bad [WxH] [out]` real time, real sound, recording on: writes `log.txt`, the video, stills; prints ffprobe.
- `node tools/n3d/log/rec.cjs fps t-wave yes|no [seconds]` frame rate with and without recording.
Never commit what these write (logs and videos of a real person never go into the repo).

## Measured on the test computer (software drawing, 2 cores, shared), 28 Dec 2026
- Full Wave game, good pretend player: mp4 (H.264 + Opus in this Chromium), 540x1168, 316 s, 3.5 MB, sound mean -17 dB. Bad player (half in the picture, slow): 302 s, 2.1 MB.
  The test browser draws only about 6 pictures a second, so these files are small; at 20 pictures a second expect up to about 7 MB a minute (the 964 kbit cap).
- Frame rate 6.0 without, 5.9 with recording; the game clock ran 5% slower with it (two runs each).
- Not proven here: a real Android phone (which format it writes, the share sheet with a file, the cost on its frame rate), the microphone inside the video.
