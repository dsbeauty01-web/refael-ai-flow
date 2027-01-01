# FRIENDS (lane n61, 1 Jan 2027): Nalu, Klik, Tobi, Dottie

One shared file, `public/n3d/live/mods/friend.js`. The full call list stands at its top. Test page: `play.html?c=friend-lab`.

## The one line each game needs (in the page's json)
Tried on the real pages (New Nova's games, half screen, robot player, 384x693). In a half screen the floor is not in the picture, so "y" lifts them: Nalu flies there, Klik and Tobi get a small round stage.
(These pages already have a `"mods+"` list: put `"friend"` at the end of that list, do not write the key twice.)

| Game | Line |
|---|---|
| Wave (lane n59 TOGETHER) | `"mods+": ["friend"], "friend": {"who": "nalu", "at": [-0.34, 0.1], "y": 0.6, "size": 0.4}` |
| Freeze (lane n60) | `"mods+": ["friend"], "friend": {"who": "tobi", "at": [0.47, -0.2], "y": 0.45, "size": 0.36}` |
| Energy (lane n60) | `"mods+": ["friend"], "friend": {"who": "dottie", "at": [0.5, -0.5], "size": 0.7}` |
| Up Groove (lane n60) | `"mods+": ["friend"], "friend": {"who": "klik", "at": [0.42, -0.1], "y": 0.5, "size": 0.42}` |

State: **all four are ready** (1 Jan 2027). On a page that shows the floor: nalu [0.5, 0.45], klik [0.48, 0.6], tobi [0.5, 0.45], dottie [0.5, 0.1], no "y".

| Friend | Dance idea | `pass(power, dir)` does | Good for |
|---|---|---|---|
| nalu | the wave | a wave with a light from one hand through her to the other, 1.05 s | the arm wave |
| klik | isolation, the hit | the whole robot hits and lights up, .55 s | robot parts, lifts |
| tobi | slow motion, the glide, the freeze | his long neck carries it slowly, 1.5 s. `calm(0..1)` = his gold spiral | freeze, slow motion |
| dottie | locking, the point | she throws a point to that side, .45 s | "your turn", energy |

With that line alone the friend stands in the room, lives, dances while the game's song plays, lets each counted lift run through its body, cheers at a streak, a step, a win, is a statue between `freeze` and `held`, nods at a miss. Pom and Mog step aside (`"pals": "pom"` keeps one of them): at most two friends on a phone.
"at" = [left/right, back/front] in metres, she stands at [0, 0], the camera is at z 3.95. "atWide" = the same for a wide screen, "size" in metres.

**In a freeze** Tobi takes .2 s to land in his own statue (on the ground, one paw up); the others stop in the same picture.
**Two at once:** `"friend": {"who": ["nalu", "dottie"], "nalu": {"at": [-0.46, 0.5]}, "dottie": {"at": [0.46, 0.4], "size": 0.66}}` (two is the most the add-on loads).
**Loud or quiet:** all sounds go through one soft bus, about 7 dB under the song, and lower while Nova talks. `F.D.vol = {}` of a friend changes it. Notes are C D E G A, so they fit our songs (A minor, E minor, C major).

## From a game's own code
```js
const { load } = await import('./mods/friend.js');          // path from live/, '../mods/friend.js' from a sub folder
const nalu = await load(API, 'nalu', { at: [.5, .45] });
const sec = nalu.pass(.9, 1);                                // the wave goes through her, left to right; it comes out after `sec` seconds
API.on('friend', e => { if (e.k === 'out' && e.who === 'nalu') { /* now it is the child's turn */ } });
```
When the page json does not list the add-on `friend`, call `FRIENDS.tick(dt)` once every picture yourself. `window.FRIENDS.list` holds the friends, `.info` the cost.

## How one is made
`build.sh NAME raw.glb`: `red.mjs` (fewer triangles) -> `rig.py` (bones, soft weights, the places of eyes and mouth, the skin colour round each eye) -> `pack.mjs` (three levels: NAME.glb, NAME.mid.glb, NAME.far.glb). How it moves and sounds: `public/n3d/live/friends/NAME.js`.
Stills and films: `shot.cjs` (with `THREE_LOCAL` = a local copy of three 0.188 a still takes 3 seconds). Sounds to a wav and their loudness: `sounds.cjs`. Dottie's filmed steps: `moves.py`.
Traps: a friend that is turned or jumping when `freeze` comes must not fall back to its rest pose for one picture; lids are drawn in the colouring step, so the painted eye must be smooth underneath (`calm` in rig.py); part numbers must not be mixed between points, so the light is worked out per point and then mixed. The raw Tripo files are never committed; the list of models is `tools/n3d/world/batch/LOG.md`.

## Judge (fresh helper every round, pictures of the films at 384x693; child of 6, mother, film animator, street dancer, fits beside Nova)
| Round | Nalu | Klik | Tobi | Dottie |
|---|---|---|---|---|
| 1 | 7.5 8 6.5 7 6 | 7.5 8 6.5 7 7 | 7 8 5.5 5 7.5 | 8 7.5 6 7 7.5 |
| 2 | 7.5 8 6.5 7 6.5 | 8 8 7 7 8 | 7.5 8.5 7 6.5 8 | 8.5 8.5 7 8 8 |
| 3 | 8 8 7 7 7.5 | 8 8.5 7.5 8 8 | 7.5 8.5 7 6 7.5 | 8.5 8.5 7 8 7.5 |
| 4 | 8 8 7 7.5 7.5 | 8 8 6.5 7 8 | 8 8.5 7 6 7.5 | 8 8 7 7.5 7.5 |
| 5 | 8 8 7 8 7 | 8 8.5 7.5 8 7.5 | 8 8.5 6.5 6.5 7.5 | 8.5 8.5 7 7.5 8 |
