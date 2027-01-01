# NOVA-WRAP body and clothes (lane n56, run B)

Work in progress. Step C of the job: colours, folds and shapes of jacket, top, scarf, trousers and shoes from the generated whole-body statue onto HER own rigged body (her bones, her weights, her UVs stay).
The raw statue is the owner's paid file and is never in the repo; the steps read it from the work folder.

Method: the statue is not un-posed. HER body is posed into the statue's pose instead (her bones are known, the statue has none), then her clothes are fitted part by part and the colours are carried onto her own pictures.
- `prep.py` raw statue -> plain arrays (work folder). `lab.py`, `herlab.py` names for points (skin, hair, jacket, top, scarf, trousers, shoes) on both bodies.
- `rig.py` her skeleton as a function. `fitpose.py` her pose in the statue (same names pull each other): middle error 10.5 mm. Picture: `out/posefit_her_in_statue.jpg` (top: her coloured meshes inside the grey statue; bottom: her alone in the found pose).
