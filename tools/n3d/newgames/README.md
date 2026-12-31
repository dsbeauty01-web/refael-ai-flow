# New Nova as the teacher in the games (lane n34, 31 Dec 2026)
Pages, linked nowhere: `play.html?c=nn-wave` (Wave 3), `nn-freeze` (Freeze 3), `nn-up` (Up Groove), `nn-energy` (Energy). Today's Nova pages are untouched.

## How
- Page json `{"as": "t-wave3", "model": "nova-real.glb", "mods+": ["nn"], "mods-": ["look"], ...}`: the page IS the game's own page with some keys changed. A fix in the game (code, words, lines, music) reaches both teachers.
- `live/mods/nn.js` = everything that is only hers: paint (`live/realface.js`), face (the games write 70 face shapes of today's Nova into a list, here they become her 30), eyes, fingers, hand guard with her sizes, ponytail / scarf / hem, and FEET: the ball of a standing foot stays on its place in the room, a new place is a small step, never a slide.
- Every pose of a game is joint turns from the T-pose, so the engine puts it on her own skeleton; lights and judge ask her bones.
- `live/nn/moves.*` = the owner's filmed dances fitted to her own skeleton (`moves.py`, from `live/real.bin`), under the names the games use.
- Engine doors (all off without the key): `as`, `motions: "file"`, `API.hands`, `sharp.env`, `sharp.trk`, `fit.lens`, `fit.lensShot`. `play.html`: her own first picture (`poster.cjs`).

## Put her into another game
One json file: copy `live/nn-up.json`, change `as` and `title`.

## Her model
`../realface/` builds it (README there). New here: 38 fine locks and 26 single hairs in `hair2.py`, lighter ends and soft edge in `realface.js`, the jaw takes the neck's colour and light (`face.py`).

## Tests (free)
- `as-her.py DIR` makes a copy of the site in which the old page names have her; then every old tool tests her with `SITE_DIR=DIR`. `all.sh` = all of them.
- `feet.cjs wave|freeze|up|energy [today]` how far a standing foot slides. `films.sh` films with sound. `look.cjs` close pictures. `w-still.cjs` stills of the Wave.
- `sharp-film.cjs` (node --require) = two real pixels a point in the old film tools.

- `pen.cjs` how deep a hand goes into hips, head, jacket over whole games. `speed.cjs` page work per picture, processor slowed 4 times.
- Result, 31 Dec, 11:15 UTC, with her, newest main: Wave 21 of 21 (390 and 384), Up Groove 18 of 18, Energy 19 of 19, Freeze all but one: the laptop proof run gives gold to a player of whom only head and chest are seen. Today's Nova does the same there since the Freeze change of the same afternoon (see the report). all.cjs for today's pages, on the main of 08:09 UTC: 186 of 186. `joints.cjs` = do her joints stay under the lights.

## Traps paid for
- HOME must be the real home for a test of the live site (certificates of this machine).
- Other add-ons turn her hips on the finished body and the feet swim along: `mods/nnfeet.js` is the last in the list. It also takes back what an acting file did to her arms and back: the game owns the body, life.js only face, neck and head.
- `SITE_DIR` of as-her.py together with `c=nn-...` loads her twice: use the old page names there.
- The room is drawn at half size and not every time: in film mode it must be drawn every time or stills have a black room.
- The old hand guard looked for the head where today's Nova has it.
- The head of New Nova is higher: `fit.lens` moves the frame, or her hair lies under the Mic button.
Credit on every page that shows her: Spring Rig (CC-BY) Blender Foundation | studio.blender.org (changed by us).
