# QA, 27 Dec 2026 evening: safety (`play.html`) and light effects (`fx.js`). Second agent, nothing taken on trust.
All runs: robot browser with software graphics on a shared computer, 390x844. It proves behaviour and counts, **not** a real phone's speed. Branch `lane/nn2-ready`.

## A. Safety and commercial readiness: PASS for testers with a grown-up present. NOT ready to sell (see READY.md).
| Check on `play.html?c=t-up` | Result |
|---|---|
| Old tests re-run: `guard.cjs` 57 of 57, `voice-gate` all, `pins.cjs --cdn` 12 of 12 files equal | pass (after pointing the tests at `play.html`; they still opened `live.html`) |
| My own test `play.cjs`: 39 of 39 | pass |
| Tap "Play with my camera" shows the grown-up gate; card fits the screen (14,123 to 376,721) | pass, still `play_2_gate` |
| "No camera": getUserMedia calls = 0, game not started, start screen back | pass, `play_3_declined` |
| "Yes" after the sum: 1 camera call `{video, audio:false}`, game runs, "You" box on | pass, `play_5_playing_camera` |
| Cap: break screen came 7.2 s after a 6 s test cap; page setting is 15 min play, 10 min break; taps do not skip it | pass, `play_8_break` |
| Hidden tab: clock stands still, sound `running -> suspended`, camera `live -> ended`; back card; a tap brings all back | pass, `play_6_back_card` |
| Missing sound (404): red banner with the file name. Missing add-on and missing character at load: red banner | pass, `play_9`, `play_10`, `play_11` |
| Old pages nova, uppulse, wave, creature, greeter on `live.html`: load, start, 20 s of play, no error | pass 5 of 5 (`pages_old.json`) |
| Hashes: real load over the internet from cdn.jsdelivr.net, camera on: 7 three.js files + the tracker module passed their hashes, game ran | pass, `play_12_real_cdn` |
| One hash changed on purpose: page refuses to start, red banner | pass, `play_13_wrong_hash` |
| Every request, camera on (91) and a full robot game of 129 s to "done" (87): all GET with no body; hosts: our site and cdn.jsdelivr.net; 0 sockets, peer links, recorders, beacons | pass, lists in `network_t-up_camera.json`, `network_t-up_robot_game.json` |

Defects found and fixed
1. The ready tests tested the wrong page (`live.html`, which no longer has the boot script or hashes). Now `play.html` by default.
2. The grown-up card said only the yes date and minutes are kept. The friends add-on also keeps which friends were found (`nova.friends.v1`). Card text fixed on the four pages; test added.
3. READY.md: it said "ask ElevenLabs for a yes". Their privacy policy (19 Dec 2026, s.10) forbids any under-18 voice outright. It also named `live.html?c=safe2` as the safe page and gave old request counts. Rewritten, 60 lines.
Legal claims checked on the web today: COPPA dates (in force 23 June 2025, comply by 22 Apr 2026: Federal Register), $53,088 a violation (Finnegan), voice exception and proof-of-parent list (16 CFR 312.5, Cornell): all correct as written. ElevenLabs: corrected as above.

Still weak
- The gate is a sum (13 × 3, 16 × 6). A 10 year old solves it. It is not proof of a parent.
- English only. No real phone. Old `live.html` pages have no gate. The break card says "1 minute" for short times (rounding).
- The tracker's loader .js and .wasm come from the library host without a hash (cannot carry one). Fix = host them ourselves.
- With a wrong hash the banner shows but the button stays on "Loading Nova…" for ever. The "You" box sits on top of the small credit line.

## B. Light effects `fx.js` on t-up and t-wave: PASS after 3 fixes.
Stills: `fx/sheet_t-up_1..8.jpg`, `fx/sheet_t-wave_1..7.jpg` (each moment WITH | WITHOUT | face crops), from a real robot game (t-up reached 32 in a row; t-wave only 7, so 8 and 16 were fired by hand there).
| Check | t-up | t-wave |
|---|---|---|
| Face: mean change inside her face box (0 to 255), beat / lift / streak 4, 8, 16 / step done / win | 2.9 / 1.5 / 2.3, 3.6, 9.4 / 2.3 / 10.4 | 2.5 / 2.5 / 2.6, 5.6, 6.9 / 1.1 / 6.6 |
| Face points made much brighter | 0 to 0.9% | 0 to 0.1% |
| Win washed out? nearly-white share of the picture, without -> with | 10.2 -> 9.4%, later 2.0 -> 2.9% | 2.9 -> 4.5% |
| "You" box, buttons, speech bubble | never covered (they are page elements above the 3D picture; seen in every still) | same |
| Cost at level 0, same moment, without -> with: draw calls, triangles | 22 -> 24, 247,122 -> 247,474 | 35 -> 37, 349,700 -> 350,038 |
| Cost at level 2 | 19 -> 20, 155,469 -> 155,627 | 29 -> 30, 248,359 -> 248,485 |
| 300 `step()` calls (game moves, no drawing), without -> with, level 0 / level 2 | 45 -> 54 ms / 80 -> 64 ms | 486 -> 563 ms / 441 -> 560 ms |
| 43 strange events (no data, no part, unknown part, n = 1e15, text for numbers, speed 0 or negative) | 0 throws, 0 bad numbers | same |
| 200 lifts in 5 s | 311 of 400 sprites at most, 0 throws | same |
| 2,000 pictures (every tenth really drawn): geometries, textures | 23 -> 23, 21 -> 21 | 32 -> 32, 19 -> 19 |
t-freeze (4,000 pictures): 22 -> 22, 20 -> 20. t-energy: 22 -> 22, 20 -> 20. One step up of 5 and 4 happens once, when the friend first comes on stage; flat after.
So the add-on costs 2 draw calls, about 350 triangles and under 0.4 ms a picture here: inside the budget (4 calls, 2 ms). The level 2 time on t-up shows the noise of this machine.

Defects found and fixed (all in `fx.js`, pages without fx unchanged)
1. Face guard too small on old Nova: it was sized by her shoulders (0.135 m, she has a big head), so paper and sparks crossed her chin and cheeks. Now sized by her head. Shoulder pop: face change 18.6 -> 12.0. Before/after: `fx/cmp_guard_t-up.jpg`.
2. The ENGINE's own star sparkles (at "16 IN A ROW" and the win) flew over her eyes, on the old pages too. On pages with fx they now fade near her face (one line added to the sparkle material; engine untouched). Seen in `sheet_t-up_4.jpg`: top crop clean, bottom crop (without) has stars on the eyes.
3. A part named `toString` or `constructor` reached the object's own machinery (caught, logged a warning). Now only real names count.

Why 245,000 triangles? Not the add-ons. Old Nova (`nova.glb`) is 129,760 triangles, and 114,450 of them are drawn a second time for her floor shadow. The old page `live.html?c=nova` draws the same 244,748. The "112,000" figure is the NEW girl (`nova2`: 56,000 x 2 = 112,546).
Cut made: her head and hair no longer go into the shadow pass (`look.headShadow: false` on the four pages). Their shadow never shows in the picture (checked at 8 moments on each page: only noise changed). 245,000 -> 222,000, draw calls 21 -> 18.

Still weak
- 222,000 triangles is still heavy for a cheap phone; t-wave with the furry "you" animal draws 350,000. The real cut is a lighter model. The engine itself drops the shadow on slow phones (level 2: 130,000 on t-up).
- Speed was not measured on a phone. The times above come from a busy shared computer.
- Streaks of 8 and 16 on t-wave and the hand-fired shots were made on a standing pose, not in play.
- The big word ("91 LIFTS!") sits over her raised hands at the win. That is the game's own text, not the effects.
