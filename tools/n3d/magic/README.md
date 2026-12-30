# Magic moments (lane n25, 30 Dec 2026)
One short surprise after a game he really played, set off by himself. Everything runs on his device; no picture, point or sound leaves it.

Try: `play.html?c=t-magic` (straight to the moment) · any game with `&magic=1` (after the win) · `&be=tiger|monkey|frog|dragon|crew` (no choosing) · `&only=mirror|room` (one half).
Without `magic=1` the four games load nothing of it. To switch it on for everybody: add `"magic"` to `mods` in the four t-*.json (or drop the `Q.get('magic')` test in engine.js).

## What happens (as long as he likes)
1. "You did it! You earned some magic!" Only after a win, a counted lift or a held freeze. A player who did nothing gets no moment and hears no word about it.
2. "Who do you want to be?" Five round pictures at the sides of his picture (never on his face): touch one with the hand for .75 s, tap it, or say it. Nothing for 8 s = the next animal in turn.
3. "Now, arms up BIG!" Light gathers while his arms rise. Both hands high for .22 s = it happens at once: ring of light, his clothes turn to fur from the feet up in .72 s, ears, painted face, paws, tail; roar.
   No arms (7 s: asked again; 12.5 s: it happens anyway): nobody is stuck.
4. Magic mirror until he taps "Dance with Nova", or about 10 s (out of the picture = at once). Then a flash and he IS the animal next to Nova in her room; the small round window shows the real him. They dance for as long as he plays, 90 s at most (`magic.room`; nobody ever seen: 30 s). "Another animal" and "Back to me" are always on the screen; where listening is on, "stop", "another one" or an animal's name do the same. What the animal can do is started by him only:
   mouth open or both arms up = roar and rings · frog: his jump = a huge jump · dragon: flapping = it flies · monkey: both arms up = it hangs on a vine. Her remark ("What a roar!") comes only after it happened.
   Lost, or so near that only his face is in the picture: the animal stays and dances by itself (`bodyNow`), softly over and back.
5. The end is never a surprise: 9 s before it "One last roar!" / "One last dance!"; after his roar, or the 9 s, it pops away WHOLE, the change on his own picture runs backwards, "And it's you again!".
6. The card: his picture, "Another animal", and "All games" (try page) or "Done" (in a game, then the game's own end). Saved only by his tap, on the device. Try page: it stays 75 s, then the start buttons with the same two ways. In a game: 12 s.
The picture is taken only in the dance and only when the whole animal is in it (`whole()`): never while it comes or goes. Before 30 Dec it could be taken late on a slow phone, while the animal dissolved from the head down: ears and body without a head. In her room nothing dissolves any more.
**Five of me** (`crew`): he stands in her room as himself, cut out live. Hands up = four more of him, each half a second behind the one before: one dance runs like a wave through the crew.

## Files
| File | What |
|---|---|
| `live/mods/magic.js` | the director: when, who, light, sound, words, stage, picture |
| `live/magic/track.js`, `trackcore.js`, `eyes-worker.js` | body, person mask, face (468 points, mouth, blink) in one background worker, warmed up while he plays. Picture, mask and points always belong to the same camera moment, so nothing swims. No worker = the same on the page, at most about half of the time |
| `live/magic/mirror.js` | the magic mirror: place, his cut-out, the suit (nearest arm / leg / chest decides the pattern; folds and light of the real clothes stay), face paint, 3D ears, paws, tail, wings |
| `live/magic/beast.js`, `*.bin`, `bodies.json` | the four animals. Own models: `beasts.py` melts soft shapes together, skins them and writes them; stripes, scales and spots are painted by the shader |
| `live/magic/crew.js` | five of me: the last 3 s of him as 48 small cut-outs in one texture |
| `live/magic/sfx.js` | every sound, made by sums. No files, no rights |
| `live/magic/voice/` | 17 lines twice: `l_` = her live voice (used while live voice is on), `g_` = the recorded voice. Made by `voice.py` |
| engine.js, split.js | small doors: the switch, `API.tracker`, `API.off`, `HALF.full()`, `window.__mgFull` |

## Licences
Animals, places, face paint, sounds: own work. `face.task` and `face-mesh.json`: Google MediaPipe, Apache-2.0. Test films (NOT in the repo): Coverr, free for commercial use without credit (coverr.co/license): dancing-in-an-empty-house, dancing-in-an-abandoned-building, joyful-woman-spreading-arms-in-square, dancing-near-the-mountains, couple-dancing, dancing-in-the-sunlight, dancing-near-the-rocks. All adults.

## Tests
`test.cjs` part 7 (`ONLY=new`) = the owner's bug round. `&room=30` = seconds in her room. `rig.cjs` with `CLICK=mgnext@4,mgback@16` taps the buttons and saves the kept picture as keep1.jpg; `live.cjs` with `BACK=25`.
`test.cjs` robots, all four games, statue, leaving, missing file · `rig.cjs` a film of an adult through the real trackers, step by step, stills or a film with sound · `live.cjs` real time with a pretend camera; `NORENDER=1` + 4 = the page's own work on a 4x slower processor · `lab.cjs` pictures of the animals · `jump.cjs` a jump is a jump · `api-test.cjs` the live-API page
Limit: a phone held in the hand moves the whole picture; a quick tilt can look like a jump (jump.cjs covers walking, ducking, stepping aside, not a moving camera).
Traps: a shader error of ours makes the LOOK add-on show ITS red banner. The tracker's own file uses one-letter names: a worker script around it must be closed in a function. Without a graphics card the engine draws beside the screen (`API.off`): windows then belong to that picture.
