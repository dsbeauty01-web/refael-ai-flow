# RIO STAR: his look led to the target picture (page `c=rio-star`, lane n35, 31 Dec 2026)

Live: `/n3d/play.html?c=rio-star` (linked nowhere). Credit that must stay on screen: **Snow Rig (CC) Blender Foundation | studio.blender.org**.
Scores of every round: `SCORES.md` (last 7.2, goal 9 NOT reached). Pictures: `out/`.

## Put him into his game: one key
Page json, list `mods`: write `"riostar"` right after `"rio"`. He keeps his bones, moves and game; the new model is loaded and put on the same bones. `"model": "rio-star.glb"` as well saves the old download. With `life` in the list: after `riostar`.
Tried with rio-up's json (start picture only, not a whole game).

## What is what
| Step | File |
|---|---|
| 1 camera and form from marks read in the picture | `marks.py`, `fit.py` |
| 2 all face shapes, skin picture out of the target (light taken out, both halves joined), shaved sides | `head.py` |
| 3 finer mesh, new mouth and teeth, lashes, brows, eyeballs | `parts.py`, `mouth.py` |
| 4 curls, three levels, loose hairs | `hair.py` |
| 5 shade and soft key shadow by rays (Blender's BVH), smooth normals, one file | `assemble.py` |
| 6 small model for phones | `build.mjs` -> `public/n3d/puppet/rio-star.glb` |
| Light and paint | `public/n3d/live/riostar.js` |
| Add-on, page buttons, rest poses | `live/mods/riostar.js`, `live/riostarpage.js`, `live/rio-star.json` |

Order: fit, head, parts, hair, assemble, build (arguments stand in the first lines of each file). The target close-up T2.png is cut out of `../riohd/out/rio_face_before_now_target.jpg` (box 1401,79,2100,819, doubled). Needs bpy 5.3.1, numba, scipy, three@0.188.
Pictures: `srv.cjs 8990`, `look.cjs`, `page.cjs`, `judge.sh`, `speed.cjs`.

## Numbers
- Face points against the picture, same camera, found by a face finder (MediaPipe, 478 points): 1.8 % of the face height on average, worst point 4 %. Before: 2.9 %, worst 6.6 %.
- Model 3.3 MB. Triangles in the picture: 89k close-up, 88k whole body. Draw calls 11 to 14.
- Page work a picture on a 4 times slowed processor: under 4 ms. The drawing itself is NOT in it: no graphics card here. Speed on a real phone is not measured.

## Face shapes
All of New Nova's names, plus cheekSquint, noseSneer, mouthPress, mouthDimple, mouthFrown (left/right), cheekPuff, mouthRoll, mouthLeft/Right, tongueOut, tongueUp, eyeLowerUp, smile, smirk. `smile`, `smirk` and `smileOpen` are whole mouths: the add-on keeps their sum at one.

## Traps
- Nudging the old mouth never gave the grin: the creases sit in its mesh. New rings from drawn lines did it in one step.
- Zeroed or moved `jawOpen` of the upper teeth: they were then taken for the lower ones. Read upper and lower from the source rig.
- The pictures show a light forehead edge when `COLOR_0.a` is not kept at 0 there: it says where the light edge may lie.
- The hair's triangle list is sorted round the head at load, twice, so only the seen part is drawn.
