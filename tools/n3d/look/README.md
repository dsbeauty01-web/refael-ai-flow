# LOOK (lane n62, 1 Jan 2027): New Nova's newest look inside the games
One word switches it for all games: `live/nn-look.json` "on": true / false. Every game page has the key `"look": "nn-look"`. `?look=today` = the look before, always. `?look=new` = the new one, always. Test page `c=nn-look-test` (Freeze) always shows the new one.

- `build.sh [ref]` makes the games' own copies: `puppet/nova-star-look.glb` (face3 model of lane n57 + clothes stage of lane n56 + `cloth.py`: dark blue charcoal trousers, one clear lilac stripe) and `live/mods/look3.js` (the paint of `mods/face3.js`). Work at c=nova-face3 never changes a game by accident; run build.sh again to take it over.
- `live/mods/nnlook.js` = what she needs inside a game: tail out to the side, hair and skin light, cold edge when frozen, smile size, friendly rest mouth, iris, body talk.
- Tools: `shots.cjs` stills, `film.cjs` film and how much she moves, `open.cjs` pages at three sizes with every error (HOME must be the real home for the tracker file), `as-look.py` + `tests.sh DIR today|new` every New Nova game test.
- Found: the rod at Freeze. `live/novafilmlook.js` makes the swing of the tail 1.3 times longer in every picture and `mods/star.js` did not write it again while she was frozen, so it grew without end. Mended in star.js.
Credit: Spring Rig (CC-BY) Blender Foundation | studio.blender.org (changed by us).
