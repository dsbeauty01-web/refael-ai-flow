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
Other tools: `rest.cjs` (a character's bones at rest from its page), `proxy.py` (fit against tracker, seconds), `requa.sh` (numbers again after a change of qa.py, no filming), `sheets.py` (stills for the outside judge), `live.cjs` (the page as a visitor gets it).
Needs: python with mediapipe, onnxruntime, jax, opencv, scipy; models in `$MODELS` (heavy.task, hand.task, face.task from Google's model store; rtmw3d.onnx = RTMW3D-x from the Hugging Face hub); node with playwright; three@0.188 in `$NPM`.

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
