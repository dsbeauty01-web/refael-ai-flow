# New Nova, STAR look, and the shared acting file (lane n36, 31 Dec 2026)
Page: `play.html?c=nova-star` (linked nowhere). `&v=a` hand on the hip first, `&v=b` both hands loose first, `&life=0` without the acting.

| Live file | What |
|---|---|
| `live/life.js` + `live/mods/life.js` | the acting for every character: see `LIFE.md` |
| `live/novastar.js` + `live/mods/star.js` | her paint: skin, eyes, hair, cloth. Lids are held outside the eyeball in the picture program itself, so half blinks are clean |
| `puppet/nova-star.glb` | the model, same bones and names as `nova-real.glb`, 8 face shapes more |

## Put it into a game: two keys
`"model": "nova-star.glb"` and `"mods+": ["nn", "star", "life"]` (this order). Only the acting: `"life"`. Rio: `"rio", "life"`.

## Build (free, no graphics card)
Work folder /dev/shm/w (`W=`): `r` = this repo, `npm` = three@0.188 + @gltf-transform + meshoptimizer + sharp, `bl` = bpy 5.3.1, `s` = these files + ../realface (hair2.py from lane n34, base.mjs and pack.mjs also in `npm`), `m`, `out`.
1. `npm/base.mjs` makes m/base.glb (as in ../realface). `s/face.py` once: m/e.glb (the old face, needed for measuring).
2. `fitface.py`: points of her picture against the same points of the face -> head pose + where each point must go (m/fit.npz).
3. `go.sh`: `star.py` (bends the head, eyes, lids, lashes, shapes, finer skin, paint) + `tail.py` (hair drawn after the picture) -> `bake.py` (Blender Cycles: how open every place is) -> `star.py --ao` -> pack. 2.5 minutes. `go2.sh` = without a new bake.
4. Look: `srv.cjs`, `take.cjs JOB.json` (stills and films from any side), `round.py` (the judge's sheet), `film.py` (with voice), `proof.py` (before and now, 4 times slower), `count.cjs` (blinks and causes), `measure.py`, `sp.cjs` (speed).

## Traps paid for
- A lid that is moved in a straight line cuts through the eyeball half way: the pupil shows above the lashes. Fix it in the vertex program, not in the shape.
- Face shapes need their own normals (`TN` in star.py), or lifted cheeks and closed lids keep the light of the open face.
- A hand turned to a world direction must be multiplied with the hand's own rest turn, or it points the wrong way on every rig.
- Loose hairs: a ribbon that is kept at least 1.2 pixels wide and made see-through instead of thinner does not flicker.
- `Object.assign` with a getter copies the value once: the clock stood still.
- Two heavy jobs at once: the machine has 8 GB and kills one.
Credit on every page that shows her: Spring Rig (CC-BY) Blender Foundation | studio.blender.org (changed by us).
