# The generated head (source mesh)

`head50/` is the head made from `tools/n3d/riohead/target_closeup.png` (background removed, head only) by **TripoSG** (VAST-AI-Research, https://github.com/VAST-AI-Research/TripoSG), seed 7, 50 steps, 2048 tokens, guidance 7, run on a CPU with `gen/sg_run.py`, cost 0.

**Licence: MIT** for the TripoSG code and for the weights `VAST-AI/TripoSG` on Hugging Face (model card: `license: mit`, not gated). MIT allows commercial use and has no region limits. Credit: "TripoSG (MIT) VAST-AI-Research". The background was removed with rembg (MIT) and its isnet-general-use model (Apache 2.0); TripoSG's own background remover RMBG-1.4 (non-commercial licence) was NOT used.

Files: `fullR.npz` the mesh as generated, cleaned of loose bits and placed in Rio's metres (its own space: g = R.T @ (X - t) / s), `worksR.npz` the same at 150k triangles, calmed, `align.json` the placing (X = s * R @ g + t), `reg2d.json` where the mesh lies in the picture, `picks_*.json` + `pick_*.json` + `pick_*_z.npy.gz` the marks read by eye (gunzip before use).

Good to know: the generated head reads the 3/4 picture as a nearly FRONTAL face (its picture axis is 3 degrees from Rio's front). Its face is soft and has no eye detail. Its curls and its head form are the useful parts.
