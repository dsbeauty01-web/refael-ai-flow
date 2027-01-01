# NOVA-WRAP body and clothes (lane n56, run B)

Step C of the job: the clothes of the generated whole-body statue on HER own rigged body. One stage of the chain:

    python3 tools/n3d/novawrap/body/apply.py IN.glb OUT.glb        (3 seconds)

It swaps three pictures (A_color2, B_color2, B_normal) for the finished ones in `data/`. No mesh, bone, weight or UV changes, so the dance and the motion clips behave exactly as before. It checks that IN still has the UVs the pictures were baked for.
The raw statue is the owner's paid file and is not in the repo. `bash make.sh RAW_BODY.glb BASE.glb` makes `data/` again from it (75 seconds, 2 cores, no graphics card).

## Method (make.sh)
The statue is not un-posed. HER body is posed into the statue's pose (her bones are known, the statue has none), her clothes are laid onto the statue's part by part, and every pixel of her own cloth pictures takes the colour of the nearest statue pixel of the same kind.
| File | What |
|---|---|
| `prep.py`, `lab_t.py`, `lab.py`, `herlab.py` | raw statue to arrays; names for points on both bodies (skin, hair, jacket, top, scarf, trousers, shoes) from colour, height and bones |
| `rig.py`, `fitpose.py` | her skeleton as a function; her pose in the statue, same names pull each other. Middle error 10.5 mm. Picture `out/posefit_her_in_statue.jpg` |
| `fit.py` | her jacket and trousers laid on the statue's (smooth moves, one sparse solve a round). Left over 3 mm |
| `bake.py` | colours onto her pictures by kind (jacket, top, scarf, navy, stripe, shoe white, shoe pink). Amounts per kind were set from colours measured in her target picture |
| `normals.py` | the statue's folds as normal pictures. Tried, looked noisy on her mesh, NOT used |
| `build.mjs`, `uvsum.mjs`, `apply.py`, `towebp.py` | the stage |
| `over.py`, `shots.py` | picture checks |

## Numbers
- Colours, her paint / statue bake / her target picture: trousers hue 232, 251, 251 and colour strength .47, .26, .28; jacket hue 274, 273, 273 and strength .59, .49, .53 (so the jacket takes only 60 % of the statue, levelled).
- Model: +0.04 MB, triangles unchanged, same number and size of pictures: nothing for a phone to pay.
- Outside judge (did not build it, blind letters, clothes only; artist / mother / child of 8, mean):
  - round 1: today 6.2, stage 6.7. Worst: trousers read as shiny nylon, smears, back nearly black.
  - round 2: today 5.8, round 1 build 7.2, round 2 build 7.0. Worst in round 2: the lilac top had dark patches (our slip, fixed).
  - round 3: today 5.9, round 1 build 6.7, round 3 build 6.9. Worst left: trousers read as thin cloth with jeans stitching, not soft fleece.
  - round 4 (her denim-like weave lines mostly out of the trousers, model 0.1 MB smaller): today 6.7, round 3 build 7.8, round 4 build 7.8. The judge cannot tell rounds 3 and 4 apart. Worst left: loud white stitching and shine on the jacket.
  - The stage is about 1.0 above today in every sitting; the last two rounds brought under 0.3. Goal 8.5 NOT reached. Stopped here. data/ holds round 4. Sheet: `out/sheet_body_r4.jpg`.

## What is left, plainly
- No SHAPE was taken from the statue: jacket cut, sleeve length, trouser bunching at the ankle and the high-top shoes stay hers. Fitting shapes through a pose 90 degrees away at the arm was judged too risky for her dance for a small gain.
- Shine on dark cloth, the cloth weave lines and the edge light come from the page paint (live/novastar.js, another lane). A matte fleece needs a change there.
- The star patch with its white rim, the loud pocket stitching and the pink heel of the shoes are her own paint from earlier lanes; the statue's versions were too blurred to take.
- The back of the jacket is dark on the page (light), not in the picture.
