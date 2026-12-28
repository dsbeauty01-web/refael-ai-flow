# Human Nova (lane n11, 28 Dec 2026): a free human-like Nova with real viseme lips, as a side page

Page: `play.html?c=nova-h` · model `public/n3d/human/nova-h.glb` · add-on `public/n3d/live/mods/human.js` · credits `public/n3d/human/CREDITS.md`.
Today's Nova is not touched. engine.js, brain.js and the other add-ons are not edited.

## What the engine needs from a model (read from engine.js)
- Bones with Mixamo names without prefix (`Hips, Spine, Spine1, Spine2, Neck, Head, Left/RightShoulder, Arm, ForeArm, Hand, UpLeg, Leg, Foot, ToeBase`, fingers `LeftHandIndex1..3` ...), rest pose = T-pose, character about 1.2 m tall (hips at .66 m).
- Face shapes by name on every mesh that has shapes, in the SAME order (the engine keeps one name table): `viseme_PP, SS, I, E, aa, O, U, FF, nn` + `jawOpen` (its 9 mouth cues A..H), `smileSoft`, `mouthOpen`, `cheekSquintLeft/Right`, `browInnerUp`, `browOuterUpLeft/Right`, `eyeWideLeft/Right`, `eyeBlinkLeft/Right`, `eyeLookIn/Out/Up/Down Left/Right`.
- Material names matter: `cloth|hair|mouth` = two-sided, `hair$` = strand shader, `skin|head` = Ellie's skin tint, `eyes` = glossy. This model uses `hn_body`, `hn_cloth`, `hn_hairs` to stay out of the tints.
- human.js adds: all 15 visemes driven from word timings, a brow lift on stressed words, a swinging ponytail (bones `Tail1..3`).

## Build (headless, no GPU, about 1 minute)
```
pip install --target /dev/shm/bl bpy==5.3.1                      # Python 3.13
# MPFB 2.0.18 from extensions.blender.org unzipped to $BU/extensions/user_default/mpfb
# asset packs unzipped into $BU/extensions/.user/user_default/mpfb/data : makehuman_system_assets_cc0, visemes02, faceunits01, and from shirts02_ccby only clothes/elvs_hooded_sweat_jacket1
# talkinghead.mpfbskel -> data/rigs/talkinghead.json (add "identifying_bones": ["LeftToe_End"]), talkinghead.mhw -> data/rigs/weights.talkinghead.json
PYTHONPATH=/dev/shm/bl BLENDER_USER_RESOURCES=$BU python3.13 tools/n3d/human/build.py <out>      # nova_h.blend + nova_h_raw.glb + 3 textures
tools/n3d/human/post.sh <out> public/n3d/human/nova-h.glb                                        # cut-out hair, webp, meshopt
PYTHONPATH=/dev/shm/bl python3.13 tools/n3d/human/look.py <out> body|vis                         # Cycles pictures to LOOK at
```
MPFB runs headless in the pip build of Blender 5.3.1 with no changes (enable `bl_ext.user_default.mpfb`, call its services).

## Lips
`tools/n3d/human/align.py <voice dir> public/n3d/human/lines.json u_hi u_what u_end` = word timings (free local model + the lines' own mouth cues).
The repo stores NO letter timings for recorded lines (only the 9-shape cues), so these are estimates; the live voice sends exact letter timings.

## Tests
```
NODE_PATH=/opt/npm-tools/node_modules node tools/n3d/human/film.cjs <out> 390x844 still|faces|clip [nova-h] [20]
NODE_PATH=/opt/npm-tools/node_modules node tools/n3d/human/perf.cjs <out> 390x844
```
