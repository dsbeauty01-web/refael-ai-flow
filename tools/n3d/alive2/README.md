# Alive lane (n10), 28 Dec 2026: "make her look alive"

Tools: `rec.cjs` (films and stills of the real pages, pretend player on camera), `pals.cjs` (every action of the room friends, one sheet), `fps.cjs` (speed, equal conditions),
`keys.py` (this lane's page-json keys, re-runnable after a rebase), `live.sh` (do the live files match a commit).

## What looked dead before (ranked by what a parent sees in the first 10 seconds; films of main 9afce1a, 390x844 and 1280x720, 20 s each)
1. Nobody lives in her room but her. No creature anywhere (the four reward friends only come after a streak, for a few seconds).
2. The room is a still picture: the speaker does not move with the music, the window is frozen, nothing changes between talking and dancing.
3. The door shows her against a plain wall and the ring only. Nothing says "this is her room".
4. Her speaking mouth is small at phone size (her face is about 55 px wide in the half screen): on many film frames of a spoken line the mouth looks closed.
5. Her body: long thin limbs, big boots, a stiff shirt, hard elbows. This is the rig itself (old Nova). Not fixed here (see below).
Already good before (other lanes, kept): blinks, eye jumps, breath, weight shifts, head follows the player, talking hands, nods on a hit, feet that do not slide, key + fill + two back lights, floor shadow, hit and streak lights.

## What changed
- Friends: Pom the rabbit and Mog the green monster (mods/pals.js, built in code). Always in her half at both sizes; behind her in the games, at the bottom corners on the door.
- Room: live picture (mods/room.js + engine room shader): stars twinkle, moon and ring breathe, speaker cones push on the beat, colour lights with music, calm room for talking, party at a win.
- Her: bigger speaking mouth with a real jaw drop (`look.talk` 1.5), a wave when the player comes back (`alive.arrive`).
- `?lite=1` for weak phones.

## Numbers (test computer, software drawing: compare before and after only; a real phone was not measured)
| 390x844, pretend player on camera | before | after | lite |
|---|---|---|---|
| draw calls (door / game) | 17 / 20 | 20 / 23 | 17 / 20 |
| triangles (door / Up Groove) | 222,036 / 225,020 | 229,356 / 232,340 | 137,651 / 140,635 |
| pictures a second, mean of 2 runs (door, Up Groove, Freeze) | 3.40, 3.22, 3.68 | 3.39, 3.10, 3.53 | 4.14, 3.98, - |
After is about 3% slower than before (run-to-run noise on this machine is about 10%); lite is about 18% faster than before. Friends' own code: 0.05 ms a picture.
`tools/n3d/test/all.cjs`: 135 of 135 pass on the finished state (no check had to be changed).

## What still looks weak, said plainly
- Her body is still the old skinny rig: thin arms and legs, heavy boots, stiff shirt. Code cannot fix that well; it needs an artist-made (or re-sculpted) model with the same bone names.
- The friends are simple round shapes (plush-toy level). Good at phone size; close up on the door they look plain next to her. Real fur or a modelled face would need an artist or the heavier fur body of creature.js.
- The room is one rendered picture, so it cannot get wider: on a phone the window, shelves and plant stay outside her half. A wider room needs a new render of the room (Blender), no credits but real work.
- The room's life is subtle on purpose (no extra draw call); in a still picture you mostly see the friends.
- The win moment (older light effects) is bright around the ring; the new party colours were kept low so it does not get worse.
- Speed was measured in a test browser without a graphics card. A real Android phone has to confirm it.
