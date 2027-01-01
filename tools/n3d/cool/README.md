# COOL (lane n54, 1 Jan 2027): small games and little touches for New Nova
Plan and ranking: project doc `claude/PLAN-COOL.md`. Report: `REPORT-COOL-2027-01-01.md` here and in the project. Scores: `SCORES.md`.
**State: after four rounds with outside judges the three games stand at 6.2, 5.7 and 6.4 of 10 (publish at 7, drop under 6.5). Nothing is on main. The branch keeps everything.**
Everything here is new files and new pages; no existing game or shared file was edited.

## Pages (linked nowhere)
| Page | Game | Teaches |
|---|---|---|
| `play.html?c=cool-1` | Boom Hit | the hit and the dime stop |
| `play.html?c=cool-2` | Robot Parts | isolation: one part moves, the rest stays |
| `play.html?c=cool-3` | Trick Mirror | shapes with right angles, hitting a pose clean |
| `play.html?c=cool-lab` | the touches alone | nothing is judged |
Second look: `&look=a` (without the shared acting file), as on the nn- pages.

## Files
- `public/n3d/live/coolkit.js`: what the games share. `makeSee(API)` = one seeing for the page (hands against their own shoulders in shoulder widths, speed, his own shake, HIT = fast then a dead stop, travel, arm places), `makeSnd(API)` = small synth sounds, `makeCool(API, {id, title, stars})` = lines (talkkit.js), stars, the one sign, lights on his picture (cuekit.js through the `API.youDraw` door of mods/cues.js), hello, ending (game-endings rules), memory (memory.js).
- `public/n3d/live/mods/coolboom.js`, `coolrobot.js`, `coolmirror.js`: the games, each one show step `{"mod": "<name>"}`. Rules and every number at the top of each file.
- `public/n3d/live/mods/cool.js`: the touches, each behind its own switch in the page key `"cool"`. `mods/coollab.js`: the lab page's step.
- `public/n3d/live/cool-1.json` ... `cool-lab.json`: page settings. Each is `"as": "t-energy"` (room, friends, half screen, screen rules, the grown-up note) with New Nova's keys of `nn-energy.json`, its own voice folder and its own show.
- `public/n3d/live/voice-cool/`: the lines (free voice, see below).

## A new small game in four steps
1. Copy `mods/coolboom.js`, keep `makeCool`, write the move as joint + axis + reference + timing at the top. 2. Copy `cool-1.json`, change the add-on name in `mods+`, `looks` and `show`. 3. Lines into `tools/n3d/cool/lines.json`, then `voice.py`. 4. A pretend child for it in `kid.js`, then `robot.cjs`.

## Switch a touch on in another game (one key; not done by this lane)
Add `"cool"` to the page's `"mods"` (last, or before `brain`) and `"cool": {"echo": 1}` (or `trails`, `thump`, `room`, `season`). `shake`, `card` and `fav` need the game to call `API.cool.shake()` / `API.cool.card(title)` / `API.cool.fav(id)`.
`trails` and the ring of `thump` are drawn through `API.youDraw`, which exists on pages with `mods/cues.js` (Freeze, Energy and the small games). A game that makes its own sounds for his moves sets `API.coolQuiet = true`.
`echo` speaks two lines of `voice-cool/` (free voice); on a page with recorded voice of another speaker set nothing more: the lines are only said into a free mouth, at most twice a visit.

## Tests (free, no internet but the 3D library at /dev/shm/t/package)
```
export NODE_PATH=/opt/npm-tools/node_modules TMPDIR=/dev/shm/cool/tmp
node tools/n3d/cool/robot.cjs [boom|robot|mirror|all] [good|wild|shy|small|still|nobody|finger|all] [WxH] [--v]   pretend children, whole games, without drawing
node tools/n3d/cool/lab.cjs [lab|still|nobody]                                                                    do the touches fire, and only for a child who moves
node tools/n3d/cool/cost.cjs [seconds]                                                                            each touch alone, processor slowed 4 times
node tools/n3d/cool/film.cjs <boom|robot|mirror|lab> <child> out.mp4 [WxH] [from] [to]                            a film with sound (mix.py), KEEP=1 keeps the pictures; timeline.py = the play as text
```
Pretend children (`kid.js`) go through the page's REAL camera path (`__n.fake`), as the QA lane's `person.js` does.

## Voice
`voice.py` makes the lines of `lines.json` in the free voice the other lanes use for Nova (Kokoro af_heart, pitch +1.5, wider melody = the made-up speaker; Chatterbox-turbo ONNX speaks with it; each take read back by Whisper; mouth shapes by Rhubarb). Cost 0.
Licences: Kokoro-82M Apache-2.0 (kokoro-onnx MIT), Chatterbox-turbo ONNX MIT (ResembleAI), faster-whisper MIT (model base.en, OpenAI Whisper MIT), Rhubarb Lip Sync MIT, pyworld MIT.

## Traps paid for
- The shoulder width of a small child far away shakes by 6 % from picture to picture. Anything measured in "shoulder widths from the picture's corner" then jumps by half a shoulder. Use the SLOW width as the ruler (makeSee does).
- Hand speed from one picture to the next doubles the tracker's shake. Measure over two pictures.
- A hand that goes back to rest is a fast move with a stop too: it sounds as a hit. That is fine in free play; on the drum only a hit near the 4 with no other hit in the .45 s before counts.
- `as` in a page json goes one level only: a page cannot be "as" an nn- page. Copy New Nova's keys.
- A child who moves all the time never reads as "still": invitations must look at "nothing new happened", not only at stillness.
