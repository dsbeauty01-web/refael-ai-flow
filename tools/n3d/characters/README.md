# Rio and Bobo, two dance friends for Nova
Branch `lane/n24-friends` only: still pictures, turntables and model files. Not live, in no game.

| | Rio (teen popper) | Bobo (furry buddy) |
|---|---|---|
| Base | Snow Rig (CC) Blender Foundation, studio.blender.org (CC-BY, credit must stay on screen) | none, own model |
| Files | `out/rio.glb`, `out/rio.min.glb` (meshopt) | `out/bobo.glb`, `out/bobo.min.glb` (meshopt) |
| Skeleton | Nova look 2 bone names, 54 bones | same names + LeftEar1..3, RightEar1..3, 60 bones |
| Face shapes | the same 30 names as Nova look 2 | same 30 |

The original Snow file is not stored here: https://studio.blender.org/characters/snow/v5/
Parts of the scripts (cloth solver, painter, shoe) come from Nova look 2, `lane/n21-newnova`, `tools/n3d/newnova/look2/`.

## Build (Blender 5.3.1 from pip on Python 3.13, painter with the normal Python + numba; working folder /dev/shm/friends)
Rio: `r1_extract` (reads Snow) > `r2_head` (bends the face) > `r3_forms` > `r4_sim` jacket, tee, joggers, then no word > `r5_parts` > `r6_tex` (normal Python, needs about 4 GB) > `r7_assemble --glb`
Bobo: `WHO=bobo`: `b1_model` > `b2_tex` (normal Python) > `r7_assemble --glb`
Pictures: `shot.py`, `sheet.py`, `turn.py`, `compare.py`.

## In three.js
- Rio's hair and Bobo's fur are cut-out cards (alpha test). Turn `castShadow` off for `Fur` and `FaceFur`. Bobo's browser look (soft edges, fur light, wet eyes, room) is `duo/look.js`: `dress(root, renderer)`.
- `Face` and `FaceFur` carry the same shape names: set both. 
- `.min.glb` needs the meshopt decoder.

## Live (30 Dec 2026, on Refael's word)
- `live/live_export.py`: model for the live engine (T-pose, eyes by face shapes, smileSoft, mouthOpen) -> `out/rio-live.glb`, `out/bobo-live.glb`.
- `live/rio-wave.json`, `live/rio.js`, `live/make_wave_page.py`: the Wave game with Rio, same game code, nothing edited in public/n3d/live. The script also makes the stand-alone test page.
- `voice/gen.py`: free voices (Kokoro am_puck, Rhubarb mouth shapes), 164 lines for Rio.
- `duo/`: page where Rio and Bobo talk live. `mind.js` = two minds + stage manager, `body.js` = bodies, lips, `main.js` = page. Language model and voice come from the claude.ai page (sample, tts), no ElevenLabs.

## Bobo, sharper look (30 Dec 2026)
- `bash build_bobo.sh`: Bobo from nothing to the browser file in half a minute. `bash shoot.sh name 10,60,430`: browser stills. `lips/film.cjs`: the talking film; `lips/motion0.json` holds the start values, so voice, lips and movement are always the same. `lips/page.cjs`: the two-friends page at phone or laptop size.
- `studio_room.py` renders the dance room (own model) -> `out/room.webp`. Rename it to .wasm on claude.ai pages.
- Traps: soft hair edges (alpha to coverage) need a canvas made with `alpha:false`, or white dots appear. The middle of the eyeball had a hole (wrong face direction). Lid fur needs normals of the closed lid. Skin under the fur must be as bright as the fur, or dark specks show.
- `out/bobo_sheet.jpg`, `bobo_picture_and_3d.jpg` and `bobo_turntable.mp4` still show the first look.
