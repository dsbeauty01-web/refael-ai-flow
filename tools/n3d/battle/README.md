# ROBOT BATTLE (lane n81, 2 Jan 2027), page c=battle
Klik the robot shows a row of moves on the beat, the child does the row back, Nova coaches. Test page; real pages, app, door and games.json are not changed. One word was added in play.html (first picture).

| File (public/n3d/live) | What |
|---|---|
| `battle.json` | the page |
| `mods/battle.js` | the flow, the talk, the truth rules |
| `battle/moves.js` | the moves, the judge, the small pictures |
| `battle/klik.js` | Klik as a robot dancer (his own files are not changed) |
| `battle/stage.js` | his picture, the row, the sign, buttons, badge |
| `battle/band.js` | music (the Jam's groove), one clock, Klik's sounds |
| `battle/voice`, `battle/chat` | her lines: new ones in the free voice (`voice.py`, `lines.json`), old ones copied (`pack.py`) |

## Tools
| | |
|---|---|
| `table.mjs [tries]` | every move against the 7 others, drawn points; writes table.json |
| `tracked.cjs [tries]` | the same with the real tracker looking at a drawn child; writes tracked.json |
| `kids.cjs [WxH] [names] [seeds]` | whole games of 16 pretend children, the laws are checks. `MEM='{"n":1,"prom":"secret"}'` = second visit |
| `talk.cjs [cases]` | 25 talk cases, recorded voice and a pretend recognizer. `PLAY=1` prints the talk |
| `live.cjs OUT` | live voice against the free stand-in (eot=2600), real clock. `real=1` = published page and real agent: costs credits |
| `film.cjs`, `mix.py`, `say.py`, `sfxwav.mjs` | the film with sound, the pretend player's voice |
| `stills.cjs`, `ev.cjs` | pictures, one question to the page |
Needs three.js 0.188 unpacked in THREE_DIR, tasks-vision 0.10.14 in MP.

## Rules of the judge
Sides are sides of the screen (mirror). Sizes are his own shoulder width. A pose counts when it is clear, in the picture and held about a quarter of a second with quiet hands. The other side twice = he sees it the other way round, then his side counts. Too close for wide arms = only arm up, both up and leans are asked.

## Traps
- `friends/klik.js` must be fetched by a worked-out name, as mods/friend.js does, or the published pack holds two copies of him and his new dance goes to the wrong one.
- The echo filter of listen.js took "yes, go on" for her own "go on, or finish?": `LIVE.expects` is widened while she waits for that answer.
- "who are you" at the name question became the name "Are".
- mods/move.js moves her hands while she talks, also in the middle of a move she shows: `ownT` in mods/battle.js keeps her arms.
- A still that draws only once has a dark band at the bottom: draw twice.
