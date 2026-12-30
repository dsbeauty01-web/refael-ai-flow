# Robot players (n9, 28 Dec 2026)

The owner's order: "I do not want to be the tester any more. Create a few fake agents that demo the game but make it a real test: use voice, and a dummy for the detection. Add log and detection. Run QA, then fix."

## One line, free
```
NODE_PATH=/opt/npm-tools/node_modules node tools/n3d/qa/robots.cjs            # 7 robots x phone and laptop: door -> four games -> goodbye. About 70 minutes on a 2-core server.
node tools/n3d/qa/robots.cjs good 390                 # only robots / sizes with these words        --games wave,up
node tools/n3d/qa/robots.cjs --video                  # also a film of every visit (1 picture a second, with sound)
node tools/n3d/qa/robots.cjs --clip good:wave:20:55   # a smooth clip of one game (8 pictures a second), second 20 to 55
node tools/n3d/qa/report.cjs <out folder>             # the tables again from the saved results
```
Out (default `/dev/shm/out/robots/<robot>-<size>/`): `result.json` (everything, per door and per game, with the checklist), `page-log.txt` (the page's console), `visit.mp4` / `clip-*.mp4`, `end.jpg`; and `table.md` for all.
Exit code 1 when any check fails. Needs: Playwright, three.js 0.188 at `/dev/shm/t/package`, `@mediapipe/tasks-vision@0.10.14` unpacked at `/dev/shm/p/mp/package` (`MP_DIR`; `npm pack` it), the voices of `voices.py` for the films' sound (`VOICES`).
Three cheap cases are also in `tools/n3d/test/all.cjs` (search "robot players"); they fetch the tracker package with npm when it is missing.
`--shots chatty:up:150,152 --nodoor` = stills of one game at those seconds. `report.cjs <folder> --rejudge` = today's checklist over saved runs.

## The robots (`personas.cjs`)
| # | Robot | Voice | Body |
|---|---|---|---|
| 1 | Good kid | child-like, clear | does every move well |
| 2 | Shy kid | child-like, quiet (-31 dB), one word, long silences | starts 5 s late, half-size moves |
| 3 | Chatty kid | child-like, fast; asks in the game, talks over her | good, stops moving while talking; moves in the second Freeze hold |
| 4 | Messy room | far away, room echo and noise | good, but: too close, walks out, half in the picture, light off, far away |
| 5 | Finger kid | never talks | no camera; taps the name, the games, the chat buttons |
| 6 | Adult tester | a man: "hi" three times, "can you help me choose?", "I didn't say freeze", changes his mind | phone: stands; laptop: sits (head and chest) |
| 7 | Statue (control) | silent | stands in the picture and does nothing: every praise for it is untrue |

## What is real and what is not (say it plainly)
- **BODY: the real tracker runs.** `doll.js` draws a pretend child from 33 true body points into a pretend camera picture; the page's REAL MediaPipe tracker (the page's own model file) looks at that picture; what it finds goes down the page's real camera path into each game's real judge. The robot knows the true pose, so hits and misses are counted against the truth (`body.js`).
  The tracker finds the dummy in 100% of clean pictures; middle error .03 to .10 shoulder widths at head, shoulders and wrists, .2 to .3 at hips and knees (a steady offset).
- **DECLARED BYPASS 1, Up Groove shoulders and head.** A drawing cannot shrug: the tracker gives back 6% of the dummy's shoulder lift and nothing of its chin lift (knees and hips 63%, chest 22%). For these two parts the true small lift is ADDED to the tracker's points. Without it (`assist: false`) the robot shows what a child sees whose shoulders are not detected. Whether the tracker sees a REAL child's shrug (8 pixels at 2.3 m) is not proven by anyone yet.
- **DECLARED BYPASS 2, words in the games and on the recorded door.** Headless Chromium has no speech service, so the free hearing layer (`listen.js`) gets the robot's words as TEXT through the pretend recognizer (`listen/fake.js`). The speech-to-text step is not tested there. It IS tested in the live talks (below).
- **CLOCK.** The games run on the test clock (no drawing between pictures), like `test/all.cjs`. This server draws 2 pictures a second in real time, so real-time play here would be slow motion. So "frame rate" is given as: pictures a second HERE with software drawing (not a phone number), plus draw calls and triangles (the same everywhere).
- **SOUND of the films** is rebuilt from the page's own sound log (which line or sound started at which second) and the robot's own voice files. It is not a recording. The live talks ARE recorded (her voice as the page played it).
- **No camera (finger kid):** the robot cannot know what a finger "did", so truth and detection are not judged there (only: nothing praised in Up Groove's dance-along).
- A robot cannot judge: does she feel alive, is it fun, is the voice nice, a real child's voice, a real phone's speed, heat, echo of her own voice.

## The checklist (`judge.cjs`; one evidence line per check)
1. answer: she answered every spoken line within 3 s (the page's own record says what it did with each phrase)
2. mouth: never two lines at once (a line that starts more than .3 s before the one before has ended)
3. truth: no praise line, counted move, level or win after a stretch where the dummy stood still or was gone
4. stuck: never more than 12 s with no new word, sound, big text, count, light or sign
5. detect: per game and part: real moves counted / false misses / false hits; small moves and bad-picture moments apart. Fail = any false hit, or more than a quarter of real moves missed in a clean picture
6. lights: every cue light inside the right half of the split screen; distance light to joint (to the tracker's joint and to the true joint)
7. cover: no words or buttons on her face or on his face (looked at twice a second)
8. end: the game reaches its end
9. speed: see CLOCK above (not judged, reported)
10. clean: no red banner, no console error, no file missing
11. lines: no line over 18 words, none more than 3 times in a game, none twice in a row
12. bye: a goodbye line at the end
The door: spoken name taken · games offered · she never picks in a silence · the right game opens · a question is not taken as a pick.

## Real voice (costs credits; never started by the commands above)
```
node tools/n3d/qa/talk.cjs <good|shy|chatty|messy|finger|adult> [size=390x844] [max=45] [mock=1]
```
The real page address with this checkout's files, the real agent, the robot's voice as the microphone (quiet / far / noisy as the robot is), the dummy as the camera. The robot waits until she has finished, then speaks, or talks over her on purpose.
Writes `talk.json` (every message with its second, what she heard, her words, tools, answer times), `talk.m4a` (her voice as the page played it + the robot's lines), stills, `talk.mp4`. Prints the conversation id; read it back with the ElevenLabs tools.
About 7.5 credits a second. `mock=1` = the same tool against the free stand-in (to test the tool).
Mid-game live talk is not in here: on `main` the games have no live voice yet (lane n7).

## Files
`robots.cjs` runner · `personas.cjs` the children · `body.js` dummy + real tracker + truth + speech + lights + faces (page side) · `doll.js` the drawing · `judge.cjs` checklist · `report.cjs` tables · `talk.cjs` live talk · `voices.py`, `lines.json` free voices (Kokoro) · `REPORT-2026-12-28.md` the first run · `proof/` its stills.

# The test link: his log and his film come by themselves (n26-qa, 30 Dec 2026)

The owner opens his private link once. From then on, on that phone, every Nova page films itself and sends the film and the log while he plays. He presses nothing.
Everybody else: nothing of this is loaded, nothing is asked, nothing leaves the device.

## On and off
- `?qa=CODE` in the address = on. The phone remembers the code and it leaves the address bar at once. `?qa=off` = off.
- A small red dot with "Test: film and log go to Refael.ai" is always there. A tap stops film and log for this visit; another tap starts them again.
- **Never write a code into the repo, a commit, a log or a report.** The log is cleaned of it before it is sent.
- A code the box does not know: five tries, then the film stops and the dot says so.

## What arrives
The private box `nova-qa` (insert only: no reading, no list, no writing over). One folder a visit: `CODE/20261230-1204-vXXXX/` (day and time in UTC). The door and the games it opens are one visit.

| File | What |
|---|---|
| `vid-p01xy-RECID-0001.webm` | the film, a piece every 4 s. All pieces of one RECID, in order, are one file. A piece alone does not play (only the first one has the beginning). iPhone: `.mp4`. Cut pieces: `0003a`, `0003b` |
| `log-p01xy-0001.txt` | the new log lines, every 10 s |
| `head-p01xy-0001.txt` | the summary of the visit so far. The newest one counts |
| `meta-p01xy-0001.json` | page, device, start in UTC, build, film format, list of pieces. The newest one counts |

`p01` = first page of the visit, `p02` = second; the two letters after it only keep names apart.

## Make one film and one log
```
python3 tools/n3d/qa/join.py FOLDER [OUT]
```
FOLDER = the downloaded pieces of one visit (or a folder with several visits). It writes `film.mp4` (all pages in order), one film a page, `log.txt`, stills every 5 s (`sheet-01-01.jpg`), and `report.txt`, which names every missing piece.
The stamp low left in the film (`REC 00:20 · t-wave · 50 s`) shows the same seconds as the log lines.

## How it behaves
- About 700 kbit/s, 540 wide, 18 pictures a second (15 or 10 when the game itself is slow). One upload at a time, texts first. Film pieces wait up to 10 s when the picture gets slow or his live voice does not get through.
- No internet: the pieces wait on the phone and go later, also on the next visit. At most 400 film pieces wait.
- Page closed in the middle: the last log lines are sent on the way out; of the film the last 4 to 8 s can be missing.
- webm with H.264 pictures first, then webm VP8, then mp4: on a busy processor the sound in mp4 came out up to 7 s shorter than the picture. Test computer without a graphics card, Wave, pictures a second: no film 6.6, webm H.264 5.9, webm VP8 3.0.
- A recorder that fails or gives nothing for 14 s starts again in the next format.
- After the end of a game the film goes on for 60 s (their talk about the next game).
- His own voice is in the film only while the page has the microphone open. This file never opens it.

## Tests
`QA_CODE=... node tools/n3d/qa/box.cjs play|close|cut|visit|fps ...`, without a code `none|wrong|off` (first lines of the file). `SYNC=1` + `sync.py film.mp4` = sound against picture. Never commit what they write.
