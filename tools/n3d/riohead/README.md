# RIO-HEAD: a new head for Rio (page `c=rio-head`, lane n45, 31 Dec 2026)

**For the other jobs, to take this head: in the page json write `"model": "rio-head.glb"` and put `"riohead"` into `"mods"` in the place of `"riostar"` (right after `"rio"`); copy the key `"riohead"` (it holds where the eyeballs sit) from `live/rio-head.json`.** Body, clothes, bones, moves and all 57 face shape names are those of main. `c=rio-star` is not changed.
Live: `/n3d/play.html?c=rio-head`. Credit that must stay on screen: **Snow Rig (CC) Blender Foundation | studio.blender.org**. Scores: `SCORES.md` (goal 8.5 NOT reached; last 6.5 / 6.7 / 5.8). Pictures and the film: `out/`.

## Build
`W=/dev/shm/rh/ python3 build.py public/n3d/puppet/rio-star.glb public/n3d/puppet/rio-head.glb` (4 s; needs node with @gltf-transform and meshoptimizer beside the tools, numpy, scipy, Pillow). It also writes the eyeball places into `live/rio-head.json`.
Pictures: `node srv.cjs 8979 &`, then `python3 judge.py N` (sheet, close-ups, film, strips), `python3 measure.py` (ratio table, hair overlap), `node phone.cjs URL OUT.png` (the page at 384x693 x 2.81).
The model on main is the one of judge round 6. Its hair body was fitted on an earlier face; a fresh build fits it again and places a few teal curls differently (same numbers otherwise).

| File | What |
|---|---|
| `io.mjs` | packed model to raw arrays and back; can also put in a whole new mesh |
| `head.py` | the head: narrower by a factor, the target's camera (head turn chosen: 24 degrees), then 6 rounds of a smooth warp of all of space, the same on both halves, that moves jaw and cheek outline, ear, nose marks, chin and eye corners onto the target's marks in the picture plane. Every face shape goes through the same warp (shape = warp(base + shape) - warp(base)), so blink, smile and speech are carried over. Smile shapes: cheek moves smoothed (no deep fold). Chin set back. The neck under the jaw keeps its place |
| `eyes.py` | eye opening laid on the target's lid lines (0.7 mm mean), eyeballs seated behind it, lash line as a second skin of the lid, brows as bands on the skin from the target's near brow (left one mirrored and raised) |
| `hair.py` | hair body (two egg shapes, cut below) fitted to `target_hair_mask.png` through the target's camera, spiral curls of tube on it, dark core, loose hairs, three levels |
| `marks.py`, `target_closeup.png`, `target_hair_mask.png` | the target: marks read by eye (lane n35 read them), the close-up, its hair cut out |
| `live/riohead.js`, `live/mods/riohead.js`, `live/rio-head.json` | the look (copy of riostar.js with new eye, lash, brow, hair and skin paint), the key, the page |

## Measured (measure.py; target's look posed; each head seen by the camera that fits it)
| Ratio | Target | Main | off | New | off |
|---|---|---|---|---|---|
| near eye width / face width | 0.295 | 0.276 | -6 % | 0.275 | -7 % |
| far eye width / face width | 0.220 | 0.235 | +7 % | 0.243 | +10 % |
| eye height / eye width | 0.519 | 0.534 | +3 % | 0.569 | +10 % |
| iris / eye width | 0.512 | 0.526 | +3 % | 0.606 | +18 % |
| gap between the eyes / eye width | 0.802 | 0.724 | -10 % | 0.708 | -12 % |
| nose width / face width | 0.266 | 0.300 | +13 % | 0.327 | +23 % |
| mouth width / face width | 0.522 | 0.454 | -13 % | 0.449 | -14 % |
| eye line to chin / face width | 0.657 | 0.614 | -7 % | 0.626 | -5 % |
| forehead share | 0.438 | 0.411 | -6 % | 0.408 | -7 % |
| ear length / face width | 0.430 | 0.279 | -35 % | 0.328 | -24 % |

**The 5 percent goal is NOT met: one ratio of ten is inside 5 percent.** Two reasons, plainly: (1) one picture at one angle does not say how wide and how deep the head is; I chose a head turn, and with another turn the same marks give other ratios. (2) A pass that pushed the numbers (both eyes fitted, nose narrower, forehead up, ears longer) made the eyes smaller and other ratios worse, and it was not judged, so it was taken back. The larger iris and the taller eye are by choice: two helpers asked for bigger eyes.
Hair outline against the target (shared area / joined area, the real page paint): **0.63** (the smooth hair body alone: 0.85; the curls stand in from it and leave gaps).

## Phone
Model 3.11 MB (limit 4). Triangles in the picture: about 81,000 close up (half the near curls are drawn), about 71,000 whole body (limit 90,000). No errors at 384x693 x 2.81. **Not measured: speed and hair flicker on a real phone** (no graphics card here; the curls are tubes 9 to 13 mm thick, the loose hairs never thinner than a dot).

## Traps
- A weighted-mean warp with a low floor moves far points too (the neck came out of the collar): fade every warp out under the jaw.
- A single chin mark pulls the chin forward (on the middle line a move sideways in the picture can only become a move forward). Set it back or fit the chin as outline.
- The engine sorts hair into locks at load: a point that no triangle uses breaks the page.
- The lash band is lid skin copied and lifted; measure its width on the closed and the happy lid too, or it grows to a black patch.
- Solving the camera again without the chin mark lets it drift (the face went square).
- Hexagon rings: under 12 pieces a turn a curl reads as a nut.
