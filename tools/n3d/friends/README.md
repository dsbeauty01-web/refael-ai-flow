# FRIENDS (lane n61, 1 Jan 2027): Nalu, Klik, Tobi, Dottie

One shared file, `public/n3d/live/mods/friend.js`. The full call list stands at its top. Test page: `play.html?c=friend-lab`.

## The one line each game needs (in the page's json)
| Game | Line |
|---|---|
| Wave (lane n59 TOGETHER) | `"mods+": ["friend"], "friend": {"who": "nalu", "at": [0.5, 0.45]}` |
| Freeze (lane n60) | `"mods+": ["friend"], "friend": {"who": "tobi"}` |
| Energy (lane n60) | `"mods+": ["friend"], "friend": {"who": "dottie"}` |
| Up Groove (lane n60) | `"mods+": ["friend"], "friend": {"who": "klik"}` |

State: **all four are ready** (1 Jan 2027). Places that fit a full phone picture: nalu [0.5, 0.45], klik [0.48, 0.6], tobi [0.5, 0.45], dottie [0.5, 0.1]; on a half screen try "size" smaller and "at" nearer the middle, and look at it.

| Friend | Dance idea | `pass(power, dir)` does | Good for |
|---|---|---|---|
| nalu | the wave | a wave with a light from one hand through her to the other, 1.05 s | the arm wave |
| klik | isolation, the hit | the whole robot hits and lights up, .55 s | robot parts, lifts |
| tobi | slow motion, the glide, the freeze | his long neck carries it slowly, 1.5 s. `calm(0..1)` = his gold spiral | freeze, slow motion |
| dottie | locking, the point | she throws a point to that side, .45 s | "your turn", energy |

With that line alone the friend stands in the room, lives, dances while the game's song plays, lets each counted lift run through its body, cheers at a streak, a step, a win, is a statue between `freeze` and `held`, nods at a miss. Pom and Mog step aside (`"pals": "pom"` keeps one of them): at most two friends on a phone.
"at" = [left/right, back/front] in metres, she stands at [0, 0], the camera is at z 3.95. "atWide" = the same for a wide screen, "size" in metres.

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
Stills and films: `shot.cjs`. The raw Tripo files are never committed; the list of models is `tools/n3d/world/batch/LOG.md`.
