# READY lane: safety add-on, tests, safety headers, live-voice plan (27 Dec 2026)

**Update, same evening:** the guarded page is now `play.html` (boot script + integrity hashes); `live.html` is the old page, untouched. The tests open `play.html` by default (`PAGE=live.html` for the old one, `PORT` default 8993). New: `node play.cjs` = the published page `t-up` at 390x844 (gate, cap, hidden tab, red banners, real load from the library host, every request of a full robot game). Where the text below says `live.html`, read `play.html`.

Owner summary: `tools/n3d/READY.md`. Rules and sources: `RULES.md` (this folder).

## What was added
| File | What it is |
|---|---|
| `public/n3d/live/mods/guard.js` | The safety add-on. A page turns it on with `"mods": ["guard", ...]`. **List it first.** |
| `public/n3d/live/mods/guard-boot.js` | Loaded by `live.html` on every page. While a page loads, a failure shows a red banner instead of "Loading Nova…" for ever. Silent after load unless the page lists the guard. |
| `public/n3d/live/safe2.json` | groove2 + the guard: `live.html?c=safe2` |
| `public/n3d/live.html` | 3 changes: loads `guard-boot.js`; the import map now carries the hash of each outside file; the start button's text size rule was broken (`font: 800 24px/1 inherit` is not valid, so the text was 13 px) and now is 24 px bold as written. |
| `tools/n3d/ready/*.cjs` | Tests (below). `voice-gate/` = the small server for live voice, with a test. |

## Guard settings (page json, all optional)
`"guard": { "capMin": 15, "restMin": 10, "moreMin": 5, "askDays": 30, "voice": false, "voiceNote": "", "policy": "", "text": { } }`
- `capMin` minutes of play, then a break of `restMin`. The break waits for the end of the round, at most one minute. A grown-up can add `moreMin`. QUESTION: 15 and 10 are my choice (the brief says sessions of about 5 minutes); the owner decides.
- `askDays`: how long the grown-up's yes is remembered on the phone. 0 = ask on every visit.
- `voice: true` changes the camera card's third line to "Live voice is a separate question". `voiceNote` replaces the third line of the voice card; put the true keeping rule there once it is set (for example "Recordings are not saved.").
- `text`: any line of the add-on can be replaced here, so Hebrew needs no code.
- Address bar, tests only: `gcap`, `grest` (minutes). They can only shorten.
- For other add-ons: `window.NovaGuard.ask('voice')` gives a promise of true or false; `NovaGuard.ok(kind)`, `NovaGuard.banner(text)`, `NovaGuard.paused()`, `NovaGuard.on('pause' | 'resume', fn)`. Any call to the browser's camera or microphone goes through the gate by itself, whoever makes it.

## Tests (one browser per case; the safety headers are sent with the page in every test)
```
cd tools/n3d/ready
node pages.cjs now        # nova uppulse wave creature greeter nova2 groove2 wave2 safe2 ping-test: load, start, 20 s of play, one still each
node guard.cjs            # 8 cases: decline accept denied voice cap more errors others (or name some: node guard.cjs accept cap)
node pins.cjs             # live.html pins = local npm copies;  --cdn compares with the library host;  --headers prints the header set;  --list sizes
node voice-gate/test.mjs  # the live-voice server against a pretend voice service
```
Stills: `/dev/shm/out/ready/shots/`. Results: `/dev/shm/out/ready/guard.json`, `pages_now.json`, `network_*.json`.
Needs `/dev/shm/t/package` (three 0.188.0) and `/dev/shm/ready-node/package` (`npm pack @mediapipe/tasks-vision@0.10.14`, unpacked); set `THREE_DIR`, `MP_DIR` otherwise.
Busy machine note: the browser is sometimes killed for memory when five lanes test at once (the kernel log shows it). The tests then run the case again, up to 5 times. The camera case runs the tracker on the processor (`cpu=1`) for the same reason.
Film mode note: the browser draws nothing by itself there, so CSS animations stand still and Playwright's own waiting is slow. The tests read the page directly. A card of the guard never fades in for this reason.

## What leaves the phone today (measured, `network_groove2_camera.json`, `network_safe2_camera.json`)
- Camera on, real MediaPipe tracker, fake camera picture: 83 to 84 requests, all GET with no body; hosts: our site and `cdn.jsdelivr.net` (10 files). No WebSocket, no peer link, no recorder, no beacon.
- The outside host does see the phone's network address when it serves the files. Hosting the files ourselves ends that.
- Not measured: a real phone, and what Lovable or GitHub log on their side.

## Safety headers (proposal, proven on all pages)
Not written into `live.html` as a meta tag: Playwright's `waitForFunction` runs `eval` in the page and the policy blocks it, so every robot tool of every lane would stop. The tests send the same policy as real headers instead. `node pins.cjs --headers` prints the current set:
```
Content-Security-Policy: default-src 'self'; script-src 'self' https://cdn.jsdelivr.net 'wasm-unsafe-eval' 'sha256-<hash of the import map>'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' data: blob: https://cdn.jsdelivr.net; worker-src 'self' blob:; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'
Permissions-Policy: camera=(self), microphone=(self), geolocation=(), payment=(), usb=(), bluetooth=(), display-capture=()
Referrer-Policy: no-referrer
X-Content-Type-Options: nosniff
Cross-Origin-Opener-Policy: same-origin
Strict-Transport-Security: max-age=31536000; includeSubDomains
```
- After self-hosting, drop `https://cdn.jsdelivr.net` from both lists.
- Live voice (brain add-on) will need, in `connect-src`: `wss://api.elevenlabs.io` and the address of the voice-gate server. Its microphone worklet is built from a blob; either add `blob:` to `script-src` (weaker) or ship the worklet as a file (better). Not tested here.
- If the site shows the game inside a frame, the frame needs `allow="camera; microphone"` and `frame-ancestors` must name the site.
- GitHub Pages cannot send headers. Cloudflare Pages and Netlify take a `_headers` file. Lovable: not checked.

## Pinned outside files, and the self-hosting list
| Package | Files | Bytes | Zipped |
|---|---|---|---|
| three@0.188.0 (MIT) | `build/three.module.js`, `build/three.core.js`, `examples/jsm/loaders/GLTFLoader.js`, `utils/BufferGeometryUtils.js`, `utils/SkeletonUtils.js`, `libs/meshopt_decoder.module.js`, `environments/RoomEnvironment.js` | 2,382,968 | 479,874 |
| @mediapipe/tasks-vision@0.10.14 (Apache-2.0) | `vision_bundle.mjs`, `wasm/vision_wasm_internal.js`, `wasm/vision_wasm_internal.wasm` | 9,770,682 | 2,968,438 |
| same, for phones without fast maths | `wasm/vision_wasm_nosimd_internal.js`, `.wasm` | 9,503,982 | 2,925,314 |
- The 8 code files have a hash in the import map (`node pins.cjs --list`). The browser refuses a changed file (tested). The `.wasm` files and the loader script cannot carry a hash this way; self-hosting covers them.
- Other lanes' extra three.js add-ons load without a hash until someone adds them to `PKG` in `pins.cjs` and runs `node pins.cjs --write`.

## Live voice: the safe set-up (design; reference code in `voice-gate/`, not deployed, never run against the real service)
1. The page never holds a key or a public agent id. It asks our small server: `POST /voice/start { device }`.
2. The server (`voice-gate/worker.js`, one small file): only our sites may ask; 3 talks per phone per day; 12 per home network; a daily minute budget for everyone (the money cap); an off switch; then it fetches a signed address from ElevenLabs (good for 15 minutes to start) and passes it on. It stores counters only, under salted hashes, for 2 days.
3. Honest limit: the site check stops other websites, not a person with a script; the limits and the budget stop the script.
4. ElevenLabs agent settings (owner, in his account): sign-in required for the agent (signed addresses, no public id); sound saving off; text of talks kept the shortest time allowed, or zero retention mode if his plan has it; longest talk 5 minutes; opt out of training; pay-as-you-go extra minutes off, so the plan itself is the hard money cap (QUESTION: check the name of that switch).
5. In the game: the guard's voice card first; then the brain add-on opens the microphone. On a hidden tab the guard lets the microphone go and tells listeners (`NovaGuard.on('pause')`); the brain must end its talk there.
6. Cost: server on a free plan of Cloudflare Workers or the existing Supabase project (QUESTION: check today's free limits). Voice: about $0.08 a minute on the listed plans plus the AI model. 100 children, 5 minutes a day: about 15,000 minutes, about $1,200 a month. The default budget in the code (300 minutes a day) caps a day at about $24.

## Notes for the merge
- Put `"guard"` first in `mods` on every page children can reach.
- The brain add-on has its own grown-up card and remembers the yes itself. With the guard on the page, set its `consent: false` (the guard's voice card already stood in front of the microphone), or let it call `NovaGuard.ask('voice')`.
- The guard wraps `renderer.setAnimationLoop` (to stop the game), `navigator.mediaDevices.getUserMedia`, `window.fetch` (to see failed files) and `window.open`. A lost 3D picture: the guard rebuilds the room light; an add-on with its own render targets must rebuild them itself.
- Known gaps: no real phone tested; English only; the grown-up check is a sum, not proof of a parent; `begin(true)` called from code (not from the button) after a "no" starts finger play (still no camera call).
