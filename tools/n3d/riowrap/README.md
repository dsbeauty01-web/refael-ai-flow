# RIOWRAP: Rio's head by "generate, then wrap" (page `c=rio-wrap`, lane n52, 1 Jan 2027)

Live: `/n3d/play.html?c=rio-wrap`. Cost 0. `c=rio-star` and `c=rio-head` are not changed. Scores of all rounds: `SCORES.md` (goal 8.5 NOT reached; it does not beat rio-head). Pictures and film: `out/`. The full report: project doc `claude/REPORT-WRAP-2027-01-01.md`.

## What is live (round 5)
- Face, eyes, brows, lashes: rio-head's, built again by its own code from `rio-star.glb` (`wrap.py` runs the steps out of `tools/n3d/riohead/head.py`; nothing copied, nothing of that lane edited). All 57 face shapes, skin weights, body, clothes, bones and moves are main's.
- Hair: 126 coils of tube (rio-head's coil) that stand where the GENERATED head has its curls: place, direction, outline and which curl is teal come from the generated mop (teal read from the target picture through the generated head's own view). The generated mop itself, reduced and calmed, lies inside as the dark core. Three levels, loose hairs.
- Model `public/n3d/puppet/rio-wrap.glb` 3.01 MB; 81,730 triangles in the picture close up (limits 4 MB and 90,000). Speed on a real phone: NOT measured.

## Step 1: the free generated head
| Tried | Licence | Result |
|---|---|---|
| TripoSR on this CPU (30 s) | MIT (code and weights) | a relief of the front, the other sides smeared: not usable (`gen/out/triposr_head_six_sides.png`) |
| TRELLIS.2 and TRELLIS public demos, called without account | MIT | refused: "You have exceeded your ZeroGPU quota (0 s left). Authenticate with a Hugging Face token". Needs an account: not used, not worked around |
| **TripoSG on this CPU** (50 steps in 10 min, mesh in 5 min) | **MIT** (code and weights `VAST-AI/TripoSG`, not gated) | **a whole head with coiled curls, ears, fade, smile: used** (`gen/out/`, licence note there) |
| InstantMesh | Apache 2.0, but it needs Zero123++ weights (CC BY-NC) | not used: licence |
| Stable Fast 3D | gated, needs an account | not used |
| Hunyuan3D | licence excludes EU, UK, South Korea | not used |

TripoSG gives form only, no colours. Two things to know about its head: (1) it reads the 3/4 target picture as a nearly FRONTAL face (its picture axis is 3 degrees from Rio's front), so its face is wide and soft and is not a true 3D of the boy; (2) its eyes are closed lumps. Its curls and skull are the useful parts.

## Build
`python3 build.py public/n3d/puppet/rio-star.glb public/n3d/puppet/rio-wrap.glb GENDIR public/n3d/live/rio-wrap.json` (25 s). GENDIR = `gen/out/head50` after `gunzip -k gen/out/head50/*.gz`. Work folder `$W` (default `/dev/shm/wrap/`) with `npm/node_modules` (three 0.188, @gltf-transform, meshoptimizer). Python: numpy, scipy, Pillow, fast-simplification.
Pictures: `ROOT=<repo> node ../riohead/srv.cjs 8979 &`, then `python3 judge.py N`.

| File | What |
|---|---|
| `gen/prep.py`, `gen/sg_run.py`, `gen/tsr_run.py`, `gen/trellis*.py` | step 1: clean the picture, TripoSG and TripoSR on a CPU, the two public demo calls |
| `prepmesh.py`, `smooth.py`, `reg2d.py`, `pickview.py`, `align.py`, `lib.py`, `view.cjs` | the generated mesh: clean, calm, where it lies in the picture, gridded flat views to read marks by eye, placing into Rio's metres (marks, then nearest places on the face) |
| `wrap.py` | `WRAP='{"face":"wrap"}'`: the real wrap (round 1): a smooth move of all of space, coarse to fine, takes Rio's skin (posed with a small smile) onto the generated surface; every face shape goes through the same move; eye openings from the target's lid lines; then the target's marks in the picture plane. Default `"face":"riohead"`: rio-head's face steps (judged more "the same boy") |
| `genhair.py` | the hair from the generated mop. Default: coils on the generated layout (rounds 4 to 6). `GENHAIR='{"mode":"mesh"}'`: the generated curls themselves as mesh (rounds 1 to 3; needs the ring paint, kept in git history of `live/riowrap.js`, commit of round 3) |
| `hair/` | run B's second hair builder from the same mesh (`HAIR=runb`), its own scores in `hair/SCORES.md` |
| `tripo/`, `public/n3d/**/rio-wrap-t*` | run B's separate work with another head (see `TWO-RUNS-READ-ME.md`); not part of this page |
| `judge.py` | the four-column sheet old Rio / rio-head / yours / target, close-ups, film, shapes |
| `live/riowrap.js`, `live/mods/riowrap.js`, `live/rio-wrap.json` | the look (rio-head's paint, own copy), the add-on (key `riowrap`), the page |

## Traps
- A reduced, smoothed loose bit of mesh shrinks to a point; the page's lock sorter then stops the whole page ("reading 'add'"). Drop small pieces before smoothing.
- A comment put at the end of a one-line Python statement chain swallows the rest of the line. It cost three builds.
- The generated mesh is hollow with an inner wall: orient it by volume, and cull whole pieces that no side ever sees, not single triangles (holes).
- A fit that takes only a part of the face fine and the rest coarse makes a step in the cheek. Take all or nothing.
- Dark core from his own scalp triangles draws black blocks at the hairline.
- bfloat16 on a CPU is fast only with AMX (this machine: 11 s a step). The decoder's values then come in fine steps (stripes on smooth skin): calm the mesh before use.
