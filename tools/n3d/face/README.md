# FACE: the faces of New Nova and Rio (lane n44, 31 Dec 2026)

Pages: `play.html?c=nova-star` and `c=rio-star`; the state before this job: add `&v=old`.
Scores of every round: `SCORES.md`. Rules: project doc `claude/SKILL-character-face-acting.md`. Goal 9 is NOT reached (see SCORES.md).

## The face is a script, never a hand edited model
```
python3 apply.py nova BASE/nova-film.glb public/n3d/puppet/nova-film.glb
python3 apply.py rio  BASE/rio-star.glb  public/n3d/puppet/rio-star.glb
```
1 second a model. BASE = the model as the hair / body / light lane built it (lane n43 for Nova, n39 for Rio), WITHOUT this face. The written model carries a mark (`extras.face`); apply.py refuses a model that already has it, so the face is never put on twice. After a new base model: run the line again, look at `sheet.cjs`, publish.
`rio-film.glb` (his game, lane n39) is NOT changed by this job; the same line works on it when the game lane wants the face.
Needs: node with @gltf-transform/core, extensions, meshoptimizer (a `node_modules` folder above this one), python3 with numpy and scipy.

| File | What |
|---|---|
| `io.mjs` | reads a packed model into raw arrays in metres (rest pose) and packs base points, normals and all shapes back |
| `sculpt.py` | the clay tools: grab along the skin (so the upper lip does not pull the lower one), puff, relax the surface (takes out bags and folds), whole-lid bands pinned at the eye corners, old shapes as clay with a mask, brows and lashes ride on the skin, normals for every shape |
| `chars.py` | the faces themselves: base repairs and every shape of Rio and Nova as strokes. Every old shape name stays (games write to them) |
| `apply.py` | read, sculpt, write |
| `sheet.cjs CFG POSES.json OUT.jpg [views] [width]` | any poses through the real page paint, front and 3/4 |
| `take.cjs`, `srv.cjs` | stills and films of a live page (from ../novastar, own work folder) |
| `judge.py N` | the judge's pictures of round N: old and new under the letters A and B |

## Shapes
New on both: `laugh`, `wow`, `grit` (oops), `mouthSide` (thinking), `eyeHappyLeft/Right` (laughing eye). Rebuilt: `mouthSmileLeft/Right`, `smileOpen`, `cheekSquint*`, `eyeSquint*` (clean lower lid), `eyeWide*`, `eyeBlink*`; Rio also `smile`, `smirk`, brows outer; Nova also all brows (x1.55: her brows are paint on the skin).
Base: Rio under the eyes and mouth corners relaxed, eyes a little more open, upper teeth as an arc that tapers into the corners. Nova: upper lid rests on the iris, lower lid a little higher, start of a smile, tooth row bent back into the corners.
Speed: nothing new is active at rest; the acting file never drives two whole mouths at full. Size: nova-film.glb 3.24 MB, rio-star.glb 3.47 MB (limit 4). Triangles are not changed by this job.

## Acting: `public/n3d/live/life.js` version 2 (before: `life-old.js`)
Whole mouths never add up; lower lid rises with the smile and lets go in a blink; lids part at once and land softly; sticky lids on slow blinks; a fast blink BEFORE the wide eyes of a surprise; anticipation before big acts; lips two film frames before the sound, M B P held two frames; moving holds; thinking looks away with the eyes; Rio's small smile keeps his lips closed; a running act is let go when the next starts. New acts: `laugh`, `oops` (`LIFE.tell('oops')`). On a model without the new shapes the file behaves as before, with the new timing.

## Traps paid for
- A lid moved from one centre point makes a tent. Move the whole lid edge as a band that is pinned at both eye corners.
- Raising the base lower lid makes the old blink overshoot: the closed eye pinches and hides the lashes. The blink shape must take the base change back.
- Strokes near the lash line make the lashes jagged (they ride on the nearest skin points). Stay 1 cm away or leave them out.
- The old whole-face smiles of Rio carried the folds round his eyes. Keep only their lower face (mask by height) and build the eye area new.
- A narrow cheek lift leaves a pouch beside the mouth. Wide and soft.
- An act with a fixed length was never let go by the next act: two whole faces added up (mouth through the chin).
- A judge picture with a camera locked to the head hides all head acting, and "looks away" looks like "looks at me".
Credits that stay on screen: Spring Rig (CC-BY) Blender Foundation | studio.blender.org (changed by us); Snow Rig (CC) Blender Foundation | studio.blender.org.
