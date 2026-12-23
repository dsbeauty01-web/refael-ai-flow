# Nova dance video (Blender, 2026-12-23): 10 s chicken dance, free, CPU only
Work folder: /dev/shm/dl (the scripts use this path). Needs bpy 5.3.1, opencv, ffmpeg.
1. ellie.blend: https://studio.blender.org/characters/ellie/v1/ (CC-BY, credit "Ellie Rig (CC) Blender Foundation | studio.blender.org")
2. 18_15.bvh: CMU motion capture, github.com/una-dinosauria/cmu-mocap data/018 (free to use)
3. anim.py (moves -> scene.blend), fin.py 1 (empty room), fin.py 99999 (240 frames, ~18 s each on 2 cores), full.py (frames 25-29 without crop), mus.py (own beat), comp.py 1 out.mp4
Traps: hide the meshes while keying (20x faster); eyes: at most 11 deg toward the camera or they roll white; arms pushed so claps never cross; widen the crop if arms leave it. /dev/shm is wiped between sessions.
