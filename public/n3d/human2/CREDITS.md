# Human Nova, second look (test model `nova-h2.glb`): where every part comes from
Made on 28 Dec 2026 by script, in Blender 5.3.1 (headless) with the MPFB 2.0.18 extension. Cost: 0. No paid asset, no paid tool, no rented computer.
Recipe and scripts: `tools/n3d/human2/`.

Everything in the file is **CC0** (public domain dedication: free for commercial use, no credit needed). The credit on the page is a thank-you, not a duty.

| Part | Asset | Source | Author | Licence |
|---|---|---|---|---|
| Body, head, shaping (age, proportions, face) | MakeHuman base mesh and targets, shipped inside MPFB | MPFB extension, extensions.blender.org/add-ons/mpfb | MakeHuman team (Data Collection AB, Joel Palmius, Jonas Hauquier and others) | CC0 |
| Skeleton and skin weights | MPFB built-in rig "mixamo" (bones renamed without the `mixamorig:` prefix) | MPFB extension | MakeHuman team | CC0 |
| 15 mouth shapes (`viseme_*`) | asset pack "Visemes 02" (Meta/Oculus style) | static.makehumancommunity.org/assets/assetpacks/visemes02.html | Mika Suominen | CC0 (stated on the asset pack index and in the pack's own `visemes02.json`) |
| 52 face shapes (ARKit names) | asset pack "Faceunits 01" | static.makehumancommunity.org/assets/assetpacks/faceunits01.html | Mika Suominen | CC0 (same two places) |
| Skin picture | `young_caucasian_female` | pack "MakeHuman system assets" | MakeHuman team | CC0 |
| Eyes, eye picture | `low-poly` eyes, `brownlight` | pack "MakeHuman system assets" | MakeHuman team | CC0 |
| Eyebrows, eyelashes, teeth, tongue | `eyebrow001`, `eyelashes01`, `teeth_base`, `tongue01` | pack "MakeHuman system assets" | MakeHuman team | CC0 |
| Hair (the cap with the fringe) | `culturalibre_hair_06` | pack "Hair 01" (makehumancommunity.org/node/2479) | culturalibre, original by swift502 | CC0 |
| Jacket, shirt, jeans | `male_casualsuit05` | pack "MakeHuman system assets" | MakeHuman team | CC0 |
| Shoes | `shoes05` | pack "MakeHuman system assets" | MakeHuman team | CC0 |
| Ponytail, hair tie, scarf | built by our own script (`tools/n3d/human2/export.py`) | this repo | Refael.ai | CC0 / own work |

Changed by our script: the jacket recoloured to purple, the hair to a lighter pink, the skin warmed and softened, the iris made larger, the head made 18% bigger,
the arms lifted into a T-pose, the lower lash row removed, the tongue made to follow the lower teeth, eye-turn shapes added to the eyeballs.
The skin picture in the file holds only the head, neck and hands; the rest of the original body picture was painted over with one flat colour.

Tools (they made the file, nothing of them is inside it): Blender (GPL), MPFB (GPL code, CC0 data), glTF-Transform (MIT).
Looked at as a reference, not used: TalkingHead's `avatars/mpfb.glb` (CC0) and its guide `blender/MPFB/MPFB.md` (github.com/met4citizen/TalkingHead).
Not in this file: the room picture, the moves (mocap.cs.cmu.edu) and the voice lines belong to the game and are credited there.
