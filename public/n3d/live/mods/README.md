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
## move.js (her body between the moves: rest, talking hands, listening, joins) (27 Dec 2026, night)
Page json: `"mods": [..., "move"]` AND `"move": { rest, talk, listen, join, lag }` (each 0..1, 0 = off; also `shift: [5, 9]` seconds on one leg, and the part lists `quiet`, `wait`, `off`). On in t-up, t-wave, t-freeze, t-energy. Address bar `&move=off` = the page without it.
- Rest: arms hang by the body, weight on one leg that changes every 5 to 9 s (hips lead, chest answers, feet never move), small settles, breath. It replaces `MV.idle` and `MV.talk` on the page, so wave, five and watch start from it too.
- Talk: for every `say` one to three calm gestures picked from the words of the line (open, both, self, count, come, shrug, you, beat, down, up, yes), the stroke on a stressed sound (the widest mouth shape after a pause stands in for "loud": the cue files hold mouth shapes, not loudness), never the same twice in a row. Live voice (`setMouth` without `say`): plain open-hand gestures while the mouth moves.
- Listen: in the parts `wait, ask, watch, alone, listen, pick, turn`, when she is silent: a small lean in, a head tilt, quiet hands, fewer weight changes.
- Lesson rule: while a part is SHOWN (`game.st.amt` of the up groove, `game.st.out` of the wave) nothing of this moves and the game's own pose is untouched. When nothing is shown in `show`/`watch`, the arms hang relaxed instead of the held-out stance.
- Joins: a small dip into every new move and a settle after it; forearms and hands follow on a soft spring (never on the recorded dance).
- Freeze: nothing moves between `freeze` and `held` (the engine does not call the hook; the add-on's clocks stand still). `prefers-reduced-motion`: the relaxed stance only.
- Engine: one line, `if (CFG.move && !froze && API.poseHook) API.poseHook(p, dt)`, after the look-at and before the hand guard and the hair. A mod sets `API.poseHook = (pose, dt) => {}` and may change the pose array in place.
- Cost: no draw calls, no pictures; about 0.01 to 0.3 ms a picture on the test computer. Debug: `window.MOVE` (`S`, `dbg()`, `test = { g: 'open', L: 1 }` holds one gesture).
- Tests: `tools/n3d/move/shots.cjs` (stills, every gesture, filmed frames; prints hand depth, hand-to-leg distance, foot drift, hook time).
## door.js, chat.js and the door conversation (27 Dec 2026, night)
Pages: `play.html?c=home` (recorded voice, buttons, typed name: ships ON) and `play.html?c=home-talk` (the same door + the brain; no agent address in it, so live voice stays OUT, like `t-up-talk`).
- **door.js on the door page** (`"door": {"home": true, "games": [{id, page, label, hint, color}], "wait": {"name": [9, 16], "game": [9, 14, 20]}, "lines": {...}}`): she asks the name and waits, reacts, offers the games (voice + buttons) and waits, reacts to the pick, opens `play.html?c=<page>`. No answer = she invites again after each wait in the list (different lines), then waits quietly. She never picks and never moves on. Lines: `live/voice-door/` (`d_*`). A missing line = red banner + the words in a dashed bubble marked "text only".
- **door.js on a game page** (`"door": {"back": "home"}`): "All games" on the start screen, "Play another game" on the end screen, a small home button while playing, "Ready, <name>?" on the start screen. The games are not edited.
- **Kept**: first name and last game in `sessionStorage["nova.door.v1"]` (this tab only). Nothing is sent. The name is NOT put in the address.
- **Events (contract)**. The buttons and the live voice fire the SAME events; anything may listen.
  - `name {name, by}`: by = `typed` (name box or chat) · `skip` (name = '', "No name today") · `voice` (brain tool `set_name`) · `session` / `memory` (already known).
  - `pick {game, by}`: game = an id from `door.games`; by = `button` · `typed` · `voice` (brain tool `pick_game`).
  - `heard {text, final}`: what the child said. `final: false` with empty text = the child has started to speak (the voice service sends words only when a sentence is finished).
  - `told {text}`: what her live voice said (for the chat box). `voice {on, why}`: live voice went on or off. `chat {intent, text, by}`: a chat button or typed line. `door {to}`: a page is about to open.
- **One mouth**: while `voice {on:true}` the door says no recorded line and runs no timer; the brain's own nudges invite again. When live voice ends, the recorded layer carries on from the same step.
- **chat.js** (`"chat": {"at": "mid" | "top", "buttons": [...], "help": "k_help2", "voice": "./voice-chat/"}`): a badge near her (Talking / Watching / Looking for you / Camera off; with live voice: Listening / Thinking / Talking), the honest line "I can't hear you yet. Use the buttons or type." (full for the first 12 s and inside the open box, a crossed microphone otherwise; gone when live voice is on), and a Chat button. Open = a box to type in, quick buttons, the last lines of the talk. Again / Skip press the game's own AGAIN / NEXT (`#uui`, `#ui`); when the game has none she says "not right now". Slower is honest: there is no speed control yet, she shows it again. I'm tired / All games go back to the door. Typed words are matched by a short list (English, a little Hebrew); no match = "I didn't get that one. Try a button!". With live voice typed words go to her brain instead and no list is used. On a phone the open box finds her head on the screen and sits where it does not cover it. Lines: `live/voice-chat/` (`k_*`). Hides the brain's own badge (`#bb`) so there is one badge.
- Tests: `tools/n3d/door/robot.cjs <size>` (whole door flow), `tools/n3d/door/chat.cjs <size>`, `tools/n3d/brain/door.cjs` (live door against the stand-in), `tools/n3d/door/shots.cjs` (stills of any page). Voice: `tools/n3d/door/voice/` (lines, how they were made).
- For the merge: every `t-*.json` got `"door"` and `"chat"` at the end of `"mods"` and `"door": {"back": "home"}` at the end of the file. Nothing else in them changed.
## Games lane, 27 Dec 2026 (night): Wave, Freeze and Energy on a phone and on a laptop
All of it is switched on by page-json keys (on in t-wave, t-freeze, t-energy). Pages without the keys play as before. Proof and numbers: `tools/n3d/games/DETECT.md`.
- `"wave": {"fair": {}}` (wave.js): only arm points that are inside the picture are used (the tracker guesses points outside it, and they shake); a joint lift counts when it stays up a moment and the arm itself is steady (standing still, tracker shake and arms that fly about do not pass); nobody is stuck: two shows with no good try and she goes on, three steps in a row like that (or nobody there for 40 s, or no side chosen after three invitations) and she says a kind goodbye with no win; an arm that is not all in the picture gets "Show me your whole arm" in the You box and one "Step back a little" from her. Settings: `edge, vis, shows, quit, gone, pick, armSec, hold, steady, drift, patience`. Wide screen: the You box, counts and buttons sit in a right column, big words above it (not on her face).
- `"freeze": {grace, max}` (engine.js): the camera's freeze judge uses only points that are surely in the picture during the whole hold (top half is enough), starts 0.9 s after "Freeze!", and praises nothing when nobody was seen. A step with `"win": true` fires `win` after it when at least one hold was held.
- `mods/energy.js` + show step `{"mod": "energy"}` + `"energy": {e0, e1, fill, drain, levels, remind, help, moveon, max, lap, deskGain, lines}`: the Energy game. A loose meter from body movement, 3 levels, a true ending. `"extra": {"meter": "game"}` makes the friends add-on leave the meter to it (Lumi comes at the win). Debug: `window.ENERGY`.
- `mods/wide.js`: wide-screen layout for a show page without a game file (big words to the top, the You box top right). Her framing: `"shotsWide"`.
- engine.js: a show step `{"mod": "<name>"}` is played by the add-on of that name (the add-on returns `name` and `*step(s)`).
- Events now fired: wave.js (fair): `lift {part:'wrist'|'elbow'|'shoulder'|'row'|'wave'}` for every counted try, `miss {part, why:'moveon'}`, `streak`. Freeze (key on): `step {id:'freeze 1'}`, `lift {part:'freeze', grade}`, `streak`, `miss {part:'freeze', why:'moved'}`, `stepdone`, `win`. Energy: `step/stepdone {id:'level n'}`, `lift {part:'energy'}`, `streak`, `miss {part:'energy', why:'still'|'gone'}`, `win`, and its own `level {n}`, `help {}`, `moveon {}`.
- Tests: `tools/n3d/games/bench.cjs <wave|freeze|energy>` (pretend players from real tracked films, phone and laptop views; `--old <commit>` = before), `robot.cjs <page> <good|still>`, `lm_bake.py` (makes the points).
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
## cues.js: the cue language for Freeze and Energy; the signs speak (27 Dec 2026, late, cues-2 lane)
- `cues.js` (`"mods": [..., "react", "cues", ...]`, `"cues": {"game": "freeze" | "energy"}`): the Up Groove You box (big, follows the player in any camera shape) and the
  cue kit's bands on the player's own body and on Nova, for the two games without a game file. Freeze: dance bands, three dots + one closing ring that lands on "Freeze!",
  thin calm bands in the hold, a gold band on a part that moves, green burst + YOU HELD IT on the judge's answer. Energy: bands on shoulders and hands that grow with the
  player's own movement, a gold glow that grows with the meter, the meter beside the You box, the closing ring before a level and the level-up ON the beat, MORE! for a soft mover.
  It judges nothing: the freeze judge stays in engine.js (`"freeze"`), the meter in energy.js. Settings: `signVoice` (false = text only), `voice` (folder of the sign lines),
  `move0`, `move1` (hold light: starts at half the judge's bar, full at the bar), `ring` (part of a level from which the ring shows). Debug: `window.CUES2`.
- Events it fires: `cue {part, parts, at, mode}`, `lost {part: 'body', why}`, `found {part}`, and `say {n, t, d, by: 'sign'}` for a spoken sign.
- energy.js with `cues` on the page: a full level waits for the next beat (at most 1.2 s), `near {part: 'energy'}` for a soft mover, `API.energy` = its state (`live`, `due`, `of`).
  `"energy": {"beat": false}` = as before.
- The signs speak: `voice-up/u_sNobody, u_sDark, u_sClose, u_sFar, u_sAlong, u_sKnees, u_sFinger, u_sTop, u_sMore` (made by `tools/n3d/cues2/voice`, each read back by Whisper).
  Up Groove says them itself (`"uppulse": {"signVoice": false}` = text only); a page with a `"say"` list must name them. One mouth: a sign line starts only when she is
  silent; in Up Groove her next game line waits for it, in cues.js a game line that starts cuts it.
- cuekit.js: the head's ring is a flat halo (a full circle covered her face on a wide screen); new, optional: the sixth part `hands`, `S.calm`, `S.aura`, `S.rise` on her, `youFrame()`.
- extra.js: `"pxWide"`, `"jamPxWide"`, `"pxDesk"` = the friend's place on a wide screen / in desk play (before: hidden behind the You box, or large between her and the box).
- Tests: `tools/n3d/cues2/a.cjs stills|signs` (Up Groove), `tools/n3d/cues2/lab2.cjs shots|timing|fall|perf|clip freeze|energy` (drawn pretend players), `sheet2.py`.

## One mouth, pause, truth (27 Dec 2026, fix lane; details: `tools/n3d/fix/README.md`)
- `API.say(name, priority = 1, extra)`: the ONLY way her voice starts. A new line waits for the one before (returns wait + length). priority 2 = cannot wait (fades the old line),
  priority 0 = only into a free mouth (returns 0 when not said). `extra`: `{free: true}` (a sign: only into a free mouth, never cut), `{t, m, d, buf, by}` (a line of your own folder: you
  give text, mouth cues, length and the decoded sound; no bubble), `{buf}` (your own sound for a line that is in LINES). `API.shh()` fades the line and forgets what waits.
- New events: `saycut {n, at}`, `pause {}`, `resume {}` (hidden tab), `camlost {}`. `say` now carries `by` ('chat', 'sign' or nothing). `held` carries `danced`.
- `API.away` = 1 or 2 while the page is paused. Do not start sounds of your own with `createBufferSource` for her voice: it would be a second mouth.

## listen.js: she hears, the free layer (28 Dec 2026, listen lane)
Page json: `"mods": [..., "chat", "listen"]` (right after `chat`; it needs the chat add-on) and `"listen": { lang, tail, dunnoEvery, ... }` (all optional). On in home, t-up, t-wave, t-freeze, t-energy.
- **What it is**: the browser's own speech recognition (Web Speech API) turns the player's words into text. No server of ours, no key, $0. Her recorded voice stays. In Chrome the browser sends the sound to its maker's speech service to get the text (that is how the Web Speech API works there); the page itself sends nothing and keeps nothing.
- **On the page**: a mic button in the badge row next to Chat (`#lmic`: Mic (crossed, white) / On (pink) / No mic (grey)), a note under the row (`#lnote`), and the player's own bubble (`#lsay`: words as they come in a lighter colour, the finished phrase solid, a small tag of what she took it for, or "not sure"). OFF until a tap; the choice is kept for this tab (`sessionStorage["nova.listen.v1"]`).
- **She answers with what exists**: a finished phrase goes the same road as a typed line, `CHAT.read(text, 'voice')` then `CHAT.input('', text, 'voice', read)`. chat.js owns the word list and the door answers (a game word while the games are offered, a name or "no" at the name question); listen.js has no word list. Events `name` and `pick` come with `by: 'voice'`.
- **Events**: fires `heard {text, final, by: 'listen'}` for every update (chat.js puts finished phrases in its box; the door's own "You said" bubble is hidden on a page with listen, so nothing shows twice) and `listen {on, why}`.
- **Rules**: one mouth (while `API.talking` and `tail` s after, what comes in is dropped and the bubble shows "…"; a phrase made of her own last line right after it is dropped as her echo) · in a dance round (music on, or a part in `round`) only `roundOk` intents act, and only as a phrase of `roundWords` words or fewer; everything else there does nothing at all · not understood outside a round = her recorded `k_dunno`, at most once in `dunnoEvery` s · hidden tab / pause / end of the game = the recognizer is stopped; back = started again if it was on · live voice (`voice {on:true}`) = this add-on steps back and hides its button · no recognition, a refused microphone, a dead service = a kind note, never a red banner, the buttons work as before.
- **Settings** (defaults in the file, each marked owner's brief or [CLI-FILL]): `lang` en-US, `tail` .4, `echo` 2.5, `echoShort` 1.2, `dunnoEvery` 20, `maxWords` 8, `roundWords` 4, `minConf` .5, `round`, `roundOk`, `settle` 1.8 (text that never becomes final counts after this silence: Safari), `show` 4, `note` 7, `continuous` (default: off on Android, on elsewhere).
- **chat.js changes for it**: `read()` (one reader for typed and spoken lines; "I'm tired" is no longer a name; "no" at the name question = No name today), `input(..., by: 'voice', read)`, badge state `Listening` while words come in, the old crossed microphone and "I can't hear you yet" hint give way (`#cmic` hidden on a page with listen; the hint in the open box is hidden while the mic is on), `CHAT.faceBox`, `CHAT.seenEl`.
- **Tests**: `tools/n3d/listen/robot.cjs <390x844|320x568|1280x720> [stills 1|0] [door] [game] [cannot] [tab] [layout]` with the pretend recognizer `tools/n3d/listen/fake.js` (`window.__listenRec`; `null` = a browser without recognition). In `tools/n3d/test/all.cjs` as 10 cases. Debug: `window.LISTEN` (`on`, `live`, `hearing`, `text`, `acts`, `log`, `dropped`, `noroom`).
## Wave cues 2 (28 Dec 2026)
Page json: `"wave": {"cues": 2, ...}` (on in `t-wave` only; without the key `wave.js` draws its old lights) and `"react"` after `"alive"` in `mods`. Language: `tools/n3d/CUES.md`; tests: `tools/n3d/cues3/`.
`wave.js` then also fires `cue {part: wrist|elbow|shoulder, parts, at, mode: show|you}` when a ring starts, `near {part}`, `lost {part: body|arm, why}` and `found {part}`. `lift`, `miss`, `streak`, `step`, `stepdone`, `win` are as before.
Debug: `__n.wv.cue` (`ck`, `CS` for the 3D lights, `YS` for the You box), `window.CUE = {}` before the start = where every light was drawn.

## move.js part E: legs (28 Dec 2026)
`"move": {"legs": 1}` (0 = as before; on in home, t-up, t-wave, t-freeze, t-energy; NOT on home-talk). Address bar `&legs=off` = without it. Off by itself when the phone asks for less motion.
- Rest: the hips stand over ONE foot, the free foot rests a little out and in front with its heel just up; before the weight changes, the foot that will carry her steps under her.
- Dance: the hips arrive over the foot they sway to, knees stay soft, the free heel peels around the ball of the foot; a slow sway gets a step-touch.
- Feet: a foot on the floor stays where it stands in the room (also when she walks to a new place); when the pose wants it elsewhere it lifts, travels and settles (.3 to .4 s), one foot at a time.
- Lesson: while a part is shown only the place of the feet is kept honest; hips, chest, arms and head are the lesson's own pose.
- Test: `tools/n3d/move/legs.cjs <page> <WxH> <out> <from> <to> ["&legs=off"]` prints knees, weight, slide, steps, lift; `FILM=t0,t1,step` writes pictures.
  Slide on the floor in cm a second, before -> after: Up Groove jam 6.2 -> 0.6, Freeze dance 2.6 -> 0.4, Energy dance 1.8 -> 0.2.
- Framing: softer knees put her head about 1 cm lower, so the close shot `alive` of t-freeze and t-energy looks at 534 instead of 520 (her chin stays clear of the You box).

## 28 Dec 2026 (n6)
- `"split": 1` in the page json = half screen (live/split.js, tools/n3d/split/README.md). `API.HALF` (null on other pages), `HALF.on`; her canvas size in pixels is `window.__vp {w, h}`: project 3D points with that, not with innerWidth / innerHeight.
- brain.js: the microphone has its own sound clock; "ear watch" repairs a sleeping clock, a dead or silent microphone and one dropped socket, and says every failure in plain words (`#bmic`, `#bwake`). Real-speech tests: tools/n3d/brain/real.
- While live voice is on, the engine does not suspend the sound when the page is hidden for a moment.

## Alive lane, 28 Dec 2026 (n10): her room lives, two room friends, a lighter path for weak phones
- **pals.js** (`"mods": [..., "fx", "room", "pals", ...]`, `"pals": {"rabbit": {...}, "monster": {...}, size, sleep, lift}`): Pom the rabbit and Mog the green monster, original designs built in code
  (no model file, no borrowed asset). Place: `"at": [x, z]` on the room floor (games) or `"px": [x, y, height], "z"` in parts of her picture (the door: they peek in at the bottom corners).
  They breathe, blink, look around, scratch, hop, bounce on the beat, look at the player and at Nova while she talks; cheer on `lift`, `streak` (every 4), `stepdone`, `level`, `held {good}`, `win` (a party);
  a `miss` = a friendly nod (never sad); still between `freeze` and `held`; asleep before the start, when the player is gone for `sleep` s, and on `pause`.
  On demand: `API.cheer('big' | 'small' | 'clap' | 'wave' | 'party')`, event `cheer {kind}`, `window.PALS.cheer()`. Cost: 3 draw calls, about 7,300 triangles, 0.05 ms a picture on the test computer.
- **room.js** (`"roomfx": {calm, party, spot}`; NOT `"room"`, that is the engine's picture file name): the room picture lives with no extra draw call (engine room shader, uniforms `live, tm, calm, party, thump, spot`, all 0 = as before):
  window stars twinkle, the moon and the neon ring breathe, the speaker cones push on the beat, two colour lights wander over the wall with music, a calmer warmer room for talking (`calm: true` on the door),
  and with `party: 1` colour runs through the room at `win` or on demand (`API.party(sec)`, event `party {sec}`).
- **fx.js**: `API.fx.paper(x, y, z, pieces, power)` = paper from the same sprite sheet for other add-ons (the friends use it).
- **look.js**: `"look": {"talk": 1.5}` = her speaking mouth is bigger and the jaw drops on open sounds (her face is about 55 px wide in the half screen). 1 = as before.
- **alive.js**: `"alive": {"arrive": 1}` = the player was out of the picture for 4 s and comes back: she waves.
- **engine.js**: `?lite=1` = a weak phone: plain pixels (ratio 1), no shadow map, the room shader's live part off, friends move every second picture, no paper from them. `API.LITE`.
- Page keys of this lane are set by `python3 tools/n3d/alive2/keys.py [step]` (the jsons are one line each; run it again after a rebase). Films and stills: `tools/n3d/alive2/rec.cjs`, friends action sheet: `pals.cjs`, speed: `fps.cjs`.
## 28 Dec 2026 (n7 voice): she stays live inside the game the live door opens
- **Carry-over.** When the door (`home-talk`, `"brain": {"page": "door"}`) opens a game while live voice is on, brain.js leaves a note in this TAB only: `sessionStorage["nova.live.v1"] = {live, t, name, game, page}` (first name and the game's label; no key, no address). A game page with `"brain": {"agentId": …, "page": "game", "carry": true}` (t-up, t-wave, t-freeze, t-energy; `brain` LAST in `mods`) runs the brain ONLY when that note is there, is for this page and is under 10 minutes old. Opened any other way the add-on is not there at all (no line, no badge, no microphone): `window.__brain = {off: true, carry: false}`.
- **In the game.** The talk starts on the game's own start (the `start` event), with no second grown-up question (the yes was given at the door in this visit). It is a NEW talk: variables `page: game`, the name, `last_game` = the game, first line "I'm with you, <name>! Let's go!", plus one background note "You are in the game <name> … do not greet, do not ask the name". The rest is the game-page behaviour that was already there: recorded lines silent and sent as `[SAY]`, game facts as notes and `[GAME]` cues, no Bye button. It ends on `done` (one goodbye), on the `door` event (leaving), 20 s after the page is hidden, at 280 / 300 s (no goodbye over the game; the recorded lines take over, one mouth), or after 3 unanswered nudges. `"page": "game"` also makes a show page without a game file (Freeze, Energy) a game page for the brain.
- **One talk only (3b).** `begin()` is locked while a start is still opening (grown-up check, microphone question); every socket sends its OWN hello data and an older socket is closed when a new one is made. Before: two starts that overlapped left a second, silent, paid talk open until the page was left.
- **Quick buttons (3c).** Fixed on main by the n6 lane the same day (`ownLine()`: a tapped button is his own line and is watched for an answer). This lane only makes Again / Skip / All games stay background notes on EVERY game page (also Freeze and Energy, which have no game file).
- **Hello (3d).** First visit: "Hi! I'm Nova, your dance teacher! What's your name?" (`helloLine()`, sent as `hello_line`; the agent's first message is `{{hello_line}}`). The RECORDED door line `voice-door/d_hi.mp3` still says "Yo! Hi! I'm Nova. What's your name?" and its text says the same.
- **Events for a log add-on.** `log {k, …}` with k = `voice.socket` (ev: new / open / talk {conv} / close {code, by}), `voice.mode` {mode, from, why}, `voice.tool` {name, ok, result}, `voice.clock` (mic open / muted / ended / open again, wake, sound trouble, sound ok again, mic message), `voice.cue` {text} or {dropped}, `voice.error` {text}, `voice.note` {text}; and `mic {stream}` / `mic {stream: null}` when the live microphone opens and closes (`window.__brain.micStream`). Never a key, a signed address or sound.
- Tests: `tools/n3d/brain/carry.cjs` (stand-in, 24 checks; in `tools/n3d/test/all.cjs` as 5 cases). Real proof (costs credits): `tools/n3d/brain/real/game-proof.cjs`.

## freeze.js: the Freeze game on the old Nova game's rules (28 Dec 2026, lane n8)
Page json: `"mods": [..., "cues", "freeze", ...]`, `"cues": {"game": "freeze", "lights": 0}`, one show step `{"mod": "freeze"}`, settings in `"fz": {...}` (all optional; the list is at the top of the file).
The page key `"freeze"` (the engine's own small judge for a freeze show step) is no longer on t-freeze; other pages that use freeze steps are untouched.
- `live/freeze-judge.js`: the judge, pure code (named body points, no raw numbers in the game). Rules, the old game's file and line for each, and every number that differs with its reason: at the top of that file and in `tools/n3d/freeze/README.md`.
- The game: look (at most 6 s, one kind "step back" when only the top half is seen) -> 2 s standing still, nothing scored -> her line -> 8 freezes on the song's beat (card 8 beats ahead, dip + five ticks 4 beats ahead, the cut, hold 2.5 s, the last 5 s, one trick) -> medal.
- Events: the contract ones (`step`, `freeze {i}`, `held {i, good: true | false | null, m, danced, almost, grade}`, `lift`, `streak`, `miss {why: 'moved' | 'almost' | 'nodance' | 'gone'}`, `stepdone`, `win`) and `fz {k, t, ...}` with
  k = `doctor`, `calib {still, bar, gold}`, `round`, `card`, `cue`, `cut {danced}`, `judging`, `crack {part}`, `verdict {res, why, maxE, mean, bar, seen, trace}`, `fire`, `note {text}`, `lost`, `end {stars, silvers, skips, medal}`. Debug: `window.FZ` (`holds`, `calib`, `log`, `judge`).
- New small doors, used only by this add-on: engine `API.statue(on)` (she stands still in the pose she has), `API.ice = 0..1` (the cold room), `API.songGain(k, seconds)`;
  cues.js `"lights": 0` (the game draws its own lights and words; the camera picture, the honest signs and their voice stay) and `API.youDraw(g, K, {w, h, maxY, desk, vid})` (draw on the player's picture, in its units), `API.youLive = true` (draw it every picture);
  cuekit.js `camPaint` always notes where the camera picture lies (`g.__cam`).
- Half screen: the engine's `#big` lies under the player's picture there, so this add-on shows its own big word (`#fzw`) and hides `#big` on its page; it still calls `API.big` for the record.
- Live voice (the carry-over from the live door): the freeze call is then played as a game sound (her recorded "Freeze!", at the cut) and not sent to her as a line, and the recorded praise lines are left out (she hears of every star through the `lift` / `stepdone` facts). Not tested with the real voice service (it costs credits); `tools/n3d/brain/carry.cjs` passes with the stand-in.
- Sound: ticks, bare beat, crack, snap, shatter, dings and chime are made in code and go through their own volume; her voice stays the engine's one mouth. `snd {n: 'fz_*'}` is fired for each.
- Cost: no draw calls in 3D. Two 2D layers: the player's picture (cues.js canvas) every picture during a hold, and a canvas over her half only while something shows. Crystals are redrawn about 12 times a second into a small picture. `API.level` 2 drops the glow pass. Measured on the test computer only.
- Tests: `tools/n3d/freeze/` (`prove.cjs`, `holds.cjs`, `tune.cjs`, `shots.cjs`, `clip.cjs`, `play.cjs`; `README.md`, `PROOF.md`).

## Voice for the whole visit, and an answer to every line (n13, 29 Dec 2026)
- **The way back (brain.js).** A game that had live voice leaves the tab note `nova.live.v1` with `back: true` for the live door when it is left (event `door`, now also fired by chat.js "All games" / "I'm tired"). `home-talk` reads it: live again, no grown-up question, `child_name`, `last_game`, first line "You're back, <name>! That was the Wave! Which game next?" (three versions in turn), a background note "Same visit, not a new one…", still the same visit number. No note = the door as always. A game opened directly goes back to `home`, no live voice. A grown-up's "No" is kept for the tab (`nova.voice.no`): not asked again, one button "Turn on live voice" for 8 s.
- **In the game (brain.js).** The carry note also says how this game works (`"brain": {"how": "…"}` in the four t-*.json) and "answer the child first, forget an unfinished [SAY]". The game's own "Hey! I'm Nova." is cut from the first [SAY]. The same line within 8 s is not sent twice. At the event `freeze` her live line ends (one voice), its words stay on the screen.
- **Tool after speech.** When she already spoke in this turn, the answer of `set_name` / `pick_game` tells her what little she may still say (before: "I already said it all above, so nothing more from me").
- **A sound over her line that never became words**: "I heard you, but not the words. Say it once more, a bit louder!" (at most once in 25 s).
- **Recorded mode (listen.js + chat.js).** Nothing he says is dropped any more, except her own echo. While she talks: `his()` compares with her lines of the last 6 s. In a dance round or over her line: `CHAT.soft(text)` picks a short true answer (k_hi, k_copy, k_hard, k_fun, k_wait, k_ok), `CHAT.reply(key)` puts it on the screen at once (in his bubble, "Nova: …") and says it in the next safe gap: her mouth free .25 s, no Freeze countdown or hold, on a beat; no gap in 4 s = the words were the answer. The same voice line not again within 6 s (k_ok 12 s). Door: a lone game name while she lists the games is never a pick, she asks once more. Debug: `CHAT.gaps`, `CHAT.late`, `LISTEN.acts[i][3]` = the answer.
- **One start (door.js).** A tap while the page is already starting by itself is ignored (before: the game started twice on a slow load, hello and music came again in the round). **[SAY] waits .35 s (brain.js)**: a game line in the same instant as his first word gave her two orders at once and she explained herself aloud.
- Tests: `tools/n3d/brain/carry.cjs back no miss once`, `tools/n3d/listen/robot.cjs … game`; real voice: `tools/n3d/brain/real/visit.cjs`.
## 29 Dec 2026 (n14 moves): the Wave is judged the way a phone sees it, small parts are safe, nobody waits in silence
- **wave.js `"wave": {"fair": {"see": {...}}}`** (on by itself with `fair`; `"see": false` = as before; standing only, desk play keeps its own numbers except that the wrist counts up or down). Wrist = bends out of its line up or down (.042 shoulder widths), or hand and forearm rise (.12), on an arm that is held out.
  Bars of wrist and elbow shrink to .72 for a player with small moves, never under 2.2 x his own shake. A row needs all three joints. One real wrist or elbow lift in the time she waits is enough to go on; small rises that did not count end a step without praise, but do not end the game early. Measured numbers: `tools/n3d/qa/WAVE-SEEING.md`.
  A slow child (over 150 s at the second arm) goes straight to the second arm's row.
- **wave.js `"nudge"`**: she speaks at the first turn of a kind only (`speak`), another line each time; else YOUR TURN in his picture and the light leads. No line more than 3 times a game, never twice in a row. `"wave": {"more": {folder: [lines]}}` = recorded lines from her other voice folders.
  Found on the way: `u_alone`, `u_alone2` (her most used prompts) were not in t-wave's `"say"` list, so on the live page her mouth moved without a sound. They are now.
- **uppulse.js `"tiny"`** `{parts: ['shoulders','head'], see: 7, almost: 4, stall: 7, max: 14, counts: 8}`: nothing seen in the first seconds = she leads the part as a dance-along (no judging, no praise, no lights on the player) and goes on. `"idle": 7` = after so many quiet seconds with a still player: her other words, the friends wave, JOIN IN!
- **energy.js `"energy": {"idle": 7}`**: the same for Energy: friends, two words, a new small move of hers. `API.cheer` (pals.js) is used by all three; without that add-on only the words come.
- Tests: four robot cases in `test/all.cjs` (search "n14 moves" in `qa/robots.cjs`); `qa/robots.cjs --noassist`; `qa/wavelab.cjs`; `games/bench.cjs wave --see`.

## start.js: a game starts as a conversation (29 Dec 2026, lane n18)
Page json: `"mods": [..., "chat", "listen", "start", "log", "brain"]` (after listen, before brain) and `"start": {...}`. On in t-up only. Without the key `start` nothing changes. Owner: "she is monologuing... she should ask name and explain the concept first."
`API.starter` (there once the add-ons are loaded, so a game looks it up when it BEGINS, not when it is made):
- `yield* starter.hello({line, clear})` -> the name or ''. Known (door note or this phone) = greeted, no question. Else ONE question, `wait` 8 s of nothing or a "no" = on without a name; words with no name in them = asked once more, never a third time. Voice (free hearing) or typing. Ends with the line `today`. Live voice: her first message asks or greets (brain.js `hello`), the page only waits for her.
- `yield* starter.place({see, stay, blind, skip, line, clear})` -> `'ok' | 'desk' | 'along' | 'skip'`. `see()` answers `'ok'`, `'desk'` (top half, agreed), `'along'` (no camera), `'dark'`, `'nobody'`, or anything else = not enough of him. She says `down`, one card shows it, she WAITS. After `offer` 15 s the button and the spoken twin "Stay here" call `stay()`. After 60 s with nobody, 120 s with somebody who does nothing: `blind()` and `'along'`.
- `starter.arrow('up' | 'down', sec)` = a big arrow beside her. `line(name, until)` and `clear()` are the game's own (say a line and wait for it; forget a question).
- One message at a time: every picture the most important of say / big / uturn / usign / scard / lnote / lsay / bcap / bkid / bmic / cseam ... stays, the others get `data-hush`. All stand at the bottom of HER half; only `#uturn` (YOUR TURN) and the dots stand in his. A new sign: add its id to `RANK`.
- The screen stays on while a game runs (wake lock). Events: `start.step {k, d}` (`ask, name, known, place, offer, stay, placed`), `start.seen` (from upscript.js: his first own rise). Debug: `window.START`.
**Switch it on for the Wave:** 1. `"start"` in `mods`; 2. `"start": {"today": "w_today", "downText": "Put the phone down. Step back until I see your arms.", "down": "w_down", "stay": "w_stay"}` with the recorded lines (n_hi, n_hi2, n_meet, n_back, n_ok, n_there are in voice-up2: copy the files and their lines.json entries) and all of them in `"say"`; 3. in wave.js at the start of the round: `const G = X.starter; if (G) { yield* G.hello(o); /* its own idea: show, two sentences */ yield* G.place({...o, see: () => armSeen ? 'ok' : 'close', stay() { deskOn }, blind() { ... }}); /* one try together */ }`; turn the automatic desk play off on an upright phone; 4. live: `"brain": {"direct": true, "consentText": ..., "hello": {"ask", "known", "named", "today"}}`.
**listen.js** new, optional: `first` (s the speech-service note stays), `before` (s it stands alone before she listens), `quiet` (no "I can't hear you yet" at the start).
**brain.js** new, all behind page keys: `"direct": true` = the game opened directly offers the one-tap adult note itself; yes = live from the name question on, no or refused (20 talks a day) = recorded voice, said in one small line. Not asked when he comes from the recorded door. `"hello": {ask, known, named, today}` (`{name}` filled in) = her first message and the exact line after `set_name`. `__brain.pending / busy / skip(why) / hold(sec, text)`; `hold` = the page plays a line from a file in her live voice.
**Lines in her live voice** (`voice-up2/l_*`): upscript.js plays `l_x` instead of `g_x` when live voice is on, so words lie on clicks there too. Made by `tools/n3d/script/voice/start.py`.
Tests: `tools/n3d/start/robot.cjs` (16 people, free), `tools/n3d/start/live.cjs` (stand-in; `real=1` costs credits), `tools/n3d/script/check.cjs` (words and moves).
## The clear round and `API.voice` (29 Dec 2026, lane n16)
A game may hand out `leads: true`, `read(text)` and `act(intent, by, text)` (see `live/round.js` and `tools/n3d/round/README.md`). Then:
- **chat.js / listen.js**: a button, a typed word and a spoken word go to `API.game.act` first. Gives `true` (done), `'twice'` (the same wish within 2.5 s) or `false` (not mine: the old road).
- **brain.js**: game facts stay background notes (no `[GAME]` cue), the silence nudges stay out (the round invites by itself), a lost connection shows no red banner: the recorded lines go on, one quiet reconnect.
- `API.voice` (only there when the brain is on the page): `live` · `talking` · `lead(text, {soft})` -> `{ how: 'said' | 'cut off' | 'late' | 'no answer' | 'dropped' }` · `drop(h)` · `cut(why)` · `note(text)` · `rec(play, text)` = a recorded line inside a live talk.
- Events: `turnsign {who, n, k, id}` · `intent {intent, by, text}` · `lead {n, how, wait}` · `side {side, by}`.
Games without `leads` behave exactly as before.

## live.js: somebody is there (lane n19, 29 Dec 2026)
Method and numbers: `.claude/skills/live/SKILL.md`. On in t-up, t-wave, t-freeze, t-energy: `"mods": [..., "chat", "listen", ("start",) "live", "log", "brain"]`, page key `"live"`:
`{ "game": "up|wave|freeze|energy", "about": line or list (what she says to "what do we do?"; the next one at the next time), "count": [lines that count a move], "turn": line for "your turn" after a talk, "up": true (answers that are only true in the Up Groove) }` and any number of `DEF`.
- Engine: `API.hold()` stops the show and the game (their clock stands, music too), `API.release(keep, jump)` lets them go on. A game and the add-ons freeze, energy, start read `API.clock` as the game's own clock; every other add-on reads the real one. Do not compare the two.
- `live/meaning.js`: what he means, pure functions, used by chat.js and round.js too (`leaving()`: only a clear short wish ends a visit). A new sentence goes into `tools/n3d/talk/meaning.mjs` first.
- Her answers: `live/voice-live/`, words in `tools/n3d/talk/lines.py`, made by `voice.py` ($0).
- Events: `live {k}` (hold, answer, again, goes on, invite, false alarm, too long ...), `hold {on}`, `tap {k}` (a game button), `live.sit`. Numbers of a visit: `LIVE.report()`.
- The microphone of the browser's speech service opens by itself only after the grown-up note that names it (`voice {ears: 'told'}`).

## The owner's phone outside (30 Dec 2026, lane n20)
His Wave with live voice (conv_5701mb2eetz3ebzv645cgtr1wmmz): answers up to 20 s late and in bursts, a tool call timed out, the talk broke off, a microphone box over his face, a tiny bent-arm wave.
- **Upload.** The service answered in 1 to 3 s each time; the line was full: silence was sent too, about 340 kbit/s without a pause. brain.js now sends .25 s before a sound, the sound, 1.4 s after it; a full line drops old sound (`"brain": {"gate": false}` = as before; counts in `__brain.S.sent.saved / skipped`). Checked once with the real agent: 3 of 3 lines heard, answers in about 1 s (conv_5001mb2g2q7qfsy9qescptd94t1z). That his network was the cause is the best fit, not proven on his phone.
- **Microphone.** Quiet or street noise gives no message. A dead microphone is opened again by itself; one small line after three failed tries. One yes (`consentBoth`) counts for every game; all four games ask it themselves (`direct`, `noAsk` = the game does not ask the name). No live voice = recorded voice and the free hearing starts by itself.
- **live.js** (Up Groove): only a voice the service confirms (`__brain.voice`: vad_score or words) can hold the game, not loudness; short commands act at once.
- **Wave on an upright phone:** `starter.place` before the first part ("Put the phone down..."); the small bent-arm wave only after "Stay here" or 40 s. "Right" said too early is kept (`ROUND.early`).

## try.js: is he TRYING? (30 Dec 2026, lane n22)
The owner: "we want to know if the child mostly TRIES or not, and if so encourage, and have a live feeling." Page json: `"try"` in `mods` (before `live`; on in t-up, t-wave, t-freeze, t-energy; set by `tools/n3d/cues/keys.py`), optional `"try": {...}` (settings: DEF at the top of the file). Proof and numbers: `tools/n3d/cues/README.md`.
- `live/try-judge.js`: the judge, pure code: 1 gone, 2 still, 3 other, 4 trying, 5 close, 6 clean, with `conf` and `sure`, for every camera picture. It measures on his own body against his own shake. `try.js` reads the game's own task (nothing to set in a game with `st.task`, `FZ` or `ENERGY`) and asks it.
- What it does: light on the moving part + small climbing sound at once; eyes, nod, smile; now and then words about what he did (`live/voice-try/`, recorded and live voice), at most 2 a part and 10 a game; a still child: she comes closer (`API.closer`), the lessons show it smaller and slower.
- For games: `API.trying` = `{ still, idle, recent, now, *end(), *bye() }`. `yield* API.trying.end()` = his own sentence when a part ends without the full count; `yield* API.trying.bye()` = before the last question. `idle` = nothing was seen in 1.3 s: no "almost" light then. `API.tryEase` (.74 to 1.1) = multiply your bar with it, under 1 only while `now.state >= 4 && now.sure`.
- Events: `trying {part, side, conf, n, delay}` (a try begins), `tried {part, state, conf, size, dur, delay, n, ease}`; one log line `try` each, with what she did. `say` of these lines has `by: 'try'`. Short facts go to the live brain as notes ("Camera: the child is trying the wrist, 3 tries ...").
- Debug: `window.TRY`. Tests: `tools/n3d/cues/bench.mjs`, `bench-body.mjs` (seconds), `robots.cjs [child] [game] [--real]` (the real page), `film.cjs`.

## The real laptop (30 Dec 2026, lane n20-real)
Read tools/n3d/real/README.md first. Laws from it: nothing that can wait for the graphics card runs on the page's thread · the voice line lives in `voice.worker.js` and answers every tool in .23 s · one place (`live/decide.js`) says what his words mean · every teaching line is a file `l_*` in her live voice, said by `R.tell` · after his word the quiet is sent on until the service has answered · files go through `live/keep.js` (once a visit) · a page never asks her to say anything about tools, pages or waiting.
New short words after a counted move: `f_1`..`f_5` in turn; in "catch my wave" `c_mine`, `c_send`, `c_got`. "Now you!" is dropped when he has begun already.

## magic.js (magic moments, lane n25, 30 Dec 2026)
OFF unless the address has `?magic=1` (engine.js then adds it as the last add-on of the four games) or the page is `t-magic`. It puts one step `{"mod": "magic"}` before the last step of the show. Notes, switches, tests: tools/n3d/magic/README.md.
Fires `magic {k, ...}`: `begin, stage {n: mirror|room|''}, pick {what}, go {his, after}, power {why, k}, jump, end, notearned`. Debug: `window.MAGIC`.
While a moment is on, `body.mgc` hides every other add-on's boxes; the canvas covers the screen; `API.tracker` is a wrapper with the same `ask / take`.

## The all-day job (30 Dec 2026, lane n23)
Faults and states: `tools/n3d/DAY-LIST.md`. Script of Freeze and Energy: `tools/n3d/SCRIPT-freeze-energy.md`. Tools: `tools/n3d/fe/README.md` (run `keys.py` again after a merge).
- `live/talkkit.js` (`makeTalk`): what Freeze and Energy talk with: one turn sign, lesson lines with marks (`k` in lines.json = the second of a word; the move is drawn from it), AGAIN / NEXT, start, place, end. `live/wincard.js`: the card with one true thing at the end of all four games.
- Music under her voice: engine.js, all split pages (`"duck"`, default .34 while her mouth moves); each song has its own `vol`, so all games are equally loud.
- `start.js` key `"self": 40`: on an upright phone she plays with the top half by herself after 40 s at the card (Freeze, Energy only; in Up Groove and Wave the owner wants her to wait for "Stay here").
- `bed.js`, key `"bed"`: a soft floor of sound while a lesson has no music (Wave). Off with `&bed=off`.
- `API.youDue()`: may his picture be drawn now? A game or add-on that draws the You canvas itself must ask: at 4x slower it was drawn four times for one picture of the screen.
- Live voice: "I want to stop" (`decided {act: 'tired'}`) holds the game, she says goodbye, the games come (chat.js).
- freeze.js: the star is for stillness; `v.like` = he took the shape ("Just like me!"), `v.other` = still, but clearly another shape ("So still! Now copy my shape, too.", twice at most).
- The owner's Log button and "Record this game" question are still on every start screen. Take `log` out of `mods` before people outside play.

## The short lesson, iso (30 Dec 2026, lane n27)
Page key `"iso": {}` (t-wave, t-up). `live/isokit.js` + `isowave.js` / `isoup.js`; notes `tools/n3d/iso/README.md`. `window.ISO`: `on` (the lesson runs), `part`, `turn` ('me' | 'you' | 'both'), `game` (the Wave's catch game), `wish(k)`, `log`. Event `iso {k: part | light | hit | no try | ear | wish | end}`.
While `ISO.on` try.js says and sounds nothing (the lesson's own note answers), and typed or spoken "play the song" goes straight to the game. `API.putBuf(name, buffer)` = a sound of an add-on that `API.snd(name)` can play. `?lesson=1` = the older lesson.
## The microphone of the live voice: true silence (31 Dec 2026, lane n31-mic)
- A quiet player is no fault: a good microphone is never opened again because nobody talks. TRUE silence = under -100 dB (a muted or dead input gives digital zero), or `track.muted`, or an ended track, while live voice is on.
- 6 s of it (1.6 s for an ended track, never for `muted`) = the page opens the microphone again ONCE. 10 s = `micsilent {why: 'zero'|'muted'|'ended'}`, once. Sound again = `micback {}`. No name of a device is in the event or the log. After 10 s of good sound one new repair is free.
- A mod that draws its own sign sets `d.shown = true` on the event object; else the small sign of brain.js shows. Live voice can end while the microphone is silent: then no `micback` comes, take the sign away on `voice {on: false}` too.
- `window.__brain.micRetry()` -> promise<boolean>: opens once more (another input when this one gives nothing, never "Stereo Mix"), true = sound within 3 s. Two calls at once are one. `window.__brain.micSilent` = '' or the why.
- The log line `speed` has `mic loudest=-62dB` (or `ZERO`): the loudest moment of the last 5 s. Test: `tools/n3d/freeze3/mic.cjs`.

## freeze3.js (31 Dec 2026, lane n31)
The owner's old Freeze in the 3D game: one song file that holds the whole game (`live/freeze3/song.mp3`, `plan.json`), figures and filmed dances (`live/freeze3/figures.js`, `moves.*`), the judge of `freeze-judge.js`. On in `t-freeze` and `t-freeze3`. The game before it: `freeze.js`, page `t-freeze-old`, address `?c=t-freeze&freeze=1`.
How it is made, tested and scored: `tools/n3d/freeze3/README.md`.

## wait.js (1 Jan 2027, lane n50 WAIT)
Nobody in the picture: the same law as Rio's (rioup.js, lane n46), as one helper for Nova's and New Nova's games. On in `t-wave3, t-freeze, t-up, t-energy, t-magic` (`"wait"` in `mods`), so also in `nn-wave, nn-freeze, nn-up, nn-energy`. Address `&wait=off` = the page without it.
- Camera on and no body found: after her hello the game stands still (the engine's own `hold()`, nothing in a game is changed), the sign STEP IN stands in the child's half, she invites 3 times, 15 s apart, then one quiet line and the start button "Play again". No ending show, no praise, nothing counted (`done {why: 'nobody'}`).
- Somebody steps in: "There you are!" (at the start) or "You're back with me!" (in the middle), and the game goes on where it stood. A child who leaves in the middle gets the same wait after 1.5 s.
- Any tap, NEXT, AGAIN or key ends the wait at once (nobody is stuck); she waits again only after she has seen somebody and lost them again.
- Somebody = any body the tracker finds (only a face, cut at the knees, standing still). Dark room (where `API.dark` exists) is not "nobody". Finger play: nothing happens.
- Settings `"wait": { start, grace, first, every, n, after, l: 1 (lines in her live voice, the Wave), down: 'place' (first invitation at the start), end: 'game' (show the game's own ending after the last wait), lines }`.
- Lines: `live/wait/lines.json` (id -> t, d, m, file). Events `wait {k: 'gone'|'invite'|'back'|'skip'|'bye'|'end'}`. Debug: `window.WAIT`. Tests: `tools/n3d/wait/README.md`.

- **touchup.js** (n68, 1 Jan 2027; `"touchup"` LAST in `"mods"`): original Nova and Rio finished better (skin, hair shine, eyes, ring light, shadow, room picture). On in `o-look`, `o-home`, `o-rio` only. `&touchup=0` = as before. Notes: `tools/n3d/touchup/README.md`. Debug: `window.TOUCHUP`.
