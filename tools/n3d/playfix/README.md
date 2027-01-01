# PLAYFIX (lane n67, 1 Jan 2027)

Original Nova's Freeze, Energy and Up Groove play better. Test copies only: `c=o-freeze`, `c=o-energy`, `c=o-up`. The t- pages, home, app and door do not load it.

- `public/n3d/live/mods/playfix.js`: his place sign (STEP BACK, MOVE OVER), no line twice, touch. Page key `"pf": {...}`. `&pf=off` = the copy without this file.
- Switches that only act when the page has the key `pf`: `mods/energy.js`, `mods/freeze3.js`, `mods/cues.js`, `cuekit.js`, `isokit.js`, `isoup.js`. One neutral change in `uppulse.js` (it asks for the speaking function at the moment she speaks).

Tests (no internet, no cost):
```
node tools/n3d/playfix/probe.cjs o-energy good,shy,wild,still,nobody,finger,half,close,phone,small 384x693 5,10,15 [--v]
AT=10:60:1 OUT=/dev/shm/out/x node tools/n3d/playfix/probe.cjs o-up good          stills at those seconds
node tools/n3d/playfix/freezesame.cjs                                             Freeze: song, rules and timing against t-freeze
bash tools/n3d/playfix/swap.sh /dev/shm/swap; SITE_DIR=/dev/shm/swap node tools/n3d/test/all.cjs --quick "play t-" 390      every older test on the copies
node tools/n3d/playfix/live.cjs                                                   the published site: same files, opens, one tap each
```
Trap: a pretend child that is made smaller or nearer must be scaled round a fixed point of the room, never round his own nose: else his bounce cancels out and the game looks broken.
Trap: a place sign needs a margin and a limit. Without them a child at the edge of the picture was stopped 60 times in one game.
Trap: the older lesson (`&lesson=1`) needs its lines to come again; the "no line twice" rule is off there.
