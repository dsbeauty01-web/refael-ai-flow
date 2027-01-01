# WORLD (lane n55, 1 Jan 2027)

Nova's whole world, ready to generate and build. Cost of this lane: 0. Nothing here was generated.

| File | What |
|---|---|
| `PLAN-WORLD.md` | the plan: cast, generation sheets, rooms, batch list, build order, laws |
| `reduce.sh` (+ `reduce.mjs`) | one command: a generated GLB in, the phone version out (weld, fewer triangles, pictures to 1024 or 2048 JPEG, packed, three levels, FITS or TOO HEAVY). `reduce.sh model.glb prop|friend|hair|head|main [out folder] [triangles] [picture side]` |
| `boombox.report.json` | the report of the test run on the CC0 "BoomBox" of the Khronos glTF sample assets (10.1 MB to 0.25 MB). Also tried on the CC0 "Corset" (12.9 MB, 18,324 triangles to 0.58 MB, 14,999). Not yet tried on a half-million-triangle file of a generator |
| `shot.cjs` | one still of any page: `node shot.cjs "local:play.html?c=room-lab&film=1&px=2" 384x693 out.jpg 300 "for(let i=0;i<36;i++)step(1/24)"`. `local:` serves this checkout. With `film=1` the page only draws when `step()` is called |
| `sheet.py` | builds the before / after sheets from six stills (B, A, D at 384 and 1536) |
| `pics/sketch.html` | my own drawings in code: five new friends (`?v=black`, `?v=scale`), six spaces (`?v=rooms`) |
| `pics/*.jpg` | the pictures the plan shows |

Pages (new files only): `public/n3d/live/room-lab.json`, `world-lab.json`, `mods/world.js` (the room, the prop loader), `world/lab.js` (the bar of the two pages), `world/boombox*.glb` (CC0, Microsoft, via Khronos glTF-Sample-Assets).
- `play.html?c=room-lab`: Nova's dance room built in 3D by hand. Buttons: Old room, New room, Dance, Freeze, Gold, Party, Stop.
- `play.html?c=world-lab`: the same room with a model panel. Drop a reduced `.glb` on the page, or `&glb=NAME` for `live/world/NAME.glb` (`&h=` height in metres, `&at=x,z`, `&ry=` turn, `&kind=prop|friend|main`).

Traps found: in `film=1` nothing is redrawn until `step()` runs; several software-drawn pages at once time out, take stills one after another; nothing above 2.1 m is ever in the picture; a shell loop that splits a script on spaces silently drops the script.
