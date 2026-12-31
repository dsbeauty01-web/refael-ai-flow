# NOVA-FILM: New Nova's body, hair, clothes and light like the owner's Kling films (lane n43, 31 Dec 2026)
Page: `play.html?c=nova-star` (the state before this lane: `&v=old`). Key for any page that has her: `"film"` in the list of mods after `"real"` and `"star"`, before `"life"`.
Work in progress: see claude/PLAN-NOVA-FILM.md and claude/REPORT-NOVA-FILM-2026-12-31.md in the project.

| File | What |
|---|---|
| `public/n3d/live/novafilm.js` + `mods/film.js` | rest, wait, listen, talk from real film pieces, and the layers on top |
| `public/n3d/live/nova/rest.bin/json` | the pieces (packrest.py) |
| `measure.py` | the same numbers from a Kling film and from her page (taken from lane n39) |
| `unpack.mjs`, `g.py` | the packed model as plain arrays; a point in the room |

## Film to rest piece (free, no graphics card)
Work folder with `src/NAME.mp4`, `mo/`, `m/rest.json` (her bones at rest), the tracker models. Per film: `../mocap/cap.py`, `../mocap/hands.py`, `../realbody/cap3.py`, `../realbody/face.py`, `../realbody/fit.py NAME`, `HUP=.010 ../realbody/retarget.py NAME`, then `packrest.py` once. 0.27 s a picture for the tracker, 30 s a film for the fit.
Tracker models: MediaPipe pose heavy, hand, face (storage.googleapis.com/mediapipe-models), RTMW3D-x onnx (huggingface.co/Soykaf/RTMW3D-x).

## Traps paid for
- The film encoder refuses odd picture sizes (384x693) and the film tool then waits for ever: use 384x692.
- The packed model keeps each mesh in its own squeezed box and binds it in another pose than the bones rest in: never move points by one matrix, always through the skin (g.py).
- The Kling figure holds its arms wide (thick hoodie). On her thin body that reads as a doll: one fixed turn a film brings them down, the movement stays.
Credit on every page that shows her: Spring Rig (CC-BY) Blender Foundation | studio.blender.org (changed by us).
