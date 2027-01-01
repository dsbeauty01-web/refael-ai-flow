# FACE3, run A: New Nova's approved face as a working head (lane n57, 1 Jan 2027)

Page `play.html?c=nova-face3`, model `puppet/nova-face3.glb` (3.62 MB, 86,988 triangles at the finest hair level), paint `live/mods/face3.js`. Scores: `SCORES.md`. Pictures and films: `out/`.
Her own Face mesh (same points, order, UVs, 44 shapes) lies on the approved head. Teeth, tongue, mouth cave and lashes are new. All hair comes from the approved head.

## Build again
`. env.sh` then `bash mk.sh` (10 seconds, from the finished data here: head/wrap.npz, head/skin.webp, hair/data). `bash all.sh` = everything from the raw head (about 8 minutes; the raw head is the owner's paid file and is NOT in the repo).
Paths are fixed to /dev/shm/wt (this repo) and /dev/shm/nw (work). In the page json: `"mods": ["real","star","film","face3","life"]`.

## Steps
| Step | What |
|---|---|
| head/align3.py, prep.py | place the head; read the eye openings from the PICTURE |
| head/fit.py | her face onto it (face marks, lid edges, then closest points): mean error 0.22 mm |
| head/rest.py | the rest face (closed mouth = fitted directly), relaxed lids, last millimetre from 468 face marks of page against picture (marks.npz), nose and chin |
| head/bake.py | colours: the picture itself in front, the generated paint at the sides, calm lids, shade under the hair |
| head/build.py | every shape carried; blink built new as a smooth sheet over the eyeball; new lashes, teeth, tongue, mouth |
| hair/make/* | cut, reduce, three levels on one set of points, flying hairs, colours (front = the picture laid on by optical flow) |
| hair/apply.py, build.mjs | put on her head bone and tail bones, pack |

## Traps paid for
- Carrying mouth shapes with a point by point turn throws the lip corners forward. Use ONE turn for the whole mouth region.
- A new rest face that already smiles: take part of the smile out of every open mouth shape, or the O stays a grin.
- A loose mesh named "hair" or "cloth" is caught by engine.js (strands()); the material is called nova_face3mane.
- The old scrunchie is part of the Trousers mesh. The old baked dark colours sit in the points of Face and Neck.
- Three hair levels with one shared set of points save 0.4 MB.
- Python: remove old __pycache__ after moving a folder in /dev/shm ("bad marshal data").
- A film frame must have even width and height, or ffmpeg stops and the script waits for ever.
Credit that stays on the page: Spring Rig (CC-BY) Blender Foundation | studio.blender.org (changed by us).
