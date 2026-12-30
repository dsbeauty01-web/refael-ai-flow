# Nova look 2 (pictures for approval, not live)
A 3D Nova built to match the approved concept picture "look 2". Nothing here is used by the site.

**Credit that must be shown wherever she is used:** Spring Rig (CC-BY) Blender Foundation | studio.blender.org (face, hands, scarf and scalp shapes come from Spring, changed by us). Hair, clothes, shoes, skeleton and paint are our own.
Spring's original file is not stored here: https://studio.blender.org/characters/spring/v1/

## Rebuild
Needs python 3.13, `pip install --target bl bpy==5.3.1 scipy pillow scikit-image`, and a normal python with numba, scipy, pillow. Work folder: /dev/shm/newnova (Spring unzipped in src/spring, concept picture in src/concept.png, `env.sh` as in rebuild.sh).
1. `s1_extract.py` face poses, hands, scarf, scalp read from Spring's film rig
2. `rebuild.sh 2` runs the rest: `s2_forms` (uncut clothes) -> `s3_sim` (own cloth solver) -> `s4_parts` (all pieces, `p_*.py`) -> `s5_tex` (painting, `t_*.py`) -> `s6_assemble` (skeleton, light version, GLB)
3. `s7_shot.py` pictures, `s8_turn.py` turntable, `s9_sheet.py` sheets

## Why a clean new skeleton
Spring's film rig has hundreds of helper bones, lattices and drivers that a browser cannot run. So the face poses were baked to 30 face shapes, and a plain skeleton with Mixamo names was built in the new teenage proportions (58 bones: body, fingers, eyes, 4 for the ponytail; at most 4 bones a point).
Face shapes: 14 mouth sounds (viseme_*, without viseme_sil: that is the resting face), jawOpen, smileOpen, mouthSmile L/R, mouthPucker, blink, eyeWide, eyeSquint, browInnerUp, browOuterUp, browDown.
