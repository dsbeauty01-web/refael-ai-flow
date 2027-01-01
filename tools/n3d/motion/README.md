# MOTION (lane n49, 31 Dec 2026): a filmed person's movement onto New Nova and Rio, measured

Test pages (linked nowhere, in no game): `play.html?c=motion-nova`, `play.html?c=motion-rio`. Buttons = the six transferred clips.
Plan, score definition and research: project docs `claude/PLAN-MOTION.md`, `claude/SKILL-video-to-3d-motion.md`, `claude/REPORT-MOTION-2026-12-31.md`; `RESEARCH.md` here.
No source film is in this repo. Credits that stay on the pages: Spring Rig (CC-BY) and Snow Rig (CC) Blender Foundation | studio.blender.org.

## One command: film in, checked clip out
```
W=/dev/shm/m/w ./clip.sh nova "hype:Hype groove:Groove" r9      # films: $W/src/hype.mp4 ...; result: public/n3d/live/motion/nova.bin + .json and the QA in $QA/r9/
```
| Step | File | What |
|---|---|---|
| 1 | `track.py all` | MediaPipe Pose heavy, RTMW3D-x (133 points, RED first), MediaPipe Hands, face |
| 2 | `fit.py` | the character's own skeleton fitted to all pictures at once; smoothness price keeps edges (`EDGE`) |
| 3 | `retarget.py` | own limb lengths; hips keep the film's path (`ROOTK=0`, `ROOTW`); standing feet nailed, travelling feet lifted; elbows and wrists lie in the picture where the film's lie from the shoulder, in arm lengths (`W2D`); hands kept out of head and body at their true size (`FACE`); fingers per finger from the picture (`FOPEN`, `FSPAN`); nothing enlarged (`PURE=1`) |
| 4 | `pack.py` | rows of 109 numbers at the film's rate, int16: about 5 KB a second, 4 zipped |
| 5 | `round.sh` = `qa.cjs` + `qa.py` + `sum.py` | the character on its real page, from the film's fitted camera (`CAMS`), picture by picture; the same tracker on film and character; table, side by side film, score |
Round 6 (1 Jan 2027) added: `all.sh TAG CHAR "clip:Label .."` (fit, retarget, pack, `mkcams.py` = the film's camera for the QA from the fit, then `round.sh`; `W=` work folder, `REDO=fit|ret`, `PACKONLY=1`), `ceiling.sh "clips"` (the film against itself seen a second time: 97.7 of 100 on the six clips, so the tracker's own repeat error is about 2 points).
Set-up that was missing here before: the clips are the FIRST 192 pictures (8 s) of each film (`ffmpeg -i film.mp4 -frames:v 192 -an -c:v libx264 -crf 12 $W/src/NAME.mp4`); RTMW3D-x = `https://huggingface.co/Soykaf/RTMW3D-x/resolve/main/onnx/rtmw3d-x_8xb64_cocktail14-384x288-b0a0eab7_20240626.onnx` saved as `$MODELS/rtmw3d.onnx`; Google's three `.task` files from `storage.googleapis.com/mediapipe-models/` (pose_landmarker_heavy, hand_landmarker, face_landmarker, float16/latest). Python 3.12 venv: mediapipe, onnxruntime, jax[cpu], opencv-python-headless, scipy.
Switches added: fit `YAWDP` (1 = body turn from shoulder width plus depth by a path search; 0 = old), `YAWP`, `HEADLIM`, `TRUNKS`, `AWS` (less smoothing: no gain on the page, left at 1); retarget `SPLIT`, `SPLITV` (a foot on the floor whose toes move 3 cm or more in the picture slides instead of being nailed), `HEADK` (hand height between shoulder and nose as in the film: no gain, left at 0); QA `CONTACT=0` gives the foot slide measure of 31 Dec.
Other tools: `rest.cjs` (a character's bones at rest from its page), `proxy.py` (fit against tracker, seconds), `requa.sh` (numbers again after a change of qa.py, no filming), `sheets.py` (stills for the outside judge), `live.cjs` (the page as a visitor gets it).
Needs: python with mediapipe, onnxruntime, jax, opencv, scipy; models in `$MODELS` (heavy.task, hand.task, face.task from Google's model store; rtmw3d.onnx = RTMW3D-x from the Hugging Face hub); node with playwright; three@0.188 in `$NPM`.

## Round 9 (1 Jan 2027, second run): the closed loop
`loop.py CHAR TAG clip ..` reads what the QA of round TAG still saw off between film and filmed character (same tracker on both) and adds it to `$W/CHAR/mo/clip.corr.npz`; `LOOPK=1 REDO=ret ./all.sh NEXTTAG CHAR "clip:Label .."` retargets with it, films and scores again. Three to four turns; stop when the mean no longer rises (Nova: 85.0, 86.8, 87.2, 87.8, 88.1; Rio: 87.7, 89.0, 89.8, 89.3).
```
./all.sh r0 nova "hype:Hype"; for k in 1 2 3; do python3 loop.py nova r$((k-1)) hype; LOOPK=1 REDO=ret ./all.sh r$k nova "hype:Hype"; done
```
What is fed back (only the slow part: median of 5 pictures, then a blur of 2; the film's stops still come from the film's own points): elbows and wrists from the shoulder (arm lengths, or the place on the body when that is nearer), hips against the ankles (this is what bends the knees: the crouch and the landings), each ankle's own share (the stance; a standing foot is moved as one whole stand and stays nailed), heel and toe height (a standing foot keeps its ball, only the heel comes up), nose from the shoulders and shoulders from the hips (a soft price in the solve), fingers per finger. Switches in retarget.py: `LOOPK` (0 = off = round 6), `LOOPH` hips, `LOOPA` ankles, `LOOPZ` most depth a stand may move (0.10 m), `LOOPF` heel and toe, `LOOPT` head and chest, `LOOPW`, `LOOPG` fingers; loop.py: `GAIN` .7, `GS` 2.
Said plainly: the loop makes the character READ like the film to this tracker from this camera. Where the tracker reads the cartoon body wrongly, the loop follows the wrong reading. An outside judge on blind stills saw the gain in the knees (hype, turn) and none in the calm clips.
QA change (weights unchanged, "before" scored again): `SEEN=.75` = a joint's timing is read only from pictures where the tracker sees that joint in film and character (`SEEN=0` = every picture, the ruler until then). Reason: in the full turn the nose is hidden and guessed; two clips whose head turns differ by 1 degree read 0.44 and 2.38 frames.

## The page add-on
`public/n3d/live/mods/motion.js`, listed LAST in a page's `mods`, with `"motion": {"bin": "motion/nova"}`. It uses the body of the page's own add-on (REAL or RIO), so legs come from hips and ankles. `window.MOTION`: `play(name)`, `stop()`, `names`, `t`, `hold`, `speed`, `pure` (true = the row and nothing else; false = the page's breath and look stay on top). `&mbin=motion/other` in the address loads another clip set.

## For the game lanes: one step to adopt a clip
Put `"motion"` LAST in the game page's `"mods"` and add `"motion": {"bin": "motion/nova"}` (or `motion/rio`). Nothing changes until the game calls `MOTION.play('hype')`; `MOTION.stop()` gives the body back. Set `MOTION.pure = false` if the page's own breath and look should stay on top. The rows are the same 109 numbers as `real.bin` and `rio/moves.bin`, so a clip can also be appended to those files by their pack tools. Tried on the two test pages only, not inside a game.

## Traps paid for in this lane
- RTMW3D wants RED first. The older tool gave it BLUE first (skin turned blue): on the character the wrist was read up to 0.3 shoulder widths off. `RGB=0` gives the old way.
- A check that films the character from another camera than the film's misreads feet and ankles: the film looks down on the floor by 10 to 13 degrees.
- Holding the hips softly (weight 30) while nailing the feet hard dragged the hips: the film's sway and its delay between head and hips were lost. Hold the hips on the film's path; the page works the legs out anyway.
- A hand guard that may turn the head makes the head dodge the hands. Give the guard the film's head and trunk as fixed shapes.
- Never put `stop_gradient` into a price that L-BFGS minimises: the line search stops after a step ("ABNORMAL").
- A background job that shares the two cores makes every tracking run three times as long.
- A full turn: the old start for the body's turn took the sign of the depth from RTMW, which flips when the body is side-on. The body went to 43 degrees, jumped to -156 in 4 pictures and unwound backwards. Take how far from the shoulder line's width, which way from MediaPipe's depth and the neighbours (`YAWDP`).
- One long "stand" can hold a step or a slide: nailing it to its middle place loses the stance in depth. But a heel swivel moves the FITTED foot by 8 cm while the toes stay: only split when the toes move in the picture.
- Foot slide must be measured where the foot touches the floor and against the film's own drift. Measured at the toe bone, a heel-up swivel counted as 2.7 cm of slide.
- pack.py writes into public/n3d/live/motion of the checkout: two runs at once for the same character overwrite each other, and `git checkout` of that folder during a run films the old clip.
- Do not snapshot a round by copying files right after its QA ends while the next round is already starting: keep `public/n3d/live/motion/CHAR.bin|json` and `mo/*.corr.npz` per round.
- The first loop version lifted and tilted NAILED feet: 0.6 cm of slide, more lost than won. A standing foot keeps its ball.
- Run to run, the same code gives up to about 1 point of difference per clip (the solver and the film's re-encode). Smaller gains are not gains.
