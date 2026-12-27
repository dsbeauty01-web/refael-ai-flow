# Fix lane, night of 27 Dec 2026: what changed and how to check it
One command: `NODE_PATH=/opt/npm-tools/node_modules node tools/n3d/test/all.cjs` (README next to it). Before this lane: 43 of 115 pass. Numbers after: see the lane report.

## The rules that are new
- ONE MOUTH (engine `say(name, priority, extra)`). A new line waits for the line before it; `say()` gives back wait + length. Priority 2 ("Freeze!") fades the old line out
  in about .1 s. Priority 0 (a remark, a chat answer) speaks only into a free mouth; a game line waits for its last 1.5 s or fades it out. `{free: true}` = a sign: only into a free
  mouth, and then nothing cuts it. `shh()` = fade now and forget what waits (AGAIN / NEXT call it). Events: `say {n, t, d, by}`, `saycut {n, at}`.
  Chat answers (`mods/chat.js`), signs (`mods/cues.js`, `uppulse.js`) and Wave's desk lines go through it; nobody starts a sound of her voice by hand any more.
- TRUTH. `really(sec)` in the engine = how much the player really moved (points surely inside the picture, in shoulder widths; a swaying stander .57 to .75, dancers 1.57 to 1.80; bar 1).
  No remark, no "I got it", no "we made that up together" under the bar. Freeze (`"freeze": {dance, fdance, fmax}`): a held freeze counts only after real dancing in the 5 s before it;
  held without dancing = no praise, no point, the kind lines `f_dance1/2`. Camera on and nobody seen: `hello2` instead of "I can see you", wait, "Come closer", wait, go on.
  Show steps can carry `"if": "seen|unseen|score|noscore"`, `"until": "seen"`, and `"say": {"nobody": line}`.
- NO CAMERA (refused, missing, or not wanted): every game says how the finger plays (shown and spoken): Up Groove dance-along (as before), Wave `w_finger` (slide = the wave),
  Freeze `u_sFingerF` (slide = dance, finger still = freeze: a real judged game), Energy `u_sFingerE` (slide = fills). She never says "come closer" or talks about arms without a camera.
- HIDDEN TAB / LOCKED PHONE (engine, always on unless the page lists `guard`): clock, music and voice stop, the camera is let go; back = camera again, READY? GO!, events `pause`, `resume`.
- START: the first step of the page clock could be negative (-0.59 s measured) and blew up every spring for 1 to 3 s. Now never below zero.
- WAVE (`"wave": {"nudge": {}, "fair": {"quitAll": 5}, "fingerSay": "w_finger"}`): "Your turn" when she starts to wait, a re-invite after 7.5 s of her silence, a gold frame on the
  You box while it is the child's turn, a kind goodbye after 5 passed-over steps.
- LAYOUT (`mods/chat.js`): `fitSay()` (bubble above the badge row on a phone, between row and You box on a wide screen), `--cb` (big word under the row), `place()` (the open chat is a
  strip above the You box or, in a close-up, under the row; bottom left on a wide screen). Big words stand in the free left column on a wide screen. Short phones (under 640 px high):
  compact top and the whole room in the picture.
- DOOR to GAME: one tap at most; no tap when the browser lets sound start (the page before saved "camera or finger" for 20 s).

## Tools
- `test/mouth.cjs` NEXT pressed every 1.6 s: no two lines together. `test/finger.cjs` a pretend finger (slide, hold, slow, none; `REFUSED=1` = camera asked and refused).
- `test/start.cjs` records every picture the browser really presents during loading. `test/scale.cjs hidden` the hidden-tab check in real time.
- `fix/voice.py` the six new lines in her voice (free local pipeline, Whisper read-back of every line; set `TMPDIR` to a folder with room, or the mouth-shape tool crashes).
