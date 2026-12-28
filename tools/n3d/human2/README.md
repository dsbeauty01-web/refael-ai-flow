# Human Nova, second look (lane n11, 28 Dec 2026): a free human-like character with real mouth shapes
Two runs of the same job made two characters. The first is `c=nova-h` (`public/n3d/human/`, `mods/human.js`, `tools/n3d/human/`: hoodie, one CC-BY part).
This one is `c=nova-h2`: jacket look, every part CC0, its lips timed by the lines' own mouth cues. They share no file.
Test page: `play.html?c=nova-h2` (the same three lines on today's Nova: `play.html?c=nova-h0`). Nothing else in the game uses it.
New files only: `public/n3d/human2/nova-h2.glb` + `CREDITS.md`, `public/n3d/live/nova-h2.json`, `nova-h0.json`, `public/n3d/live/mods/human2.js`, this folder.
`engine.js`, `brain.js` and the other add-ons were not edited.

## What the engine needs from a model (read from engine.js, 28 Dec)
- Bones with Mixamo names without a prefix (`Hips, Spine, Spine1, Spine2, Neck, Head, LeftArm, LeftForeArm, LeftHand, LeftUpLeg, LeftLeg, LeftFoot, LeftToeBase`, fingers `LeftHandIndex1` ...), rest pose = T-pose. Moves are world turns from the T-pose, so bone roll does not matter.
- Face shapes by NAME on the meshes that have shapes. The engine takes the name list of the LAST mesh with shapes for all of them, so all face parts must share one list: here they are one mesh (`HFace`, 6 materials), the rest of the body is a second mesh without shapes (`HBody`).
- Names the engine sets itself: `viseme_PP, SS, I, E, aa, O, U, FF, nn` + `jawOpen` (from the cue letters A..H), `eyeBlinkLeft/Right`, `browInnerUp`, `browOuterUpLeft/Right`, `eyeWideLeft/Right`, `eyeLook{In,Out,Up,Down}{Left,Right}`, `cheekSquintLeft/Right`, and two of its own: `smileSoft`, `mouthOpen` (made here as mixes).
- A page with `"fit"` treats the model as "another girl, same moves" and sways every point that has a `_sway` number (the ponytail).
- Material names: `eyes` = glossy, no shadow; `cloth|hair|mouth` = drawn from both sides; `skin|head` and `hair` at the END of a name switch on looks made for the first Nova, so they are avoided (`h_body`, `h_hairs`).

## How she is made (all by script, no clicks)
1. `pip install --target /dev/shm/bl bpy==5.3.1` (Blender as a Python module, no screen, no graphics card).
2. MPFB 2.0.18 from extensions.blender.org, installed with `bpy.ops.extensions.package_install_files`; enabled with `addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)` (with `default_set=False` it fails: "I don't seem to exist").
3. Asset packs unzipped into MPFB's user data folder (`<BLENDER_USER_RESOURCES>/extensions/.user/user_default/mpfb/data`): system assets, visemes02, faceunits01, hair01. Licences: `public/n3d/human2/CREDITS.md`.
4. `design.py face.json`: a girl (age .21, about 11), face targets from `face.json`, rig `mixamo`, skin, eyes, brows, lashes, teeth, tongue, hair, jacket suit, shoes.
5. `export.py`: MPFB export copy (the 15 Meta visemes + 52 ARKit shapes loaded and carried over to lashes, brows, teeth, tongue), then our own steps:
   weights made whole · head 18% bigger · ponytail, tie and scarf built · arms lifted to a T-pose and baked into every mesh and shape · tongue follows the lower teeth · eyeballs get turn shapes · lower lashes off · `smileSoft`, `mouthOpen` · face part split from the body · pictures recoloured, skin picture cut down to head, neck and hands · two meshes · GLB.
6. `pack.sh raw.glb out.glb`: pictures 1024, WebP, meshopt (the pip Blender has no compression of its own).
Paths inside the scripts point at `/dev/shm/w` (the build machine had no room elsewhere); change `D`, `SRC`, `OUT` to run them somewhere else.

Traps found: eyes, lashes, teeth and tongue arrive with a weight of 0.2 on `Head` only (the mixamo rig has no jaw); normalise before using the weights. The low-poly eye has no see-through shell to remove. The MPFB base stands in an A-pose (arms 40 degrees down): without the T-pose step every arm move is 40 degrees too low.

## The add-on `mods/human2.js`
Page json `"mods": ["human"]`, `"human": { gain, jaw, brow, lead, amp: {PP: 1, ...}, button, again }`.
- Recorded lines: words -> 15 mouth shapes (rule list + word list in the file), times pulled to the line's own measured cue track (`lines.json` `m`). The repo stores no letter times for recorded lines, only those cues.
- Live voice (`brain.js`): untouched. It calls `setMouth` with cue letters and the engine's own nine shapes move this face. An exact 15-shape track from the voice service's letter times would be the next step (the add-on's `track()` can take them).
- A model without the 15 shapes: red banner.
- `window.HUMAN`: `hold = {PP: 1}` or `{eyeBlinkLeft: 1}` holds shapes for stills, `track(text, cues, seconds)`, `word('dance')`, `said`.

## Look at it
```
export NODE_PATH=/opt/npm-tools/node_modules
node tools/n3d/human2/shapes.cjs /dev/shm/out/shapes            # close-ups of every shape, blink, smile, brows, in the game's own picture
python3 tools/n3d/human2/sheet.py /dev/shm/out/shapes sheet.jpg 7 0.22,0.3,0.78,0.86
node tools/n3d/human2/clip.cjs nova-h2 390x844 out.mp4 20 25     # filmed clip with her voice; prints draw time, draw calls, triangles
node tools/n3d/human2/clip.cjs nova-h0 390x844 old.mp4 20 25    # today's Nova, same lines
node tools/n3d/human2/shot.cjs nova-h2 390x844 /dev/shm/out/p 1,2.6,6
python3 tools/n3d/human2/glbinfo.py public/n3d/human2/nova-h2.glb # read the file back: shapes, bones, triangles
```
