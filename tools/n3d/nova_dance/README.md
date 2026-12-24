# Nova dance video (Blender, 2026-12-23): 10 s chicken dance, free, CPU only
Work folder: /dev/shm/dl (the scripts use this path). Needs bpy 5.3.1, opencv, ffmpeg.
1. ellie.blend: https://studio.blender.org/characters/ellie/v1/ (CC-BY, credit "Ellie Rig (CC) Blender Foundation | studio.blender.org")
2. 18_15.bvh: CMU motion capture, github.com/una-dinosauria/cmu-mocap data/018 (free to use)
3. Version 2 (talking): anim.py (smoothed moves, wave, lips from lip.json made by rhubarb-lip-sync 1.14), fin.py 1 (empty room), fin.py 99999 (264 frames, 20-30 s each on 2 cores), mus.py (own beat + her voice), comp.py 1 out.mp4. Close camera on frames 1-47 and 239-264.
Traps: hide the meshes while keying (20x faster); eyes: at most 11 deg toward the camera or they roll white; arms pushed so claps never cross; widen the crop if arms leave it. /dev/shm is wiped between sessions.

## 2026-12-24: real dance moves + bigger room
- Moves: a filmed dancer -> Nova. Model: Wan2.2-Animate-14B (Apache-2.0) + lightx2v 4-step helper on one rented A100, 528x704, 4 steps, about 3.5 minutes per 12.7 s. Files in motion/ (seg = dancer cut out, worker = pose on her body shape + drawing). Whole Energy song (131.75 s) = 11 pieces, $2.77 with setup.
- ref.py draws her reference picture on green; key.py cuts her out and adds the floor shadow; mk.py joins the pieces, evens her colours, writes the clips: energy.mp4 (first picture = second 18.9 of the song), dance3-5.mp4 (Freeze).
- Reference video for the moves: the dance-along video Refael uploaded (same one the old Energy dance was made from). Song and dance belong to others: replace both before selling.
- Room: plate2.py (1707x1500, meta.room.top = 270), rug.py (no footprints), crea_big.py + pack2.py (creatures closer to her), floors.py.
- Free game test without the paid voice: nova-check/e7.cjs (stand-in voice through routeWebSocket).
