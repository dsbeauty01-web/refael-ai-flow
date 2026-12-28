# Human Nova (test model `nova-h.glb`): what she is made from

Made on 28 Dec 2026 by script (`tools/n3d/human/build.py`), with free tools and free assets only. Nothing was bought.
An original character: a girl of about 11 with pink hair in a high ponytail, a purple hoodie and a yellow scarf. She is not a copy of any known character.

| Part | Source | Author | Licence |
|---|---|---|---|
| Body, face, rig fitting | MPFB 2.0.18 (MakeHuman plugin for Blender), base mesh and shape targets shipped with it | MakeHuman / MPFB team | output and targets CC0 (the plugin's code is GPL-3.0; no plugin code is in this repo) |
| Skin texture `young_caucasian_female`, eyes `low-poly` + `brown`, eyebrows `eyebrow001`, eyelashes `eyelashes01`, teeth `teeth_base`, tongue `tongue01`, hair `ponytail01` (scalp part kept, recoloured pink), shoes `shoes06` (recoloured; a maker's mark on the texture was painted out) | asset pack "MakeHuman system assets" (`makehuman_system_assets_cc0.zip`) | MakeHuman community | CC0 |
| The 15 mouth shapes (visemes, Meta/Oculus names) | asset pack "Visemes 02" (`visemes02.zip`) | Mika Suominen | CC0 (stated in the pack's `packs/visemes02.json`) |
| The 52 face shapes (ARKit names) | asset pack "Faceunits 01" (`faceunits01.zip`) | Mika Suominen | CC0 (stated in the pack's `packs/faceunits01.json`) |
| Skeleton (Mixamo-style bone names) and skin weights | `talkinghead.mpfbskel`, `talkinghead.mhw` from github.com/met4citizen/TalkingHead (blender/MPFB) | Mika Suominen | weights file: CC0 (stated in the file); project: MIT, (c) 2023-2024 Mika Suominen |
| **Hoodie** `elvs_hooded_sweat_jacket1` (recoloured purple, made lighter: fewer triangles) | asset pack "shirts02", makehumancommunity.org/node/1450 | **Elvaerwyn** | **CC-BY** (credit required: it is on the page's credit line) |
| Fringe, ponytail, hair tie, scarf, leggings colour, larger iris, all recolouring | made by the build script | this project | ours |
| Word timings `lines.json` | faster-whisper base.en (MIT) run locally on the repo's own recorded lines + the lines' own mouth cues | this project | ours |

Asset packs: https://static.makehumancommunity.org/assets/assetpacks.html · MPFB: https://static.makehumancommunity.org/mpfb.html
Reference read, not used as a base: TalkingHead's `avatars/mpfb.glb` (CC0) and its guide `blender/MPFB/MPFB.md`.

Credit line on the page (`live/nova-h.json`, key `credit`): "hoodie: Elvaerwyn (CC-BY), recoloured".
If she ever moves to another page, the hoodie credit must move with her, or the hoodie must be swapped for a CC0 one.
