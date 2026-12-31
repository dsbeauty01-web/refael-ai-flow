# riofilm: Rio nearer to the owner's Kling film (n39, 31 Dec 2026)

Page `c=rio-up` (old one: `?look=old`). Scores: SCORES.md.

| What | Where |
|---|---|
| Even beat, 30 pictures a second, tracker 10 a second, "cost" line in the log every 10 s | `live/pace.js` (page key `pace`) |
| Rest and talk from real pieces of the films, no piece twice in 62 s, heel of the free leg, body answers late | `live/riofilm.js`, data `live/rio/rest.*` made by `packrest.py` |
| Light values, room, shadows, jacket spring, smile and brow and talk face, dance faces | `live/mods/riofilm.js` |
| Shader look | `live/riofilmlook.js` |
| His game: step back waits at most 6 s, then close play | `live/rioup.js` (old: `rioup-old.js`) |
| The model `puppet/rio-film.glb` | `make.sh`: unpack, `curls.py` (hair), `bake.py` (dark places, Cycles), `paint.py`, `build.mjs` (trousers, collar, grin, bigger eyes) |

`HAIR=0 AO=0 bash make.sh` skips the slow parts. If you change EYE in build.mjs change EYEBALL.r in riofilmlook.js.
Proof tools: `side.cjs` (film beside Rio, same seconds), `sheet.cjs` (picture for the judge), `measure.py` (same tracker on both), `tapnext.cjs` (how fast Next answers). Films and target pictures are not in this repo.
Look at a still after every shader edit: a program that does not compile makes the hair vanish without a page error.
`window.LIFEST = { still: true }` keeps life.js off the body: its own weight shift on top of the films bent his knees sideways.
Not measured: pictures a second on the real phone. The "cost" line of the next play tells.
