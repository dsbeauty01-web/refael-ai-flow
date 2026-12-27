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
## Cue kit, new events, react.js (27 Dec 2026, night, cues lane)
- `live/cuekit.js` (not an add-on, a game imports it): the one light language. The same gold band on the same body part on her (3D, on her bones) and on the player
  (2D, on the camera picture), a ring that closes and lands on the click, green burst + tick mark for a counted lift, a dashed ripple for "almost".
  Rules, sizes, timings and the test recipe: `tools/n3d/CUES.md`. Up Groove uses it when the page json says `"uppulse": {"cues": 2}` (on in t-up and uppulse-x).
- New events from `uppulse.js` (fired always, also without cues 2): `near {part}` = a small rise on the count that did not count yet ("almost"),
  `still {part}` = three counts in a row with no lift. Only with cues 2: `cue {part, parts, at, mode}` = a round's first judged count is `at`,
  `lost {part: 'body'|'knees', why: 'nobody'|'dark'|'close'|'knees'|'finger'|'blind'}` and `found {part}` = the honest sign came or went.
- `react.js`: her live answer to those events (eyes and head to the cued part, grin on a lift, the "almost" face on `near`, joy that grows with `streak`,
  attention on `still` / `lost`, relief on `found`). List it after `alive`. Settings `"react": { gaze, grin, almost, joy, attend }` (0 = off). Debug: `window.REACT`.
  It adds to the bones and the face after the pose, like alive.js; no draw calls, no voice lines.
- `fx.js`: new setting `"fx": {"pop": 0..1}` = how strong its own pop on a lifted body part is (1 = as before). A game with the cue kit sets .3 itself (the band answers; the sparks stay).
- Test handle: set `window.CUE = {}` before the game starts and the kit writes every light's place there each picture (`CUE.nova` screen pixels, `CUE.you` You-box pixels, `CUE.flash`).
