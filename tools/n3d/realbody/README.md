# Real body: the new Nova moves like the avatar films (31 Dec 2026, lane n28)
Test page (not linked anywhere): `play.html?c=nova-real`. She is in no game. No engine file was changed: everything is in new files.

| File | What |
|---|---|
| `public/n3d/puppet/nova-real.glb` | look2b for a phone: 8.4 MB to 1.8 MB, size .80, T-pose bones, `_SEC` = loose cloth (build.mjs) |
| `public/n3d/live/realbody.js` | one pose in, bones out; legs always from hips and ankles, so a standing foot stays |
| `public/n3d/live/mods/real.js` | plays the moves, joins (inertia + two small steps), breath, look, eyes, face, ponytail, scarf, hem, hand guard, arm wave, parts, talking hands, freeze |
| `public/n3d/live/mods/real-ui.js` | the buttons, Old Nova / New Nova |
| `public/n3d/live/mods/real-old.js`, `nova-real-old.json` | today's Nova taking the same orders (loaded only after a tap on Old Nova) |
| `public/n3d/live/real.bin/json` | the moves (pack.py): 109 numbers a row |
| `public/n3d/live/real-song.mp3` | our own Freeze song at 110 beats (song.py, no samples): his dance is 106, so it keeps its own speed |

## Film to move (free, no GPU, about 1 minute a film after tracking)
1. `../mocap/cap.py`, `../mocap/hands.py` (MediaPipe), `cap3.py` (RTMW3D-x, Apache 2.0, from the model hub, 133 points in 3D, .35 s a picture), `face.py` (head turn, face shapes).
2. `fit.py NAME`: fits HER skeleton (own bone lengths) to the film: picture points are the truth, depth is a hint, joint limits, balance over the feet, floor contact. Miss: about 1 cm a joint.
3. `retarget.py NAME`: her sizes; standing feet nailed, travelling feet lifted, hands out of head, jacket, legs; hands that meet, meet; fists beside the face; `AMP` = how much more she drops than the film.
4. `pack.py`: beats, loops, mirror copies, writes real.bin/json.
5. Look: `film.cjs` (film, front, side), `pg.cjs` (stills of the page), `rec.cjs` + `tri.py` (film, today's Nova, New Nova, same beat, sound), `live.cjs` (real taps). Numbers: `metric.cjs`, `cmp.py`.
The scripts expect a work folder /home/claude/w with src/, mo/, out/, m/ and the tracker models. Sources: dance-project (branch beta): freezegame/dance-hype, dance-active; groove-1080 A, B, C, D, E; nova_fullbody_calm.

## Traps paid for
- A film from the front gives no lean: without "balance over the feet" she leans back by 20 degrees. The trackers' own tilt is a free number in the fit.
- Fast arms in a blurred picture flip in depth (160 degrees in one picture). A limit on the turn per picture removes it and leaves real hits alone.
- The engine paints every material whose name has "skin" or "hair". Names here are nova_fc, nova_lk.
- `window.__shot` wants [x, middle, height, least width].
- Custom point values arrive in three.js in small letters (`_sec`).
Use a part in another page: `REAL.api.part(row, 'chest', beats)` writes the isolation into a row; `REAL.api.do('part', 'chest')` plays it.
Credit on every page that shows her: Spring Rig (CC-BY) Blender Foundation | studio.blender.org (changed by us).
Scores of the outside judge: SCORES.md.
