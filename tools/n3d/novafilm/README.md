# NOVA-FILM: New Nova's body, hair, clothes and light like the owner's Kling films (lane n43, 31 Dec 2026)
Page: `play.html?c=nova-star` (the state before this lane: `&v=old`). Test buttons: Listen, Wait, Rest, Well done!, Oh!
Report and plan: claude/REPORT-NOVA-FILM-2026-12-31.md and claude/PLAN-NOVA-FILM.md in the project. Scores of the outside judge: SCORES.md. The goal (9 of 10) was not reached: 5.7.

## Switch it on
- A page with her film body (mods/real.js): `"model": "nova-film.glb"` and `"mods": ["real", "star", "film", "life"]`.
- A game (mods/nn.js owns her body): `"model": "nova-film.glb"` and `"mods+": ["nn", "star", "film", "life", "nnfeet"]`: there the key brings the look only (tail and its levels, baked dark places, film light, floor shadow, room grade). Tried: `c=nf-wave`, `c=nf-freeze`.
- Off: `?film0=1`. Parts off: `?look0=1` (light, shadow, grade), `?dark0=1` (baked dark places), `?cloth0=1`, `?hair=0|1|2` (force a hair level).
- Page json, optional: `"film": { "line": 1, "breath": 1, "drag": 1, "tail": 1, "shadow": 1, "grade": 1, "acts": true, "paint": { key, keyC, fill, fillC, sky, ground, rimC } }`.
- Calls: `FILM.state('rest' | 'wait' | 'listen')`, `FILM.react('joy' | 'oh')`, `FILM.act(name)`, `FILM.nod()`; `FILM.log` (pieces played), `FILM.acts`, `FILM.cost` (the last cost line, also in the page log as `perf.cost` every 10 s).

| File | What |
|---|---|
| `public/n3d/live/novafilm.js` | pieces of the films one after the other, and the layers: pose with a line, chain breath, heavy head, small acts, reactions, nods |
| `public/n3d/live/novafilmlook.js` | film light numbers, strands in the hair normals, tail that answers the head, trouser legs, floor shadow, room grade |
| `public/n3d/live/mods/film.js` | the key: wiring, hair levels, cost line, test buttons, look-only mode for games |
| `public/n3d/live/nova/rest.bin/json` | the pieces (packrest.py): 36 pieces, 109 numbers a row like real.bin |
| `public/n3d/puppet/nova-film.glb` | nova-star.glb + new tail + baked dark places + cloth weights (apply.py) |

## Build the model again on a new base (the face lane brings a new nova-star.glb)
`python3 apply.py` (about 1 minute, no graphics card): unpack.mjs -> hair.py -> cloth.py -> bake.py (Blender Cycles through the Python module bpy) -> build.mjs. Work folder W (default /dev/shm/w) with `npm/node_modules` (@gltf-transform/core, extensions, functions, meshoptimizer, sharp, gl-matrix) and `bl/` (pip install --target W/bl bpy).

## Film to rest piece (free, no graphics card)
Work folder with `src/NAME.mp4` (the films stay outside the repo), `mo/`, `m/rest.json` (her bones at rest), the tracker models. Per film: `../mocap/cap.py`, `../mocap/hands.py`, `../realbody/cap3.py`, `../realbody/face.py`, `../realbody/fit.py NAME`, `HUP=.010 ../realbody/retarget.py NAME`, then `packrest.py` once. 0.27 s a picture for the tracker, 30 s a film for the fit.
Tracker models: MediaPipe pose heavy, hand, face (storage.googleapis.com/mediapipe-models), RTMW3D-x onnx (huggingface.co/Soykaf/RTMW3D-x).

## Judge and measure
`round.sh N X|Y` films the page as it is and the state before the lane, beside the Kling films, and makes the sheets for a judge who must not know which letter is new. `measure.py` = the same numbers from film and page (from lane n39). `feet.cjs` = drift of standing feet, repeats, stillness. `rec.cjs` = the real page filmed picture by picture.

## Traps paid for
- The film encoder refuses odd picture sizes (384x693) and the film tool then waits for ever: use 384x692.
- The packed model keeps each mesh in its own squeezed box and binds it in another pose than the bones rest in: never move points by one matrix, always through the skin (g.py).
- The Kling figure holds its arms wide and its hands before the thighs and stands wide. On her thin body that reads as a doll: one fixed turn a film brings arms and hands to her sides, feet 13 % nearer, ankles never under 13.5 cm apart.
- One film ("calm") hardly moves at all: measure before you use.
- A tail of our own design lost twice against the drawn one. Keep the shape, change the build.
- Repainting folds into the cloth pictures and rough baked point values made the jacket look like crumpled foil: fold repaint is off, baked values are smoothed.
- Loose trouser cloth that may travel 4.6 cm tears away from the cuffs in the dance: 2.6 cm at rest, 1.3 cm in the dance.
- A comment at the end of a one-line Python statement swallows the rest of the line (twice here).
- Do not change live files while round.sh films: every film loads the page again.
- Waiting in several shell calls at once did not let the film job run on this machine; wait in one call.
Credit on every page that shows her: Spring Rig (CC-BY) Blender Foundation | studio.blender.org (changed by us).
