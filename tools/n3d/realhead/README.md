# REALHEAD (lane n63): the generated head itself as New Nova's face
Page `play.html?c=nova-real-head`, model `puppet/nova-real-head-film.glb`, paint `live/mods/realhead.js`. Nothing else in the repo was changed. Scores: SCORES.md. Pictures and films: out/.
The raw generated head and the approved picture are the owner's files and are NOT here; the work folder is /dev/shm/w ($W), paths in build.sh.
| Step | What |
|---|---|
| a_load.py HEAD.glb | the generated head in her metres (placing from ../face3/run1/align.json) |
| b_surface.py | seen from one point inside the head every direction meets the skin once: the skin becomes a map r(direction). Needs rh/m/f3 = `io.mjs dump` of nova-face3.glb |
| c_marks.py VIEW.png TARGET.png | picture laid on the head; eye openings traced on the picture, lip line read from it. VIEW = a plain front view of the raw head |
| d_fill.py | which directions show clean skin; soft filling under lashes and hair |
| e_mesh.py | new net: rings round eyes and lip line, free even triangles between, lips inside, lid rims, sockets, ears |
| f_paint.py TARGET.png | skin picture: the approved picture in front, the generated colours at the sides |
| g_shapes.py | the 44 shapes read from nova-face3's face by place; lids, round mouths and the big smile made new; lashes |
| pack.mjs IN.glb DIR SKIN.png OUT.glb | puts it on the body. IN = nova-star-look.glb of lane n62 (body + clothes stage + hair of n57) |
`bash build.sh d|e|f|g|p` = from that step on. Checks: strip.py (the strip), measure.py, tone.py, speed.cjs, open.cjs, film.py, blind.py.
## Traps paid for
- The old lip shapes carried over as they were give torn triangles for "oo" and "aa": draw those mouths as an oval and let the skin follow over 2 to 3 cm.
- The shade at the corners of the smile is in the skin picture and travels into the cheek in an "oo". It lies apart in a corner of the picture now; realhead.js lays it on and takes it away.
- mods/real.js always asks for a smile; on a face that already smiles that doubles. realhead.js turns it down just for drawing and puts the numbers back.
- Arrays of shape weights are plain lists: no .set().
- One reading of the face marks swings by 5 percent and more: use measure.py (mean of 24).
- A bigger head costs picture time (more pixels): 1.24 was 7 percent slower than c=nova-face3, 1.16 stays in the limit.
Credit that stays on the page: Spring Rig (CC-BY) Blender Foundation | studio.blender.org (changed by us).
