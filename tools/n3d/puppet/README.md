# Nova puppet (live 3D body), test 2026-12-25
Page: public/n3d/puppet.html (?bot=1 robot player, ?voice=off, ?at=1..4 start later, ?film=1 stepped by hand for recording).
Brief: project doc BRIEF-nova-puppet-test-2026-12-25.
- build.py: public/freeze3d/dp/3d/ellie.glb -> film colours, soft shade in the folds (ao.c), shorts that follow the thighs, ponytail with 3 bones, a closed smile shape, 7 drawn pieces. Then `gltf-transform meshopt --level high`.
- mc.py: CMU recordings -> moves.bin (one pose format: 14 joint turns, hips, feet). mocap.cs.cmu.edu, free to use.
- Other moves (idle, wave, jam, low, swing, sky, cheer) are formulas in puppet.js, so "how low" and "how big" are live numbers.
- say.py: her test voice, Kokoro (Apache-2.0) on CPU, lips timed with Rhubarb. Song: tools/band/song.py at 120 bpm.
- Trap: a global named dbg breaks MediaPipe.
Character: Ellie Rig (CC) Blender Foundation | studio.blender.org, CC-BY 4.0, restyled. Credit stays on the page.
