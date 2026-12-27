# Cues 2 for Freeze and Energy, and the speaking signs (27 Dec 2026, late)
Rules: `../CUES.md`. Code: `public/n3d/live/mods/cues.js` (Freeze, Energy), `live/cuekit.js`, `live/uppulse.js` (sign voice), `mods/energy.js`, `mods/extra.js`.
- `a.cjs stills|signs`: Up Groove. Stills of desk play and a standing player at a laptop (head ring, the friend); every fallback with its sign, its spoken line, and a check that no line starts over another.
- `lab2.cjs shots|timing|fall|perf|clip freeze|energy`: drawn pretend players (`player2.js` on top of `../cues/player.js`) who dance, stop, hold, twitch, move softly.
  The distance of every light from the DRAWN body part goes through the place where the page really put the camera picture. `sheet2.py` makes a sheet from stills.
- `voice/`: the nine sign lines (`lines.py`) and `pack3.py` (adds lines to an existing `lines.json`). Record with `../voice/batch.py` + `tts.py` (free, local), set `TMPDIR` (the mouth-shape tool crashes when `/tmp` is full).

## Before and after (7 pretend players: phone standing 2.5 m, far, child, off-centre; laptop top half 4:3 and 16:9; standing at a laptop)
| What | Before | After |
|---|---|---|
| Player's body height on screen | phone 44-75 px, laptop 222-263 px (a stick figure in a small corner box, cut in the middle of the camera picture) | phone 190-195 px, laptop 329-347 px (the picture follows the player) |
| Light on the player's own body | none. The only cue was the big word, 190-1450% of the body's height away from the player's picture; the Energy meter 190-1430% away | every cue on the body: at most 2.6% of body height from its part (target 6%). Energy meter beside the box (67-80%) |
| Light on Nova | none | the same bands, at most 1.8% from her bones |
| Freeze: when is the freeze | no warning | three dots + a ring that lands on the picture of "Freeze!" (0 pictures off, on the player and on her) |
| Freeze: during the hold | nothing | calm bands; a part that moves is lit .07-.2 s after it passes the judge's bar, calm again .33-.4 s after it stops |
| Freeze: a still player | the fair judge already said "held" | 32 of 32 held holds on the bench: no light at any time the judge was looking |
| Freeze: answer | big word on Nova's side | green burst + tick + YOU HELD IT on the player's body in the judge's own picture (0 pictures later) |
| Energy: whose meter | a bar at the far left | YOUR ENERGY beside the You box, bands that grow .13 s after the player moves, a glow that grows with the meter |
| Energy: level-up | whenever the meter was full | on the beat (0 pictures off, 3 of 3), ring lands 1 picture before, burst in the same picture; waited .03-.47 s for the beat |
| Energy: soft mover | invited after 8 s like a still child | MORE! ripple after 2.5 s of soft movement + one spoken line |
| Signs | Freeze: none. Energy: a text note | no camera, nobody, dark, too close, far, top half: sign in the You box + her spoken line; every case ends by itself (Freeze 94-95 s, Energy 45-65 s) |
| Cost | 18 draw calls, 222,000 triangles | 21 draw calls (+3), 225,900 triangles, about +0.9 ms a picture on the test computer with the box painted every picture |
Benches (`../games/bench.cjs`): Freeze 32 of 32 held, 0 of 28 for movers, nothing praised for nobody (as before). Energy: big dancers 3 levels in 22-30.5 s (5 of 5), late starters 2 of 2,
standing and soft players level 0, "dances then leaves" keeps level 1 (as before). Robots end: t-freeze 94 s, t-energy 44 s (still: 46 s, no win). `extra/x.cjs all` 23 of 23.

## Honest limits
- The pretend player has no tracker error and no camera delay; the bench films have real tracker error but are animated dancers. No child, no real phone yet.
- The hold light shows only what the judge has already seen (truth first), so it is not an early warning: a small move that stays under the bar shows nothing.
  One bench player (one arm waving, laptop, just over the bar) was judged "moved" with no light during the hold; the ripple after the answer still shows the part.
- A sign line can still be cut by a game line in the Energy round's last seconds (1 of 8 cases); in Freeze the lines wait for a quiet stretch and are never cut on the bench.
- The engine still paints its own small You picture under the new one (wasted work, hidden). One guarded engine line would remove it; not done to keep engine.js untouched.
- "MORE!" was not reached by the soft pretend player at a desk (too little of the arms is in the picture); she invites after 8 s there, as before.
