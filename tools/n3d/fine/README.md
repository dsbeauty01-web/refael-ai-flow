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
