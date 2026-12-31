# New Nova's face, hair and paint (31 Dec 2026, lane n32)
Only the test page `play.html?c=nova-real` uses this. She is in no game.

| Live file | What |
|---|---|
| `live/realface.js` | her own light and paint, one small program per material: skin, eyes (iris worked out per pixel), mouth, hair (shine along the strand), cloth (weave). No scene lamps, no reflections, no shadow map |
| `live/engine.js`, page key `"sharp"` | `{max, min, room, rec}`: never under `min` = 2 pixels a point on a device with a graphics card. The room is drawn at half size every 3rd picture. No body tracker, no shadow picture, recorder at 10 pictures a second. A page without the key is as before |
| `live/mods/real.js` | rest smile, big smile when she greets, living brows (only with `"real": {"face": 1}`); `"head": 1.07` = head size |
| `puppet/nova-real.glb` | 2.1 MB |

## Build (free, no graphics card, about 20 seconds)
Work folder /home/claude/w: `r` = this repo, `npm` = three@0.188 + @gltf-transform + meshoptimizer + sharp, `m`, `out`.
1. `npm/base.mjs` : ../newnova/look2b/model/nova-look2b.glb (branch lane/n21-newnova) to m/base.glb and m/pose.json (`DUMP=`).
2. `go.sh` = `face.py` (forms, eyes, lashes, mouth, skin; calls `hair2.py` and `cloth.py`) then `npm/pack.mjs`.
3. Look: `srv.cjs`, `sh.cjs` (close-ups with any face shape), `ph.sh` (his phone, `&px=2.81`), `film.cjs`, `speed.cjs`.

## Traps paid for
- Measure the face in distances between the visible eyes, not between the middles of the eyeballs: those are 17 % closer together.
- The old skin picture gave the front of the face a quarter of its width. `newuv` in face.py blows the middle up: three times more detail, same file size.
- Both eyeballs overlap in x: take the bone from the outermost point.
- Hair ribbons thinner than a pixel turn into dots on a phone.
- `sessionStorage nova.lvl`: a slow game before it made this page start at half a pixel a point. "sharp" pages do not read it.
Credit on every page that shows her: Spring Rig (CC-BY) Blender Foundation | studio.blender.org (changed by us).
