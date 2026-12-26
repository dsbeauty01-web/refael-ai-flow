# Mocap: a dance video -> 3D Nova (first proof, 2026-12-26)
1. `python3 cap.py clip.mp4 hype.npz` : MediaPipe Pose (heavy model, put at /dev/shm/mc/heavy.task) on every frame.
2. `python3 ret.py hype.npz hype rest` : joint turns in the engine's pose format (65 numbers a frame, x16000, like puppet/moves.bin).
   Screen x,y drive hips, feet and limb directions (so it matches the picture); depth comes from the 3D points, limited by how short the limb looks.
3. `node film.cjs out.mp4 hype.bin 24` : films live.html?c=mocap with the motion (local server on 8978, three in /dev/shm/t).
Source of hype.bin: dance-project freezegame/dance-hype.mp4 (Refael's dance through Kling). Not yet wired into the engine as a move.
Known weak: fingers and wrists, shoulder shrug, chest twist, feet slide a little, her arms are short next to her head.
