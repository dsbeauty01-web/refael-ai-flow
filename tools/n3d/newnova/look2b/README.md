# Nova look 2, version B (pictures for approval, not live)
Same body, clothes and skeleton as `../look2` (state of 2ccb927), with a new head: shorter face and small chin, round cheeks, a real smile with the upper teeth following the lip, long lashes, softer brows, smaller iris and big pupil, hair with painted depth, wider ponytail with free curls, head 5 % smaller and lower.
The brow hairs, layered iris and skin detail come from the second round of `../look2` (094a7ef).
It is a separate folder because two jobs worked on the face at the same time. `../look2` belongs to the other job.

**Credit wherever she is used:** Spring Rig (CC-BY) Blender Foundation | studio.blender.org (face, hands, scarf, scalp shape, changed by us).

64,775 triangles, 8.4 MB, 8 meshes, 6 materials, 58 bones (Mixamo names), 30 face shapes, same names as look2.

Rebuild: copy this folder to /dev/shm/newnova/look2, then as in ../look2/README.md: `s1_extract.py`, `rebuild.sh 2` (everything) or `re.sh` (from the pieces on), `pictures.sh`, `s9_sheet.py`, `s8_turn.py`.
Where to change the face: `face_warp` in layout.py (head form), `s1_extract.py` (smile, brows, lids), `lashset` and the teeth part in p_body.py, `hair_depth` and HK/DH in s4_parts.py.

Browser check: `webtest/` (plain three.js page, not on the live site): `npm i three@0.180`, put the model there as `nova.glb`, run `shot.cjs`.
Trap: Blender gives new face shapes the value 1 and writes it into the GLB; the face then melts in a browser. s6_assemble.py now sets them to 0. `../look2/model/nova-look2.glb` still has this fault.
