# HOW TO test a new cue add-on and a page c=cues-lab (lane n53, 1 Jan 2027)

Every command here was run on 1 Jan 2027 in this checkout, unless a line says NOT VERIFIED.
New files of this lane (nothing old was changed): `feed.js` (page side: your own body points), `lab.cjs`, `shots-wave.cjs`, `shots-any.cjs`, `help.cjs`, `events.cjs`, `kit.cjs`, `skeleton/` (a tested start for the add-on and for c=cues-lab), pictures in `audit/`.

## 0. Once per machine
```
export NODE_PATH=/opt/npm-tools/node_modules            # playwright lives here; chromium.launch() needs no options
mkdir -p /dev/shm/cues/t && cd /dev/shm/cues/t && npm pack three@0.188.0 && tar xzf three-0.188.0.tgz
export THREE_DIR=/dev/shm/cues/t/package/                # the tests serve three.js from here (default /dev/shm/t/package/ did not exist)
mkdir -p /dev/shm/cues/p/mp && cd /dev/shm/cues/p/mp && npm pack @mediapipe/tasks-vision@0.10.14 && tar xzf mediapipe-tasks-vision-0.10.14.tgz
export MP_DIR=/dev/shm/cues/p/mp/package                 # only for --real runs (the page's real tracker looks at the drawn child); model = public/n3d/puppet/pose.task, in the repo
export TMPDIR=/dev/shm/cues/tmp                          # lib.cjs default is /dev/shm/tmp-qa
python3 tools/n3d/newgames/as-her.py /dev/shm/cues/site-her   # a copy of the site in which t-wave3, t-freeze, t-freeze3, t-up, t-energy ARE the New Nova pages (for old tools that have the page name fixed)
```
ffmpeg: `/usr/local/bin/ffmpeg`. Two processor cores here.

## a. Serve, open, start, ready
- Server: `tools/n3d/test/lib.cjs` `serve(port)`. It serves `public/n3d` of this checkout under `/site/`. `SITE_DIR=` takes another folder. Address: `http://127.0.0.1:PORT/site/play.html?film=1&voice=off&c=nn-wave`.
- `L.open({ c, size: '384x693', port, bot: false, wb: '', extra: '&x=1', init: fn })` opens a tab, routes `cdn.jsdelivr.net/npm/three@0.188.0/**` to `THREE_DIR`, waits for `window.ready === true`, then adds `test/page.js` (window.QA) and `test/person.js` (QA.setPerson).
- Address keys that lib.cjs sets: `film=1` (test clock: the page does not run by itself, `step(dt)` moves it; camera time = game clock), `bot=1` (the engine's own robot player, no camera path; use `bot: false` for a pretend child), `voice=off`, `wb=good|still` (how the robot plays), `&test=1` only with `NOVA_OWNER=1` (owner view). `fam=off`, `qa` were NOT needed and NOT VERIFIED here.
- Start: `await L.begin(P, false)` = the page's own `begin(useCam)` without a real camera. No tap is needed. The name question is skipped with `sessionStorage['nova.door.v1'] = {"name":"Rafi"}` in `init` (Wave 3), or answered with `__n.api.fire('name', { name: 'Rafi', by: 'typed' })` when `START.step === 'name'` (Freeze; `freeze3/play.cjs` does this).
- Clock: `QA.run(seconds, dt = 1/30)` runs without drawing, `QA.until(fn or 'js text', max, dt)`, `QA.draw()` draws one picture, then `page.screenshot`. Game clock `__n.now`, test clock `QA.t`, part `P.n` (`done` = the game is over).
- Ready for tests = `window.ready === true`; in the game = `W3.on` / `FZ.on`.
- TRAP, found and measured here: call `QA.draw()` TWICE before a still. `QA.run` plays without drawing, and then the camera of the 3D picture is not brought up to date. The first real picture does that, but every 2D light of that same step (the game's own rings on her, and an add-on's) was still placed with the old camera. Measured in nn-wave after `QA.run(20)`: her wrist ring at x -9 after the run and in the first picture, at x 106 (on her wrist) from the second picture on. `test/lib.cjs still()` and the old shot tools draw once. The tools of this folder draw twice.

Shortest working run (prints the step, pl.seen, results a second, API.camPic; 2 to 6 s of wall time):
```
node tools/n3d/cues5/lab.cjs nn-wave   --fps 5 --worker --sec 22 --dot 15 --shot /dev/shm/cues/tmp/w.jpg
node tools/n3d/cues5/lab.cjs nn-freeze --fps 5 --worker --sec 50 --dot 15 --shot /dev/shm/cues/tmp/f.jpg
```
Measured: nn-wave 22 game seconds in 1.9 s, nn-freeze 50 game seconds in 6.3 s, no console error, no failed request.

## b. The pretend child
One door for all of them: `__n.fake(video, landmarker)` (engine.js line 506). It sets `vid = video; lm = landmarker; pl.src = 'cam'`. From then on the engine's own `look()` (engine.js 180 to 190) runs: mirror, `pl.pts`, `pl.seen`, `pl.last`, arms, history, and the game's `cam()`.
- `video` = a canvas with `videoWidth`, `videoHeight`, `readyState = 4` defined on it. What is painted into it is what his pane shows.
- `landmarker` direct: `{ detectForVideo(video, nowMs) -> { landmarks: [33 points] } or { landmarks: [] } }`. The engine calls it at most every 55 ms. `API.camPic` is null on this way.
- `landmarker` as the page's background tracker: `{ worker: true, delegate: 'CPU', ms, trip, n, max, ask(video, nowMs) -> true, take() -> result once or null }`. Then `API.camPic = { d, ms, trip, n, max }` and the engine asks every `max(55 ms, trip x 1.6)`, or `trip x 1.1` when the page has the key `trk` and the delegate is CPU (Freeze), or 110 ms while she talks without a song, 160 ms on the door. Verified: nn-freeze `camPic = {"d":"CPU","ms":160,"trip":176,"n":250,"max":0}`, 5.0 results a second.
- Point format: MediaPipe Pose, 33 points, `{ x, y, z, visibility }`, x and y 0..1 of the camera picture, NOT mirrored (his left wrist 15, right wrist 16, shoulders 11 12, elbows 13 14, hips 23 24, knees 25 26, ankles 27 28, nose 0, ears 7 8, index fingers 19 20). The page mirrors: screen x = 1 - x.
- `pl.seen` is true only when points 11 and 12 have visibility of .4 or more; it falls back to false 900 ms after the last good result (worker way: 900 ms + 2 x trip). `pl.pts` is the newest result, also a bad one, or null.
- With `film=1` the time handed to the tracker is the game clock (`clock*1000 + 1e5`), so a rate must be counted on `__n.now`, not on the wall clock.

Existing players (all use `__n.fake`):
| Tool | Page side | What it is |
|---|---|---|
| `test/person.js` | `QA.setPerson({ game: 'up'\|'wave'\|'freeze'\|'energy'\|'any', how: 'good'\|'bad'\|'still'\|'gone', view: 'mid'\|'far'\|'desk'\|'desk2', fps: 18 }, films)`; node: `L.person(P, spec)` | made-up body (up, any) or the tracked films of `tools/n3d/games/lm` through `games/bench_page.js makePlayer`. `QA.away = true` = walks out. `QA.person.fps` = rate |
| `wave3/kid3.js` | `K3.start(spec)`; node: `require('../wave3/robots.cjs').open(name, port, { c: 'nn-wave', size, doll: true })` | 21 children that react to `window.W3`. `doll: true` paints with `qa/doll.js` |
| `freeze3/kid3.js` | `KID3.start(spec, films)`; node: `require('../freeze3/play.cjs').play(kid, { c: 'nn-freeze', size })` | 22 children that react to `window.FZ` |
| `cues/kids.js`, `cues/player.js` | `KIDS.start(...)`, `makePlayer` | the "is he trying" children for t-up, t-wave, t-freeze, t-energy (NOT run in this lane) |
| `qa/doll.js` | `DOLL.paint(g, w, h, points or null, { light, noise, room })` | the drawn child the REAL tracker can find |

YOUR OWN sequence at a chosen rate: `tools/n3d/cues5/feed.js` (new, tested).
```js
// node side, after L.open and L.begin(P, false):
for (const f of ['../qa/doll.js', './feed.js']) await P.p.addScriptTag({ path: path.join(__dirname, f) });
await P.p.evaluate(() => C5.start({ fps: 5, worker: true,                       // 5 results a second, looks like the background tracker
  seq: t => C5.stand(t, { L: .55 + .12 * Math.sin(t * 2.2) }) }));               // t = __n.now; return 33 points or null (nobody)
await P.p.evaluate('QA.run(22)');
await P.p.evaluate('({ seen: __n.pl.seen, pts: __n.pl.pts.length, hz: C5.hz(), camPic: __n.api.camPic })');
```
Measured with it: `--fps 5 --worker` gives 5.0 a second in nn-wave and nn-freeze; `--fps 8` direct gives 8.0; `--fps 20` gives 15 (the engine's own 55 ms gap on a 1/30 s test step; run `QA.run(sec, 1/60)` for more). A new result is made only when one period has passed on the game clock; between results the page gets nothing new, as with a slow tracker. `C5.paint()` repaints the child; `feed.js` sets `QA.person.paint`, so `QA.draw()` paints him before each still. `C5.stand(t, { sw, cx, y, L, R, out })` is a plain standing child (L, R = arm up 0..1).
Limits: no tracker error, no camera delay, no shake unless your `seq` adds it. `ms` and `trip` are numbers you set, not measured.

The REAL tracker on the drawn child: `node tools/n3d/wave3/robots.cjs cooperative --real`, `node tools/n3d/freeze3/play.cjs good --real`. NOT run in this lane. The page's own tracker (engine.js 157 to 160) loads `vision_bundle.mjs` and wasm from cdn.jsdelivr.net; `test/empty.cjs` needs that (see g).

## c. A film
```
# Wave 3 with New Nova, 12 s from second 14, 10 pictures a second, with sound (rebuilt from the page's sound log by wave3/mix3.py, needs numpy + ffmpeg)
SITE_DIR=/dev/shm/cues/site-her FPS=10 node tools/n3d/wave3/film.cjs cooperative /dev/shm/cues/tmp/wave.mp4 384x693 14 26
```
Result here: h264 384x692 (the height is made even), 10 a second, aac, 12.0 s, 0.98 MB, 51 s of wall time. `film.cjs "<player>" <out.mp4> [WxH] [from] [to]`; it writes `out.mp4.txt` (her lines and counted moves with the film seconds). The page name is fixed to `t-wave3`, so New Nova needs `SITE_DIR` from `as-her.py`.
```
node tools/n3d/freeze3/play.cjs good 384x693 --c nn-freeze --film /dev/shm/cues/tmp/fz.mp4 --fps 10 --from 40 --to 50      # verified: h264 384x692 + aac, 10.0 s, 26 s of wall time
node tools/n3d/freeze3/play.cjs good 384x693 --c nn-freeze --shots 42,46,54,70 --dir /dev/shm/cues/tmp/fz                   # verified, 16 s
bash tools/n3d/newgames/films.sh OUT 384x693 10                                                                             # all four New Nova games, NOT VERIFIED
node tools/n3d/cues/film.cjs shy wave 32 78 out.mp4                                                                         # old t-wave, REAL tracker, NOT VERIFIED
```
Without sound: take stills in a loop (`QA.run(1/FPS); QA.draw(); QA.draw(); page.screenshot`) and `ffmpeg -framerate 10 -i f%05d.jpg -pix_fmt yuv420p -vf "crop=trunc(iw/2)*2:trunc(ih/2)*2" out.mp4` (the loop is what film.cjs does; the ffmpeg line was run on 16 stills: h264 384x692, 16 pictures). Sharper films: `DPR=2 NODE_OPTIONS="--require $PWD/tools/n3d/newgames/sharp-film.cjs"` (NOT VERIFIED).

## d. A slow processor
```js
const cdp = await P.ctx.newCDPSession(P.p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });   // back: rate 1
```
Verified with `node tools/n3d/cues5/lab.cjs nn-freeze --fps 20 --worker --sec 50 --throttle 4`: 50 game seconds took 30.6 s instead of 6.3 s. On the test clock the game itself does not get slower, only the wall time; cost must be measured per `step()`:
```
node tools/n3d/newgames/speed.cjs      # nn-wave, t-wave3, nn-freeze, t-freeze, nn-up, t-up, nn-energy, t-energy: ms of page work for one picture at rate 4, 384x693, draw calls, triangles
node tools/n3d/wave3/speed.cjs         # Wave 3 per part (hello, wrist, all, play), limit 40 ms for the slowest tenth; NOT run here
```
Result of newgames/speed.cjs today: see g. No graphics card here (software drawing), so real pictures a second cannot be measured; the tools leave the drawing out (`__n.renderer.render = () => {}`) and count draw calls.
A slow TRACKER is a different thing: use `C5.start({ fps: 5, worker: true })` (b).

## e. From a body point to screen pixels (his pane)
Two ways in the code today. Both confirmed with a red dot on the drawn child's left wrist (point 15):
![wrist nn-freeze](audit/proof-wrist-nn-freeze.jpg) ![wrist nn-wave](audit/proof-wrist-nn-wave.jpg)

1. Cue kit pages (nn-freeze, nn-up, nn-energy, old t-wave): CONFIRMED. The visible You canvas is `#yc2` when it exists and is shown, else `#yc` (both inside `#you`). `cuekit.js camPaint(g, vid, sx, sy, Wp, Hp, w, h)` sets `g.__cam = { sx, sy, Wp, Hp, w, h }` (source crop in camera pixels, core box w x h = 240 x 320). `split.js fit(cv, g, w, h)` sets `g.__m = { x, y, k, tag }` and `g.setTransform(k, 0, 0, k, x*k, y*k)`.
   core x = `w - (p.x*vw - sx) / Wp * w`, core y = `(p.y*vh - sy) / Hp * h`; canvas pixel = `(core + m) * m.k`; CSS = canvas pixel / canvas size x CSS size + CSS corner.
   Measured in nn-freeze at 384x693: `__cam = {sx:146.9, sy:0, Wp:346.3, Hp:461.7, w:240, h:320}`, `__m = {x:101.8, y:0, k:.866}`, canvas 384x277 pixels shown as 384x430 CSS pixels at top 263 (so the canvas is stretched: always use getBoundingClientRect). Left wrist at CSS (114, 403).
2. nn-wave (Wave 3): the formula with `g.__cam` does NOT apply. `wave3show.js drawYou` paints `#yc` with its own crop `CW` (private) and never calls camPaint; `#yc` has `__m` but no `__cam`. The game gives the place itself: `__n.api.game.SH.his(i)` = CSS pixels of point i, in his half, and beside her in PLAY (`W3.duo`), or null when he is not seen for .4 s. Also `SH.hisJ(j, side)` (j 0 wrist, 1 elbow, 2 shoulder), `SH.half()` = his half `{x, y, w, h}`.

Tested snippet (this is `C5.px` of feed.js; it is what the two pictures prove):
```js
function hisPx(i) {                                     // CSS pixel [x, y] of his body point i, or null
  const n = __n, k = n.pl.pts, v = n.api.vid, G = n.api.game;
  if (G && G.SH && G.SH.his) return G.SH.his(i);        // Wave 3
  if (!k || !k[i] || !v) return null;
  const y2 = document.getElementById('yc2'), cv = y2 && y2.style.display !== 'none' ? y2 : document.getElementById('yc');
  const g = cv && cv.getContext('2d'), c = g && g.__cam, m = g && g.__m || { x: 0, y: 0, k: 1 }; if (!c) return null;
  const r = cv.getBoundingClientRect(), x = c.w - (k[i].x * v.videoWidth - c.sx) / c.Wp * c.w, y = (k[i].y * v.videoHeight - c.sy) / c.Hp * c.h;
  return [r.left + (x + m.x) * m.k / cv.width * r.width, r.top + (y + m.y) * m.k / cv.height * r.height];
}
hisPx(15)   // nn-freeze: [113.8, 399.4] · nn-wave: [68.4, 515.6]
```
The same sums are already in the repo: `isokit.js toScr`, `mods/try.js place`, `test/page.js boxes`, `mods/freeze3.js points` (core units only).
In an add-on use `API.pl`, `API.vid`, `API.game` instead of `__n`. In nn-wave the add-on must draw on its own full-screen canvas (like `#w3c`, z-index 2), because `#you` is hidden in PLAY (`body.w3duo`).
rio-up and t-magic: NOT VERIFIED (rio-up has its own canvas `#rc`; `API.game.EY` exists, no `SH`).

## f. Her joints on the screen, and lights on her
Projection (verified in nn-wave and nn-freeze, cyan dots on her joints):
![her joints nn-freeze](audit/proof-her-joints-nn-freeze.jpg) ![her joints nn-wave](audit/proof-her-joints-nn-wave.jpg)
```js
const vp = window.__vp || { w: innerWidth, h: innerHeight };       // her pane in CSS pixels, it changes with the phase (measured: nn-freeze 384x416 in the hold, his pane began at y 263 in the dance; nn-wave 384x347)
const at = bone => { const v = API.B[bone].getWorldPosition(new API.T.Vector3()).project(API.cam); return [(v.x + 1) / 2 * vp.w, (1 - v.y) / 2 * vp.h]; };
```
Run it after the engine has updated the pose of this picture (an add-on's `after(dt)`), as `wave3show.js scr()` and `isokit.js herPt()` do. Wave 3 also gives `API.game.SH.her(j, side)` (j 0 wrist, 1 elbow, 2 shoulder) in CSS pixels.
Bone names in `API.B` of the New Nova model (`nova-real.glb`), read from the running page: `Hips Spine Spine1 Spine2 Neck Head LeftEye RightEye Pony1..Pony4 LeftShoulder LeftArm LeftForeArm LeftHand RightShoulder RightArm RightForeArm RightHand LeftUpLeg LeftLeg LeftFoot LeftToeBase RightUpLeg RightLeg RightFoot RightToeBase` + fingers `Left/RightHand Index|Middle|Ring|Pinky|Thumb 1..3`. There is NO `HeadTop_End` (today's Nova has it).
| Joint | Bone (origin of the bone) |
|---|---|
| wrist | `LeftHand` / `RightHand` |
| elbow | `LeftForeArm` / `RightForeArm` |
| shoulder | `LeftArm` / `RightArm` (Wave 3 moves it 10% toward the elbow: "the round of the shoulder, not the collar") |
| hips | `Hips` |
| knees | `LeftLeg` / `RightLeg` |
| head | `Head` (neck joint; top of the head = Head + `CFG.fit.top` (.26 for New Nova) upward) |
Mirror: his RIGHT arm (points 12, 14, 16, right of the screen) is her LEFT arm. Wave 3: `W3.first = 1` = his right arm = `BN[1]` = her `Left*` bones.

3D bands on her bones: `cuekit.js makeNovaCues(X, o)`.
- `X` needs `{ B, scene, cam, CFG }` (the API object has them). It returns `null` when a bone of a spot is missing (then show a red banner, as `mods/cues.js` does).
- `o.spots` = `[{ p: 'part name', bone, to (next bone, or null), r (radius in her hips-to-head lengths), along (0..1 between bone and to), flip, top, reach, tilt }]`, `o.parts` = the part names, `o.hands: true` = the six standard parts with wrists, `o.light: 0` = no extra lamps, `o.rate`, `o.calm`, `o.top`.
- It returns `{ update, where, band, glow, ring, lamps }`. Every picture: `kit.update(S)` with `S = { t, b, parts, rings, done, cue, hit, near, dim, rise, unseen, calm, aura }` (header of cuekit.js). `kit.where('part')` = world place of a part.
- Callers: `mods/cues.js` line 27 `makeNovaCues(API, { hands: true, light: 0 })`, line 203 `kit.update(S)`; `uppulse.js` `makeNovaCues(X, W.cue)`; old `wave.js` `makeNovaCues(Object.create(X, { B: { value: B2 } }), { ...SP2, light: 0, rate: 26, calm })` with its own spots.
- `wave3show.js` does NOT use the kit: it draws 2D glows on `#w3c` at projected bones. In nn-freeze the kit is made (`cues` add-on) but the page key `"cues": {"lights": 0}` leaves the lights to `freeze3.js`. So neither of the two New Nova games shows a cue-kit band on her today.
- VERIFIED from outside the game code: `node tools/n3d/cues5/kit.cjs nn-wave` imports `live/cuekit.js` in the running page, calls `makeNovaCues(__n.api, { hands: true, light: 0 })` and `kit.update(S)` after every step with `S.parts = ['hands','shoulders','knees']`, `S.rings = ['hands']`, `S.cue = true`. Gold bands and closing rings stand on her wrists, bands on her shoulders (small, half under the jacket), no console error: ![kit on her](audit/proof-kit-on-her.jpg). The kit adds its meshes to `API.scene` and there is no remove call in what it returns, so make it once.

## g. Tests that must stay green, and today's numbers BEFORE any change
Env as in 0. Test clock, so the time is wall time on 2 cores with other jobs running.
| Command | What | Today | Time |
|---|---|---|---|
| `node tools/n3d/wave3/robots.cjs --size 384x693` | Wave 3 (t-wave3), 21 pretend children | 21 of 21 pass | 1 min 55 s |
| `SITE_DIR=/dev/shm/cues/site-her node tools/n3d/wave3/robots.cjs --size 384x693` | the same with New Nova (= nn-wave) | 21 of 21 pass | 2 min 51 s |
| `for k in clueless good late statue never sitting two leaves gone next silent shy sway walk shaky slowphone nobody; do SITE_DIR=/dev/shm/cues/site-her node tools/n3d/freeze3/play.cjs $k 384x693 --c t-freeze3; done` | Freeze 3 with New Nova, 17 children | 17 of 17 games end, no two voices, no red banner, no console error. Holds: clueless `mmmGmsmG`, good `GGGGGGGG` gold medal, late `ssssssms`, statue `iiiiiiii`, never `mmmmmmmm`, sitting `GGGGGGGG`, two `GGGGGGGm`, leaves `GGGGGGGG`, gone `-`, next `--------`, silent, shy, walk, shaky, slowphone `GGGGGGGG`, sway `iiiiiiii`, nobody: ends after 81.7 s, no medal. Layout notes that are there BEFORE any change: "Play again / Play another game over the player" in 15 of 17, "face over cst" (her face under the state badge) in 3, "AGAIN over the player" in 2, "NEXT over the player" in 1 | 7 min 17 s |
| `node tools/n3d/test/all.cjs --quick` | every old game page at 390x844 (t-up, t-wave, t-freeze, t-energy, home, live pages, lessons, door, chat) | NOT FINISHED: stopped by hand after 34 min with 56 of 82 cases done (other jobs ran beside it): 52 pass, 4 fail. The 4 fails are there BEFORE any change and none is on nn-wave or nn-freeze: `iso t-wave` (two people: AGAIN button over the player), `start t-up` twice and `talk t-up` (all: the count dots `udots` on his face). All t-freeze, t-energy, t-wave, t-up play cases passed. Not reached: the REAL tracker robots, NEXT pressed, hidden tab, old live pages, test link, log | over 34 min here (the README says 15 min alone for the full run) |
| `OUT=/dev/shm/cues/base/empty node tools/n3d/test/empty.cjs nn-wave nn-freeze` | empty room, REAL tracker, real clock, needs jsdelivr | 0 of 2, CANNOT BE JUDGED HERE: the tracker files from cdn.jsdelivr.net fail in the test browser with `net::ERR_CERT_AUTHORITY_INVALID`, "the camera did not come on", body seen 0%. Not worked around | 4 min 16 s |
| `node tools/n3d/newgames/speed.cjs` | page work per picture at processor rate 4 | middle / slowest tenth, ms: nn-wave 4.1 / 9.8 · t-wave3 2.5 / 8.5 · nn-freeze 5.2 / 13.5 · t-freeze .6 / 6.8 · nn-up 6.6 / 13.6 · t-up 3.5 / 9.0 · nn-energy 6.6 / 12.3 · t-energy 1.2 / 8.0. It printed draw calls 0 and triangles 0 for all (the drawing is switched off in the tool), so those two numbers say nothing | 1 min 10 s |
| `node tools/n3d/wave3/robots.cjs cooperative --size 384x693` | one child, a quick look after a change | PASS | 9 s |
Not run (no time): `wave3/faults.cjs both`, `wave3/hello.cjs`, `wave3/live3.cjs`, `freeze3/prove3.cjs` (24 players), `freeze3/rt.cjs`, `ui/audit.cjs` (screen audit), `all.cjs` without `--quick` (about 15 min alone, 230 cases in `--list`), `newgames/all.sh`.
`play.cjs` prints no PASS word. Its exit code is 1 when the game did not end, two voices spoke, a red banner stood, or the console had an error. Read the line: `GGGGGGGG` = eight gold holds, `s` silver, `m` melted, `i` ice star (still, never danced), `-` skipped.
A new add-on is judged by these too: `QA.boxes()` + `QA.covers()` (nothing on her face, no control under a sign, nothing on "the player" = his head to feet in his pane), `QA.banners()`, `QA.overlaps()` (two voices).

## h. What a game tells an add-on today (no game code changed)
Ways in: `API.game` (the game object of engine pages: Wave 3, rio-up, old wave, Up Groove), window objects (`W3`, `FZ`, `ENERGY`, `RUP`, `ISO`, `CUES2`, `TRY`), events through `API.on(name, fn)`.

Events counted over one whole game of a good pretend child (`node tools/n3d/cues5/events.cjs wave|freeze`):
| Event | nn-wave | nn-freeze | Payload (first one seen) |
|---|---|---|---|
| `step` | 8 | 8 | `{id:'hello', i:0, of:8}` · Freeze `{id:'freeze 1', i:0, of:8}` |
| `stepdone` | 3 | 8 | `{id:'wrist'}` |
| `lift` | 12 | 9 | Wave `{part:'wrist', grade:'good', n:1}`, in PLAY `{part, grade:'perfect', n}` · Freeze `{part:'freeze', grade:'perfect', n:0}` |
| `streak` | 9 | 8 | `{n:1}` |
| `cue` | 0 | 8 | Freeze `{part:'hips', parts:[], at: clock of the stop, mode:'freeze'}` |
| `freeze` | 0 | 9 | `{i:0, try:true}` |
| `near`, `miss`, `trying`, `tried`, `lost`, `found`, `still` | 0 | 0 | not fired by these two games (the `try` add-on is not on these pages; `API.trying` is undefined) |
| `sign` | 36 | 0 | `{t:'HI RAFI!'}` every time the Wave sign changes |
| `turn` | 36 | 27 | `{who:'me'\|'you'}` |
| `snd` | 55 | 44 | `{n:'s-1', g:.4}` every game sound |
| `say` | 26 | 16 | `{n:'w3_hi', t:'Hi!', d:.63}` |
| `side` | 1 | 0 | `{side:'right', by:'arm'}` |
| `w3` | 23 | 0 | `{k:'step', id}` = every note of the Wave log (`wave3.js note()`) |
| `win` | 1 | 1 | `{}` |

Wave 3 (`window.W3` = `API.game.S`, wave3.js line 13; eyes `API.game.EY` = wave3see.js; pictures `API.game.SH` = wave3show.js):
| Need | Field |
|---|---|
| the step | `W3.step`: `hello place wrist elbow shoulder all play` (+ end); `W3.on` |
| which part is wanted | `W3.j`: 0 wrist, 1 elbow, 2 shoulder, 3 all three, null none. In PLAY: `W3.ball` (`'him'` = his turn, `'her'`), `W3.pass`, `W3.big`, `W3.count` |
| which side | `W3.first`: 1 = his right arm (right of the screen), 0 = his left. Event `side` when it changes |
| his turn or hers | `W3.copy` (1 = she copies him, his turn), `W3.lead` (0..1, over .4 = he does not move, she leads and an arrow stands at his joint), `W3.along`, `W3.paused` (somebody talks) |
| how close he is | `EY.m` = `{ a, active, good, wild, other, any }`: `a` = how much of a clear move the asked joint made in the last .7 s, 1 = clearly over his own shake (`wave3see.js act()`, floors `FLOOR`), `active = a > 1`, `good` = seconds of good moving, the part ends at 3.7 s (quick child) or 5 to 8 s. For the wave: `EY.F[side]` = `{ st: 0 rest \| 1 hand moved \| 2 elbow came over, u: 0..3 how far the light is up his arm, n: waves counted, need: 'arm'\|'elbow'\|'shoulder' what was missing, tries, at }` |
| what the camera sees | `EY.place(W3.near)` = `{ ok, why: 'nobody'\|'close'\|'arm'\|'side', arms }`, `EY.seen(side)`, `EY.sw` (shoulder width, part of the picture height x A), `EY.pts`, `EY.lastT` |
| counted | `W3.made` (waves), `W3.good[part]`, `W3.praiseAt`; event `lift` |
| near, level | `W3.near` (plays close), `W3.duo` (he stands beside her), `W3.level`, `W3.fast` |
| screen places | `SH.his(i)`, `SH.hisJ(j, side)`, `SH.her(j, side)`, `SH.half()`, `SH.sign(text, 'me'\|'you'\|'mid', colour)` (the game's one sign; an add-on should not call it) |
Old names in the task text: `S.step`, `S.first`, `S.copy` are these `W3.*` fields. `API.game.st.task` is null in Wave 3 (`st` has only `out, outT, bounce, bounceT, slope, slopeT, lv, first, task, nearK`).

Freeze 3 (`window.FZ`, mods/freeze3.js; it is an add-on, so `API.game` is null on this page):
| Need | Field |
|---|---|
| phase | `FZ.phase`: `show` (she shows), `look`, `dance`, `cue` (4 beats before the stop: GET READY, ring closes), `hold`, `result`, `end`, `''`; `FZ.on`, `FZ.round` (1..8), `FZ.of` |
| the clock | `API.beat()` and `FZ.cutB` (beat of the stop), `FZ.cueAt`, `FZ.cutAt`, `FZ.holdT0`, `FZ.holdDur` (2.81 s, last one 5.63 s) |
| wanted part | none: the whole body. `FZ.fig` = the figure on the card (star, bear, flamingo, frog), never judged |
| how close | dance: `FZ.dancedS` (seconds over the bar), `FZ.danced` (true = a star is possible). Hold: `FZ.judge` (= freeze-judge.js `J`; `J.st.joint` = movement per joint, `J.st.thr.move` = the bar; freeze3.js line 199), `FZ.hold` |
| result | `FZ.res`: `star` (gold), `almost` (silver), `notyet` (melted), `still` (ice star), `nodance`, `skip`; `FZ.resT`; `FZ.stars`, `FZ.silvers`, `FZ.streak`, `FZ.fire` (3 in a row), `FZ.holds[]`, `FZ.medal` |
| not seen | `FZ.lost`, `FZ.lostT`; the help signs come from `mods/cues.js`: `window.CUES2.why` (`finger nobody dark close far desk` or ''), `CUES2.phase`, `API.dark()` |
Events: `cue` (4 beats before), `freeze` (the stop), `lift {part:'freeze', grade}` (gold or silver), `step`, `stepdone`, `streak`.

Other pages (read in the code, NOT run with a listener): `mods/try.js asked()` lines 54 to 60 is the one place that already turns every game's state into `{ id, part, side, mine }`: Freeze from `FZ.phase`, Energy from `ENERGY.lv`, Up Groove from `API.game.st.task` (`t.parts`, `st.leadParts`, `st.jam`), old Wave from `st.task` (`kind: 'joint'|'row'`, `t.i`, `t.side`) and `st.act`. `API.trying` = `{ still, idle, recent, now, S }` exists only on pages with the `try` add-on (t-up, t-energy, t-wave). Short lesson (t-up, t-wave with `iso`): `window.ISO` = `{ part, turn: 'me'|'you'|'both', bar, hits, fill, cur }`, event `iso {k: 'part'|'hit'|'no try'|'end'}`. rio-up: `window.RUP` = `{ step, j, copy, lead, near, good, hits, level, dance }`, `API.game.EY`.

What is missing for a shared add-on, found while testing:
- No common "closeness 0..1" field. Wave 3 has `EY.m.a` and `EY.F[s].u`, Freeze has the judge's joint numbers, Energy its meter. The add-on needs one small adapter per game.
- Freeze and Energy have no `API.game`; they are reached through window objects only.
- `near` and `miss` are not fired by Wave 3 or Freeze 3.
- Wave 3's camera crop is private; only `SH.his()` gives places. In PLAY he is a 3D plate beside her, so a light for him must be drawn on a full-screen canvas.

## i. A tested start: the add-on and the page c=cues-lab (without touching public/)
```
bash tools/n3d/cues5/skeleton/try.sh 20        # 20 game seconds, a still to audit/proof-cues-lab.jpg
```
`try.sh 50 out.jpg nn-freeze` makes the lab page from another base page; run with nn-freeze too: add-on loaded after `nnfeet`, green ring on his left wrist at (71, 396) through `g.__cam`, white ring on her right hand, 5.0 results a second, no error (`audit/proof-cues-lab-freeze.jpg`).
It copies the site to `/dev/shm/cues/site-lab`, adds `live/mods/cueslab.js` (from `skeleton/cueslab.js`) and `live/cues-lab.json`, and plays it with `SITE_DIR`. Output today:
`mods: [room, pals, alive, move, door, chat, start, live, ends, nn, life, nnfeet, cueslab]`, `want: {j: 0, side: 0, mine: true, close: .66}`, her wrist at (106, 226), his wrist at (67, 502), 5.0 tracker results a second counted by the add-on itself.
![cues-lab](audit/proof-cues-lab.jpg)  white ring = the add-on on HER wanted joint, green ring = the add-on on HIS wanted joint (bigger with `EY.m.a`), blue rings and thread = the game's own.
What it proves:
- Add-on contract (`live/mods/README.md`): `export async function make(API)` returns `{ before(dt), after(dt), draw(renderer, cam) }`. Bones are final in `after`. Never throw at load; a missing thing = a red banner.
- Page json: `{"as": "t-wave3", ..., "mods+": [...], "mods-": [...]}`. `as` is followed ONE step only (engine.js line 13: it reads the named json and does not look for an `as` inside it). So `cues-lab.json` must name the game page itself (`t-wave3`, `t-freeze`) and carry the New Nova keys of `nn-wave.json`; `{"as": "nn-wave", "mods+": ["cueslab"]}` was tried: the page gets ready, then the first step throws `TypeError: steps is not iterable` (engine.js line 280). `"set": {"a.b": value}` changes one nested key. An add-on listed last runs after `nnfeet`.
- A page that should switch the game (wave or freeze) inside one lab page: NOT VERIFIED; today one json = one game.
- The add-on counts the tracker rate itself: `pl.pts` is a new array for every result. `API.camPic` exists only for the background tracker. `API.perf.trip` was 0 in film mode.
- `API.youDraw` (set by `freeze3.js`, called by `mods/cues.js` while it paints the You canvas, in core units 240 x 320 with `g.__m` already set) is the hook Freeze uses to draw inside his picture. Only one owner at a time; a shared add-on should draw on its own canvas instead. Its call signature was read, NOT run.
