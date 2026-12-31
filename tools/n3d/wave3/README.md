# WAVE 3: the arm wave after the owner's own script (lane n30, 31 Dec 2026)

Page: `play.html?c=t-wave3` (test page while the new lines have no voice). `t-wave` is unchanged.
Files: `live/wave3.js` (the script, her voice, her body), `live/wave3see.js` (what the camera sees, the judge), `live/wave3show.js` (lights, sign, outline, the room with him in it), `live/wave3/` (lines, music), `live/t-wave3.json`.

## The order
| Part | What happens | Ends when |
|---|---|---|
| HELLO | she waves while she talks, then wrist, elbow, shoulder on their words | the line is over, about 10 s |
| PLACE | a moving outline, FARTHER AWAY / LIFT YOUR ARM; green when right; the first arm she sees glows | shoulders and one whole arm are in the picture. Only a face: she never goes on by herself; "Play close" after 20 s; a kind goodbye after 2 minutes |
| WRIST, ELBOW, SHOULDER | she shows it twice, then SHE COPIES HIM: his joint and hers glow, a thread of light between them | he moves it well for 3.7 s (quick child), else 5 to 8 s |
| ALL THREE | she runs it once (quick) or twice, then copies him; the light runs up both arms | 2 waves, or 9 to 11.5 s |
| PLAY | he stands beside her, she sends the light, he waves it back. Every pass: bigger ball, one more layer of music, brighter room | 6 passes and one big one together, 50 s at most |
| LAST WAVE | the room goes darker, 3 2 1 with both hands lit, one very large wave together. His light goes only as far as his own arm. Not yet: NOW YOU!, then once more with its own count (three at most) | counted, or three tries |
| END | one true thing ("You made a wave!"), "Again, or a new game?" | |

He uses the other arm: in the lesson that is the arm from then on; in the game they change places. He walks off: the part waits, up to 40 s.
No try: she leads small, an arrow stands at his joint, one help at most every 8 s, each at most twice.
Next: at once, green and with a sound. In PLACE it means "Play close"; in the game it goes to the big last wave.

## The judge (wave3see.js)
A wave is an ORDER, not a size: the hand moves, then the elbow comes over the line shoulder to hand while the hand sinks, then the elbow sinks. **The shoulder is never asked for.** Thrown arms are out: too far up and down, too long a way, or both arms at once.
`node --experimental-default-type=module bench.mjs` (no browser):
- real arm-wave dancer (tracked film, 30 s): 7 to 9 waves seen at 20 pictures a second. Real people who sway, walk, stand, lift an arm: 0. A wild real dance: 1 to 2 in 10 s. Not perfect: somebody who dances wildly in the game can pass the light now and then.
- pretend waves without a shoulder lift, half size, 8 pictures a second, 3 s slow: 97 to 100 %. Nothing (still, shaky, stiff swings, floppy big swings, 5 minutes each): 0. Small floppy arm play: 10 in 5 minutes.
METER (together): moving is enough. A thrown arm gives no word of praise.

## One voice
All lines come from files in her live voice, once, through `tell()`. `oneVoice` in the game object switches off in `mods/brain.js`: [SAY], [GAME], [NUDGE], [BYE]. The live voice only answers when he speaks; the game stands still for that, with the music low.
Its praise is stopped when the camera counted nothing in the last 6 s (`mayPraise`). The words are cut when the text of the answer arrives, so the first syllable may already have sounded.
New lines: `lines.py`, `LINES.md`. Now silent stand-ins, words in the bubble. `lines.py put FOLDER` drops the recordings in; the bubble then goes away by itself.

## Beside her
`magic/track.js` with the person mask in its own thread (body only, no face model). Under 20 pictures a second for 2 s, or a mask that takes over 130 ms: his camera picture with soft edges. `?cut=0` = always the simple one. Legs not in the picture: a small cloud.

## Tests (free)
`robots.cjs [names] [--size WxH] [--real] [--v]` 21 players, whole games · `faults.cjs both` the eight faults of 31 Dec: right on the new page, shown on the old · `live3.cjs` the live voice (stand-in) · `bench.mjs` the judge · `speed.cjs` page work on a slowed processor · `film.cjs`, `sheets.sh`, `stills.cjs`.

## To make it the real Wave page
Copy `t-wave3.json` over `t-wave.json`, keep the present `t-wave.json` as `t-wave2.json`, and let the engine open that one for `?lesson=2` and `?lesson=1`. Not done: the lines have no voice yet.
