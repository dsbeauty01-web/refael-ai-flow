# NOVA-WRAP, stage HEAD (lane n56, 1 Jan 2027)

New Nova's OWN head meshes wrapped onto the generated Tripo head. Same points, same order, same UVs, joints and weights, all 44 shape names on Face and FaceParts. No triangle changes.

```
. /dev/shm/nw/env.sh
python3 tools/n3d/novawrap/head/apply.py IN.glb OUT.glb        # 2 s from the cache in this folder
REFIT=1 python3 tools/n3d/novawrap/head/apply.py IN.glb OUT.glb   # the whole fit again, about 2 minutes (needs /dev/shm/nw/raw/nova-face-tripo.glb and /dev/shm/nw/align.json)
```
IN = `public/n3d/puppet/nova-film.glb` or the output of the hair stage (tried on both). The script refuses clearly: a file without Face / FaceParts / Neck / Eyes, without the 44 shapes, a model that already has this head, a Face that is not the face the cache was made for, a `skin_color` picture that other meshes use.
Knobs (environment): `SMILE_FULL=1` keeps the old travel of smileOpen (default 0.67 = the smile of the picture), `NOSKIN=1` leaves the old picture, fit: `SMILE`, `SKULL`, `TEETH_DY`, bake: `TONE` (0 = Tripo colours as painted, 1 = lifted to the brightness of the old picture; default 0.8), `FRECK`, `Q`.

The page must load the model under a name that holds `film` or `star` (for example `nova-film-wrap.glb`): `mods/star.js` picks the eyeball radius 0.0238 by that name. Under the name `nova-wrap.glb` the lids lie on a ball a third too big.

## Files
| File | What |
|---|---|
| `../align.json` | THE shared alignment: `x_her = s * R @ x_tripo + t`, s = 0.2322. Made by `align1.py` (157 landmark pairs above the mouth: pitch) then `align3.py` (eye openings of the Tripo head onto her eye bones: size, place, roll, yaw; her eyeball touches the Tripo eye surface) |
| `apply.py` | the stage: read, build, write. Runs the fit steps first when the cache is missing or `REFIT=1` |
| `raw.py` | step 0: her model and the raw Tripo head as plain arrays in the work folder |
| `prep.py` | step 1: Tripo head in her space, a class for every point by colour and place (skin, hair, cloth, eyeball, inside of the mouth, lashes), eye opening outlines, landmarks |
| `fit.py` | step 2: her face WITH 0.67 smileOpen (= the Tripo expression, solved from mouth width, lip gap, lip height, nose to chin) onto the Tripo skin: 265 landmark pairs + the two lid edges, one smooth warp of space, then 16 rounds of closest points with stiffness 40 down to 0.6 |
| `rest.py` | step 3: the rest face = fit minus the carried smile; where the smile moves the skin only the broad shape is kept; lips come from the smooth warp alone (they still meet); left and right made equal; teeth place. Writes the cache `wrap.npz` |
| `bake.py` | step 4: Tripo colours onto her Face UVs (2048), fill where Tripo shows no skin, her own freckles on top, tone lift, neck tone. Writes `skin.webp` |
| `build.py` | every array of the model from the cache: all shapes carried (turned and scaled with the skin, one turn and size for each lid region), blink closure, lashes, teeth and tongue, neck, normals |
| `io.mjs` | packed model <-> plain arrays (from lane n44's face/io.mjs; new: points go back through each point's own skin matrix, a mesh that grew out of its squeezed box keeps plain number points, picture swap with a check who uses it) |
| `sculpt.py` | copy of lane n44's face/sculpt.py (the skin as a net) |
| `shape.py`, `rast.py`, `common.py`, `her.py`, `lm.py` | shared maths, a numpy picture maker (no browser), loaders, the landmark model (MediaPipe face landmarker, free, from storage.googleapis.com/mediapipe-models into `$W/head/mp/`) |
| `measure.py`, `look.py`, `over.py` | error map and numbers, clay pictures of the fit stages, overlay of her head and the Tripo head |
| `sheet.py`, `shot.cjs` | poses through the REAL page paint; `shot.cjs` = ../take.cjs plus `cam.eyes: [yaw, pitch]` (where the eyes look) |
| `wrap.npz` (231 KB), `skin.webp` (59 KB) | the cache: her fitted rest skin, the new smile, the baked face picture. Her own mesh and UVs only; no Tripo geometry or Tripo picture is in the repo |
| `proof-*.jpg`, `fit-error.jpg`, `align-overlay.jpg` | pictures |

## Numbers
- Triangles unchanged (Face 18,638, FaceParts 1,695, Eyes 1,500, Neck 360). File 3.24 -> 3.38 MB (+0.13 MB: Face points as plain numbers + the picture 49 -> 59 KB).
- Fit error (distance of her skin to the Tripo skin, skin points only, 6,504 of 9,437 points): the fit itself mean 0.34 mm, 95 % under 2.1 mm. The model (rest + smileOpen at full, left = right): mean 1.19 mm, 95 % under 3.3 mm. Rest face above the mouth: mean 1.34, 95 % under 4.7 mm (the Tripo face is not the same left and right: 3.4 mm mean difference; and the lids are fitted to her eyeball, not to the Tripo lids).
- Face against today: chin 13 mm lower (eye to chin 78 -> 91 mm), nose tip 9 mm further out, cheeks 3 mm narrower each side. Under the hair her own skull stays within about 5 mm.
- Eyes: Tripo eye opening 31.8 / 33.5 mm wide, 21.1 / 21.6 mm high (left / right). Her lid edge today 36.7 x 24.8, new 32.6 x 23.5. Tripo iris 21.4 mm across, hers 22.0 mm (0.462 x 2 x 23.8): 3 % apart, no paint change needed.
- The Tripo eyeballs are smaller and more curved than hers (best ball 17 to 20 mm radius against 23.8): her eyeball would come through the skin beside the eye, so the skin is kept 0.7 mm outside her ball there (a soft bulge, 49 points).

## Traps paid for
- A module script (`io.mjs`) does not read NODE_PATH: apply.py copies it into the work folder and links `node_modules` there.
- The Neck hangs on several joints: one matrix for the whole mesh is 2 cm wrong. Every point goes back through its own matrix.
- The new face is bigger than the squeezed box of the Face mesh: points outside were clipped. They are now written as plain numbers.
- Eyeball colour classes need the picture, not single points: the upper lid throws a shade on the white. The opening is the hull of white + green.
- The Tripo lashes are spikes of their own. As targets they crumple the tight rings of her lid edge, as colours they smear brown under the eye. They are a class of their own and never used.
- Her lid edge is 7 rings within 1.5 mm. It goes as one stiff piece with the edge, and gets no closest-point pull.
- Turn and size of the skin from one ring of neighbours is noise at the lids. It is taken from about 4 mm round a point, and as ONE value for each lid region.
- A lash tip is nearest to the wrong lid. Lashes hang on the lid edge points that MOVE like them in the old blink.
- Taking the smile off the fitted face leaves lumps (her smile is not the Tripo smile). Where the smile moves the skin, only the broad shape goes into the rest face.
- The inside of her mouth is "seen" through the open smile and snapped onto the chin. Points never seen at rest get no target.
- Teeth placed by the skin round the mouth sat too high. They keep their place behind the middle of the lip line.
- Neck and ankles read one tiny colour patch in the corner of the skin picture (uv .992, .99).
- A shell call cut off after 2 minutes also killed the page server started in it (start it with setsid).

## Weak spots (seen in the pictures)
- smileOpen at full is a modest open smile; the upper teeth show as a thin band, less than in the picture. Her tooth row is small and sits high (lane n44 said the same). `laugh` shows the teeth well.
- jawOpen / aa: the inside of the lower lip is a tall pink slab with two small specks.
- eyeHappy: lashes break in the middle of the closed line. Half blink: the lid edge is a little uneven at the inner corner. Blink 3/4: the outer lashes make a dark wedge.
- A thin gap can show at the inner eye corner in a 3/4 view.
- Skin is a little darker and more orange than the target picture, with a strong blush. The freckles are her OLD freckles laid over (the Tripo paint has none).
- Brows are paint: the brow shapes move the Tripo brow paint, folds show on the forehead at full.
- Ears and the skin behind the hairline are only partly seen on the Tripo head (hair): there the colour is filled from the skin around.
- Rest face is left = right by choice; the Tripo face had a crooked smile and is rolled 1.2 degrees against its own middle plane under this alignment.

## Round 2 (lead's four points, same day)
- Lower face: one smooth squeeze of space below the nose in `rest.py` (`CHIN`, default eye to chin 82 mm; factor 0.86). Eye to chin at rest 91 -> 82.5 mm (today 78.1). Lips stay closed, under-chin, neck top, teeth and tongue get the same squeeze. The drop went into smileOpen: at full the chin is 12.8 mm lower than at rest (95.3 mm, the Tripo open smile).
- Eyes: the Tripo opening outline is scaled 1.14 wide and 1.10 high round its middle before the lid edges are fitted (`EYEW`, `EYEH` in `fit.py`); no closest-point pull within 10 mm of the lid edge (`RIM`). Lid edge now 37.2 x 26.0 mm (today 36.7 x 24.8, round 1: 32.6 x 23.5). Blink gap after the fix 0.00 mm.
- Smile: (a) the crooked smile was the left = right step: closed lips touch, so a lower lip point borrowed from the upper lip. The mirror now also asks "moves alike with the jaw" (`shape.mirror_i`). (b) smileOpen = her own 0.67 smile carried + the broad Tripo extra, and round the mouth only what hangs on the jaw takes the extra drop (the upper lip stays, or the whole mouth slides down the face). (c) the upper tooth row (every mouth part the jaw does not move, 225 points) is 1.12 wider and 1.30 higher, ends 3 mm under the lip line at rest (behind the lower lip, as before) and is let down 3.4 mm in smileOpen; lower teeth and tongue go down 4 mm with the jaw. Tooth places live in the cache (`tb`, `tsm`).
- Skin: measured on the page against the target picture crop (`proof-tone.jpg`, script in the work folder): forehead 0.98 / 0.97 / 0.96, blush 1.02 / 1.05 / 1.03, chin 1.02 / 0.97 / 0.98 (page / target, R G B). Blush: 30 % of the extra red taken out (`BLUSH`), freckles at 0.8 (`FRECK`). Within 4 mm of the lid edge no Tripo colour is taken.
- life.js / real.js usual smile (show smile 0.6) = mouthSmileLeft about 0.7, mouthSmileRight about 0.65, cheekSquint 0.3; it does NOT use smileOpen. Tested as "usual smile" on the sheets.
- Fit error now: fit itself mean 0.33 mm (95 % under 2.1), rest + smileOpen mean 1.15 (95 % under 3.1), rest above the mouth mean 1.04 (95 % under 3.5).
- New traps: a comment at the end of a one-line statement swallowed the tooth code (again); tooth row placed by ALL its points sat 4 mm too high (the back teeth hang lower than the front ones): place it by the front teeth; teeth moved as one stiff piece left the squeezed mouth bag.
- Still weak: the teeth beyond 1 cm from the middle are dimmed beige by the mouth paint in `live/novastar.js` (numbers .0150 / .0290 on local x, made for the old narrow smile); with the row filling the narrower mouth more of it is dim. Not edited (not this lane's file); widening those two numbers would make the whole arc white. Lower lashes read as a brown hatch under the outer eye corner. eyeHappy lashes break in the middle. Brows up folds the forehead. The chin travels 13 mm between rest and full smileOpen.
Credit that stays on the page: Spring Rig (CC-BY) Blender Foundation | studio.blender.org (changed by us).
