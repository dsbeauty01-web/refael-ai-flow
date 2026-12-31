# REPORT BUGS, 31 Dec 2026 (lane n46): three faults on the live Nova pages

Job BUGS, branch `lane/n46-bugs` of refael-ai-flow, merged into `main` (commit `ec57db2`), published with main `233d74a`. Cost 0. One run, no helper agent.
Proof (films and pictures, the fake camera only, no person): `tools/n3d/bugs/proof/` in the repo.

## Short
| Bug | State | Where |
|---|---|---|
| 1 TRUTH: Rio played the whole game and added six song layers with nobody there | **Fixed and live.** Checked on the live site with the fake camera after the publish | `public/n3d/live/rioup.js`, one line in `engine.js` |
| 2 Wrong name and character while loading (Rio pages, nova-star) | **Fixed and live** | `public/n3d/play.html`, one expression in `engine.js`, two new pictures |
| 3 Wall of text ("Grown-up check", 90 words) before the game | **Already fixed by SCREEN (n41)** before this run. Checked live, nothing changed by me | none |

## Bug 1: the cause
It was a **timer**, not the tracker.
- The real tracker saw **no body** in Chrome's moving green pattern: "seen" 0 % of 92 s on the live Rio page before the fix; after the publish not one result with body points in any of the nine games (sampled four times a second, 55 to 76 s each).
- In `rioup.js` the placing step ended after 6 s, or at once on "Play right here", and switched to "near" play. In near play three rules let the game run without a player:
  1. a part's TOGETHER step never checked whether anybody was there;
  2. when nobody was seen for 8 s the rule "he goes on by himself" switched near play on;
  3. in the dance the song grew **by the clock** when nobody was seen: one layer every 5.3 counts (3.1 s), with the signs "+ DRUMS" to "+ FULL SONG". That is the "every 3 seconds" the product manager saw.
- The report sentence "the song grows with every bounce the camera saw" was true only for a player in the picture.

### What Rio does now with the camera on and nobody in the picture
- He says hello, asks to step back, then the sign STEP IN stays and he waits. He invites three times, 15 s apart ("Hey, where did you go? Step back into the picture!", "I'd come over, but I live in this screen!"). After the third wait he ends quietly: no line of praise, no sign, no high five, and the button "Play again" is there (55 s on the live site).
- No part is shown to an empty room, the dance does not start, no song layer opens. In the dance a layer needs a bounce or a move the camera counted while he is seen.
- Somebody who steps in is greeted ("There you are!" or "Hey, you're back!") and the game goes on where it stood. Somebody who comes close (only the face in the picture) plays right there with the top half.
- "Next" still skips a wait (nobody is stuck). Finger play (no camera at all) is unchanged: there he leads and the song grows by the clock, and nothing is praised.
- Numbers: 15 s between invitations and three invitations are the nudge rule of novapython/CLAUDE.md ("silent 15s, 3 nudges, graceful goodbye"). The first invitation after "Play right here" comes after 5 s: [CLI-FILL], so it does not follow "Step back" too fast.

### A second truth hole found on the way (Freeze)
On the live t-freeze and nn-freeze pages the game held "player seen" for 22 s and 8 s of an empty picture, with no body points at all. Cause: the tap on the start button counts as finger play and sets "seen"; on pages that open the camera before the tracker is loaded nothing cleared it. Nothing was praised in those seconds, but the state was false. Fix: one line in `engine.js` `look()`: no tracker yet = nobody seen. After the fix 0 % on both pages, live.

### The same law in the other games (live site, fake camera, before and after)
| Page | Before (14:20 to 14:50 UTC) | After the publish |
|---|---|---|
| rio-up | FAIL: 6 layers added, 6 signs | PASS: waits, invites, ends at 55 s |
| t-up, nn-up | pass: no praise, she says she cannot see him and shows the lesson | pass |
| t-wave3, nn-wave | pass: sign STEP IN, "nobody" line, ends | pass |
| t-freeze, nn-freeze | FAIL: "seen" for 24 % and 8 % of the time without a body | PASS: 0 % |
| t-energy | pass | pass |
| nn-energy | pass | pass |

After the publish: 9 of 9 pass on the live site with the pattern. The empty room film was run on this checkout only, not on the live site.

This checkout, before the publish: all nine games pass with the pattern (9 of 9) and with the empty room film (9 of 9).
**The empty room film is drawn, not filmed:** ffmpeg makes a room with a swinging lamp, a running television picture and camera noise. No real empty room film was to be had in this run. The tracker found no body in it in any game.

### New test: "empty room with a moving picture"
`tools/n3d/test/empty.cjs`: the real tracker, the real clock, Chromium's fake camera (pattern or the drawn room), also against the published site (`--live`). It fails when a line claims to have seen the player, when anything is counted, added or won, when a sign praises, or when the picture counts as a body for more than 3 % of the time. It taps "Play right here" when a game offers it.
In the test list: `tools/n3d/test/all.cjs` has 18 new cases (nine games, pattern and room) in the full run, and the readme names them. They need the internet for the tracker; `EMPTY=0` leaves them out. They are not in `--quick`.

## Bug 2: what was still true, and the fix
Live at 14:20 UTC: c=rio-up, c=rio-star and c=nova-star all showed the old Nova picture and "Loading Nova…"; on the Rio pages the name changed to "Loading Rio… 100%" after 2.1 to 2.4 s, when Rio's add-on had loaded.
Fix, smallest way:
- `play.html`: the small script that already gave New Nova her own first picture now knows three groups by the page name: Rio pages (`rio-…`, `magic-demo-rio`) get Rio's picture and the name "Rio" on the button from the first picture on; `nova-star` and `magic-demo-nn` get New Nova's picture like `nn-…` and `nova-real`. It sets `window.WHO`.
- `engine.js`: the percent text reads `window.WHO` instead of the fixed word "Nova" (one expression).
- New: `public/n3d/puppet/rio-hello-p.webp` and `rio-hello-w.webp` (38 and 50 kB), made from his own page by `tools/n3d/test/poster.cjs`.
Live after the publish (`tools/n3d/test/first.cjs`): rio-up, rio-star, rio-head show Rio and "Loading Rio…" from the first text on; nova-star shows New Nova.
Left: all Rio pages share one picture (his whole body from rio-up). On rio-star and rio-head the live picture is a close-up, so the picture changes size when he arrives. With "reduce motion" every page shows the empty room, as before.

## Bug 3: checked, nothing to do
SCREEN (n41) made families start without the live voice add-ons (page key `fam`, commit 528b43b3). Live at 14:20 to 14:50 UTC, after "Play with my camera": t-wave3, t-freeze, nn-wave, nn-up, nn-freeze and nn-energy start at once (hello, or the name question). No "Grown-up check" card, no microphone question. Picture in the proof folder.

## Files of other lanes that I changed
| File | Lane | Lines |
|---|---|---|
| `public/n3d/live/rioup.js` | n33 / n39 Rio | the waiting rule (`lost`), a new helper `empty`, one check at the start of place, part, all and dance, the dance's growth rule, the ending for nobody |
| `public/n3d/live/engine.js` | shared | 2 places: the loading text, and `look()` |
| `public/n3d/play.html` | shared (MAGIC, SCREEN) | the first-picture script, one small script after the button |
| `tools/n3d/test/all.cjs`, `README.md` | QA | the new cases, two readme lines |

## Tests
- Rio's 13 pretend players (`riohd/play.cjs`): every game ends, 0 errors. Cooperative, small, shy, slow camera, leaver, clueless: song grows to level 6 as before. Still, swaying, face only, Next-tapper: level 0, no praise. Nobody there: ends with "nobody", level 0.
- `all.cjs --quick` (82 cases): 78 pass after one case that had crashed for lack of memory in the test machine was run again alone and passed (Energy, statue, real tracker).
- **4 cases fail, and they are not from this job:** "iso t-wave" (button AGAIN over the player) and two "start t-up" cases (dots on his face) fail the same way on main without my changes (run side by side); "talk t-up" fails with the same fault (dots on his face) and was not run on main. They are layout faults; PLAN-SCREEN names the first one.
- Not run: the laptop size of all.cjs, the 18 new cases inside all.cjs itself (they were run directly, see above), Rio's `whole.cjs`.
- Not tested: a real phone, a real camera, a real empty room, a real child.

## Publish
Normal push to main (`461d345..ec57db2`, no force). Another lane (n48 intro) pushed on top before Lovable synced; Lovable showed `233d74a` as latest, which holds my commit. Deployed, published commit `233d74a`. The changed files on the live site are the same as in main, byte for byte (play.html has the host's badge added, as always). The fake camera check ran again on the live site: table above. Nothing had to be put back.

## Open, for the owner or the next lane
1. Rio's own lines for the empty room would be warmer than "where did you go" at the very start (nobody had been there yet). A new line needs his free voice (Kokoro), not built here.
2. Nova's games with nobody there go on showing the lesson (t-up, t-energy) and end without praise. The law holds (nothing claimed), but "waits and invites" is built only for Rio. QUESTION for the product manager: the same waiting rule for Nova's games?
3. A close-up first picture for rio-star and rio-head.
