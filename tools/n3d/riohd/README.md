# RIO, and his own Up Groove (page `c=rio-up`, lane n33, 31 Dec 2026)

Live: `/n3d/play.html?c=rio-up` (linked nowhere). `?qa=NAME` = the usual recorder. Credit that must stay on screen: **Snow Rig (CC) Blender Foundation | studio.blender.org**.

## What is what
| Part | File |
|---|---|
| Model (79k triangles, 1.8 MB) | `rio.glb` (Snow rig, `../characters`) -> `face.py` + `curls.py` -> `build.mjs` -> `public/n3d/puppet/rio-hd.glb` |
| How he is painted (skin, eyes, hair, cloth) | `public/n3d/live/riolook.js` |
| His life: looks, blinks, brows, smirk, breath, nod, talking; at least 2 dots a screen point | `public/n3d/live/mods/rio.js` (`window.RIO`) |
| His moves | the owner's films -> tracking (`../realbody/cap3.py`) -> `fit.py` -> `retarget.py` -> `moves.py` + `pack.py` -> `live/rio/moves.bin/.json` |
| Voice (free, Kokoro am_puck, mouth from Rhubarb) | `lines.json` -> `voice.py` -> `live/rio/voice/` |
| Song and small sounds (made by us, free) | `song.py` -> `live/rio/r-*.mp3`, `k-*.mp3` |
| The game | `public/n3d/live/rioup.js`, page `rio-up.json` (key `rioup`) |

The engine got only a switch for the key `rioup`. No other page uses these files.

## His moves: where each one comes from
All are the owner's own dance (his avatar made with Kling). None is made by hand, none is a mirror copy.
Lesson: knees = pre-upgroove film; hips, chest = old Up Groove film from 0:44; shoulders, head = the same film from 1:00.
Dance, 8 counts each: up, big = pre-upgroove; side, fast = old film from 1:12; hypeA, hypeB = dance-hype; arms = take E1; step = take D1.
Only the time between two of his pulses is stretched or pressed so that UP lies on the beat (`pack.py` prints how much: .80 to 1.20 of the film). A wrist that the tracker flipped while the arm stood still is carried over; nothing else is smoothed.
`drift.py` prints foot slip and the fastest joint against the film. The films are not in this repo.

## Tests
`kid.js` pretend children · `play.cjs KID out` a whole game with transcript, stills, film with sound · `drift.py` · `speed.cjs` · `proof.cjs` film, today's Nova, Rio side by side · scores: `SCORES.md`.
They need a small web server for `public/n3d` (`BASE=`) and three@0.188 in `NPM=`.

## Traps
- gltf `dedup()` joined two equal materials: the eyes were painted on the curls. Only join accessors, textures, meshes.
- The trousers' front stood in front of the shirt: it now lies 4.5 cm deeper under it (`face.py`).
- `pack.py | head` stops before it saves.
- Film mode with `px=1` looks like blocks; look at stills with `px=2.81`.
