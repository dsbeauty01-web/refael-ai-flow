# Add-on parts for the live character engine
A page lists them in its json: `"mods": ["fx", "brain"]`. The engine loads `live/mods/<name>.js` after the character and the game are ready and calls
`export async function make(API)`. Return an object; every member is optional:
- `before(dt)`  every picture, before the body is posed
- `after(dt)`   every picture, after the body and face are set (bones are final here)
- `draw(renderer, cam)`  after the scene is drawn (overlays)
`API` is the same object a game gets (see `engine.js`, search "API = {"). Useful members:
scene, cam, renderer, T (three), B (bones by name), root, lights {hemi,key,fill,rim,rim2}, bg (room shader: uniforms beat, gold, ice),
pose/arm/body/hip/turn/blend, MV (moves), dance(name, beat), go(fn, fade), mover(name), say(line), snd(name, vol), big(text, colour, sec),
burst(n,x,y,z,power), setMouth(cues, seconds) (cues = [[time, 'A'..'H' or 'X']], null = close), talking, mo(shapeName, value), faces,
part {n,t,i}, pl / sm / full (what the camera sees of the player), beat(), play(), halt(), clock, AC (audio, after the first tap), sound(),
CFG (the page json), Q (address bar), FILM, BOT, phone, level (0 fast phone .. 2 slow phone), started, game, vid, $ (getElementById).
Events: `API.on(name, fn)`, `API.fire(name, data)`.
Fired by the engine: `start {src}`, `done {}`, `say {n,t,d}`, `snd {n,g}`, `big {t,c,d}`, `burst {n,x,y,z,pw}`, `beat {n,bps}`, `freeze {i}`, `held {i, good (true, false or null = not measured), m}`.
Fired by games (contract, 27 Dec 2026): `lift {part, grade:'perfect'|'good'|'ok', n}`, `miss {part, why}`, `streak {n}`, `step {id, i, of}`, `stepdone {id}`, `win {}`.
Rules: a mod never throws at load when its data is missing (show a red banner, no silent fallback); it must not change a page that does not list it;
keep the phone budget (about 4 extra draw calls, 2 ms a picture); respect `prefers-reduced-motion`.

## Events the games fire today (added 27 Dec 2026 by the extras lane; the smallest calls, no game logic changed)
- `uppulse.js`: `lift {part, grade:'perfect'|'good', n}` on every counted lift (whole body = part `hips`), `streak {n}` = clean counts in a row (0 when the row ends), `miss {part, why:'down'}`, `step {id,i,of}`, `stepdone {id}`, `win {}` (only when at least one lift was counted).
- `wave.js`: `lift {part:'catch'|'back', grade:'perfect', n}` when a judged wave caught the light or sent it back, `streak {n}` = waves so far, `step`, `stepdone {id}` (not for the catch turns), `win {}` (only when the child became the animal).
- NOT fired by the engine yet although listed above: `snd`. The freeze steps fire nothing of their own; `big {t:'FREEZE!'}` and `big {t:'YOU HELD IT!'}` are what a mod can use today.
## extra.js (Nova's friends and the reward moment of each game)
Page json: `"extra": { "game": "up|wave|freeze|energy", "friend": "bop|pip|mimi|lumi", "px": [x, y, height] }` (feet and height in parts of the screen; or `"at": [x, z], "size": 0.6` on the floor); `"body": "you"` uses the engine's own animal (the page then needs `"you": {x, z}`).
Design, triggers and numbers: `tools/n3d/extra/EXTRA.md`. Tests: `tools/n3d/extra/x.cjs`. Debug handle: `window.EXTRA` (`log`, `A`, `game`, `store`).
Cost with a friend on screen: +5 draw calls, +25,000 triangles (+19,000 on level 1 and 2). fx.js caps the room gold at 0.62 and draws engine bursts at her body behind her.
## Notes from the QA of 27 Dec 2026 (evening)
- look.js: `"look": { "headShadow": false }` = her head and hair are not drawn into the shadow map (their shadow never shows in the phone picture). Old Nova: 245,000 -> 222,000 triangles a picture, 21 -> 18 draw calls. Default: as before. On in t-up, t-wave, t-freeze, t-energy.
- fx.js: the face guard is sized by her head when it is bigger than her shoulders (old Nova); the engine's own star sparkles fade near her face on pages that list fx; `FX.off = true` gives the page without the add-on (tests). Cost measured on t-up and t-wave: +2 draw calls, about +350 triangles, under 0.4 ms a picture on the test computer. Check tool: `tools/n3d/fx/qa.cjs` (stills, perf, odd, leak) and `qa_read.py`.
- guard.js: a page with the friends add-on should set `guard.text.kept` so the grown-up card also names the friends list kept on the phone (done on the four t- pages).
## brain.js (live voice, personality, memory)
Page json: `"brain": { "agentId": "" or "signedUrl": "", ... }` (all settings: `tools/n3d/brain/README.md`; switching on: `tools/n3d/brain/GO-LIVE.md`). List it LAST, after `guard`.
No address and no `brain.fallback` lines = it stays out of the page (one line for grown-ups on the start screen). With `guard` on the page it asks `NovaGuard.ask('voice')`, needs `"guard": {"voice": true}`, and ends its talk on the guard's `pause`. Debug handle: `window.__brain`.
## alive.js and desk play (27 Dec 2026, late)
- alive.js: she answers the player. Comes in / goes / waves (event `wave {}`; she waves back and says the line in `alive.line`, default `u_jam2`, only when it is in the page's voice folder, she is silent and no round is running) / a raised hand (eyes go to it); a nod on every `lift`, a lean that grows with the row, a tilt on a `miss`, breath. Nothing moves between `freeze` and `held`. Settings: `"alive": { breath, arms, notice, wave, nod, lean, bob, line }`. Debug: `window.ALIVE`. On in t-up, t-wave, t-freeze, t-energy.
- uppulse.js desk play: hips out of the picture for 2 s with a sure head and shoulders (sitting at a laptop) = the top half only. Knees, hips and the whole-body step are left out (she never praises what she cannot see); chest, shoulders, head, the choice and the dance stay. `"uppulse": {"desk": false}` turns it off. Before this the game waited for ever with "take a small step back".
- engine.js: `"shotsWide": { teach: [x, y, height], ... }` in the page json = the framing on a wide screen (a laptop). Without it nothing changes. uppulse.js puts the You box on the right on a wide screen.
- Tests: `tools/n3d/alive/desk.cjs good|still|far` (a seated pretend player; far = standing, unchanged), `alive.cjs` (stills: hand, wave, gone, back), `smoke.cjs <play|live> <page> [WxH]`.
## Games lane, 27 Dec 2026 (night): Wave, Freeze and Energy on a phone and on a laptop
All of it is switched on by page-json keys (on in t-wave, t-freeze, t-energy). Pages without the keys play as before. Proof and numbers: `tools/n3d/games/DETECT.md`.
- `"wave": {"fair": {}}` (wave.js): only arm points that are inside the picture are used (the tracker guesses points outside it, and they shake); a joint lift counts when it stays up a moment and the arm itself is steady (standing still, tracker shake and arms that fly about do not pass); nobody is stuck: two shows with no good try and she goes on, three steps in a row like that (or nobody there for 40 s, or no side chosen after three invitations) and she says a kind goodbye with no win; an arm that is not all in the picture gets "Show me your whole arm" in the You box and one "Step back a little" from her. Settings: `edge, vis, shows, quit, gone, pick, armSec, hold, steady, drift, patience`. Wide screen: the You box, counts and buttons sit in a right column, big words above it (not on her face).
- `"freeze": {grace, max}` (engine.js): the camera's freeze judge uses only points that are surely in the picture during the whole hold (top half is enough), starts 0.9 s after "Freeze!", and praises nothing when nobody was seen. A step with `"win": true` fires `win` after it when at least one hold was held.
- `mods/energy.js` + show step `{"mod": "energy"}` + `"energy": {e0, e1, fill, drain, levels, remind, help, moveon, max, lap, deskGain, lines}`: the Energy game. A loose meter from body movement, 3 levels, a true ending. `"extra": {"meter": "game"}` makes the friends add-on leave the meter to it (Lumi comes at the win). Debug: `window.ENERGY`.
- `mods/wide.js`: wide-screen layout for a show page without a game file (big words to the top, the You box top right). Her framing: `"shotsWide"`.
- engine.js: a show step `{"mod": "<name>"}` is played by the add-on of that name (the add-on returns `name` and `*step(s)`).
- Events now fired: wave.js (fair): `lift {part:'wrist'|'elbow'|'shoulder'|'row'|'wave'}` for every counted try, `miss {part, why:'moveon'}`, `streak`. Freeze (key on): `step {id:'freeze 1'}`, `lift {part:'freeze', grade}`, `streak`, `miss {part:'freeze', why:'moved'}`, `stepdone`, `win`. Energy: `step/stepdone {id:'level n'}`, `lift {part:'energy'}`, `streak`, `miss {part:'energy', why:'still'|'gone'}`, `win`, and its own `level {n}`, `help {}`, `moveon {}`.
- Tests: `tools/n3d/games/bench.cjs <wave|freeze|energy>` (pretend players from real tracked films, phone and laptop views; `--old <commit>` = before), `robot.cjs <page> <good|still>`, `lm_bake.py` (makes the points).
