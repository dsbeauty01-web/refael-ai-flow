# FINE (lane n65, 1 Jan 2027): a better picture for the four games in a living place
Page part: `live/mods/fine.js` (one add-on, name "fine" at the end of a page's list). Pictures: `live/fine/*.webp`. `?fine=0` = the picture of before, `?fine=night|dusk|hall` = one place on any page, `?fq=0..3` holds one level (tests). Debug: `window.FINE`.

## How a place is made (free, on the processor)
1. `pip install bpy OpenEXR` (Python 3.13). `python3 city.py LOOK LAYER OUT width samples`: LOOK night, dusk, cloud, hall; LAYER far, mid, near. All shapes are made by numbers in the script, nothing is borrowed.
2. `python3 paint.py LOOK IN OUT painted preview.png`: haze by distance, display colours, and the light with its glow as a picture of its own (`-l`), so bloom costs nothing in the game and windows still answer the music. `-b` colour, `-m` R cover, G sign.
3. `python3 tex.py OUT`: the noise tile and the planets.
A new place = one block in city.py, one line in P (paint.py), one line in SETS (fine.js).

## Hooks in older files (two files, a few words each, only active when fine is on)
- `mods/sig-crew.js`: `SIG.fine` draws the sheet of dancers, `SIG.parts` names the meshes.
- `mods/together.js`: `TG.fine` draws star, spark, ring, arm line and lamps, `TG.sky` names the northern light.

## Tools
- `stills.cjs OUT WxH seconds "&fine=0"` (Wave, nicer stand-in child, `DPR=2` for phone sharpness, `FPS=10` and `from-to` for frames), `../signature/film.cjs PAGE good shots=.. dpr=2 kid2=1 "q=&fq=0"` for the other three.
- `kidpaint.js` the stand-in child with soft volume (drawn by code, no person).
- `flash.py FRAMES FPS` whole picture flashes a second. `SCORES.md` every score.

## Traps
- The half size background was drawn with the camera of the picture before: it smeared when the layout changed. It is now taken in `scene.onBeforeRender` (chained, star.js and realhead.js use it too).
- The engine falls to a low level by itself on a computer without a graphics card: judge pictures only with `fq=0`.
- A page with two halves sees almost twice as wide as the Wave page: it keeps 80 percent of each picture, Wave keeps 56.

## PARKED, 1 Jan 2027. What can be reused in her own room
The owner found the neon look "a bit bad and flashy". Do not switch this on. These parts do not depend on the neon style:
1. **Painted rooms from Blender, free.** city.py + paint.py: three rows at different distance, 1 to 2 minutes each at 1280 wide on two processor cores. Same camera as the game. Colour and light are two pictures, so a lamp can breathe calmly without a new draw. All files of one place: about 260 KB.
2. **Soft reflection of people in the floor** without drawing them twice: `mirror()` in fine.js (Nova from her own bones, the child from his own picture, upside down and soft). And a dark contact spot under every shoe.
3. **The child cut out of his picture** (`child()` in fine.js): smoother edge, form light, the place's colour towards the floor, light from the game's lamp. Known fault: thin forearms turn milky. Look at that before using it.
4. **His half of the picture**: the room goes darker behind him, he stays as the camera sees him (`room`, `feet` in the crew part). Known fault: a soft cloud round him.
5. **Two picture faults in place-kit.js, not fixed there**: the half size background uses the camera of the picture before, so it smears when the layout changes (answer: take it in `scene.onBeforeRender`); and that background stands at z -7.5, so anything behind it flickers (answer: put it at -14).
6. **kidpaint.js**: a softer stand-in child for pictures. **flash.py**: counts flashes in a film (written, not used yet).
State of the code: the last round of changes was seen in pictures only. The 13 pretend children of the Wave game passed on the version before it.
