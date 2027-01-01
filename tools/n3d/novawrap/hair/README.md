# NOVA-WRAP hair: New Nova's hair from the two generated models (lane n56, helper "hair", 1 Jan 2027)

One new hair for New Nova: braid crown, cap and loose face strands from the generated HEAD model, ponytail with its yellow band and end curls from the generated BODY model, joined, reduced, painted into one picture of its own, skinned to her own bones.

## Run
`python3 tools/n3d/novawrap/hair/apply.py IN.glb OUT.glb` (about 4 s, no graphics card). IN = `public/n3d/puppet/nova-film.glb`, the head stage's output, or this stage's own output (it can run again).
Needs `W` (default /dev/shm/nw/) with `npm/node_modules` (@gltf-transform/core, extensions, functions, meshoptimizer), python numpy + scipy, and `../align.json` (the head helper's shared transform; `ALIGN=path` to give another).
Env: `CLEAR=0` no lifting out of her face skin, `TURN=0` tail not turned onto her bones, `TURNMAX=50` degrees.

Page: model name + `"mods": ["real", "star", "film", "wrap", "life"]` ("wrap" after "star" and "film", before "life"; in a game `"mods+": ["nn", "star", "film", "wrap", "life", "nnfeet"]`).
Optional `"wrap": { "shine": 1.6, "swing": 1, "rim": 1.2, "gain": 0.86 }` (the defaults). `?hair=0|1|2` forces a level (film's key, also read by wrap), `?wrap0=1` switches the own paint off.
TRAP for the final page: `mods/star.js` takes the small eyeball only when the model file name contains `star` or `film`. A model named `nova-wrap.glb` gets lids for a ball a third too big. Name it with `film` or `star` in it (I tested as `nova-film-wraphair.glb`), or the lead sets that in a file of the lead's own.

## Files
| File | What |
|---|---|
| `apply.py` | the stage: unpack, place with align.json, turn the tail onto her bone line, lift hair out of her face skin, skirt down to her skin, weights, pack |
| `build.mjs` | removes Hair / Tail / TailMid / TailFar, adds the new hair as three whole levels named Tail / TailMid / TailFar (material `nova_wrapmane`, picture `wraphair_color`, a skin of its own on her 58 bones), packs like novafilm |
| `unpack.mjs`, `g.py` | copies from tools/n3d/novafilm (plain arrays, points through the skin) |
| `data/hair.npz` | the finished reduced joined hair in the head model's space: points, layout, three index lists, labels (cap / loose strand / tail / band), tip value, way along the tail, strand direction |
| `data/hair.webp` | the hair picture, 1024, 140 KB |
| `make/` | the heavy part that reads the raw models (they are NOT in the repo): `run.sh` = 0_dump, a_extract (cut by colour, fit the two heads), b_join (labels), c_levels (reduce, skirt, layout, lower levels), d_bake (picture), e_pack |
| `public/n3d/live/mods/wrap.js` | the page add-on: own small hair program (picture, her lamps from STAR.U, shine along the strand, pink edge, late swing), level fallback |
| `proof/` | pictures |

## How it is made
- Cut: hair = picture colour with hue 298..9 degrees and saturation over .33, the largest connected part (head model: 173,861 triangles in one part; body model: head hair 26,203 and tail 25,730 as two parts, cleanly parted by the yellow band of 1,806). Small islands of other colour inside are filled. Brows and lips fall away as own small parts.
- Fit of the two heads: the body's head (hair without tail, skin near it) onto the head model with scale (45 starts, trimmed). Scale 5.44, mean distance of the best 85 % = 6.3 mm in her size (the two heads are two different generations, they do not agree better).
- Loose strands = hair that has skin between itself and the middle of the skull (a depth picture round the skull), cleaned along the mesh; tip value = way out along the strand / 70 mm.
- Reduce with meshoptimizer (points stay, seams kept), crumbs (parts under 40 triangles or 15 mm) dropped, the ragged cut edge of the cap smoothed along itself, every open edge gets a skirt inwards. Layout by xatlas on the fine level; mid and far are reduced from the fine one with the same layout.
- Picture: every dot looks up the nearest place on the high models and takes the painted colour there. The tail is painted much lighter in the body model: x .74 after a gain from the two head hairs. All hair x^1.32 (measured on the page against her picture). Skin coloured dots at the cut and the skirt are repainted with the nearest hair colour, darker.
- On her: the generated body holds its head tilted, so on her upright head the tail stood out sideways. One turn (50 degrees, the cap) round the middle of the band brings the tail's middle line onto the line of Pony1..Pony4 (79 -> 44 mm rms). The band stays on the cap; band middle to the start of Pony1 = 30 mm; the first 13 % of the tail ride on Head, so nothing tears at the band. Weights: wide soft steps at each bone start.
- Her face: hair that rides on the head is lifted out of her Face mesh as it is in IN (1.2 mm cap, 2.2 mm strands, smoothed), the skirt is laid onto her skin and 1.5 mm into it.

## Numbers
- Triangles: fine 33,899 / mid 12,000 / far 4,510 (points 26,814 / 12,738 / 6,622). Whole model at the finest level 82,717 (nova-film.glb: 89,951), in the file with all levels 99,227.
- Picture 1024 x 1024 webp, 140 KB (smaller than the 250 to 400 KB asked: at 1024 and quality 90 it is not more). No normal picture.
- Model after the stage: 3.60 MB on nova-film.glb (was 3.24), 3.70 MB on the head stage's output (3.38 before).
- Draw calls: one saved (17 -> 16 on the test page): the old Hair + Tail were two draws, the new hair is one. Page numbers at 384x692, triangles with the room: old 90,505 / 76,597 / 72,361, new 83,271 / 61,372 / 53,882 for levels 0 / 1 / 2. The new paint is opaque (the old one used coverage alpha).
- Fit on nova-film.glb: 1,236 hair points lay under her skin (deepest 9.1 mm), lifted. On the head stage's first output (/dev/shm/nw/head/nova-wraphead.glb, 06:26): 589 points, deepest 4.4 mm. Cut edge of the cap above her skin there: forehead and temples 1.2 to 1.6 mm (after lifting), round the ears middle 3.7 mm, most 7.3 mm, nape 7.0 to 7.2 mm; the skirt closes these.

## Traps paid for
- A `#` comment at the end of a one-line Python statement swallows the rest (three times here too).
- `fract()` of a per point number in the swing tears a hair that is ONE skin (the old hair was single locks). The phase must change softly over the hair.
- A material name with `hair` in it is taken by novafilmlook.js for the old hair paint (console error "hair paint has changed"). So the name is `nova_wrapmane`.
- The first pictures after a page load show the tail thrown out by the start; wait 3 to 5 s (`pre`).
- xatlas gives a layout larger than asked (1314) and scales the uv to 0..1; padding gets smaller by that.
- The head stage's Face can carry empty normals: apply.py makes her face normals from her triangles.
- The generated colours are much lighter on the page than her picture (middle 179,61,102 against 131,39,62): measure (make/colstat.py), do not judge by eye.

## Weak spots (seen in my own pictures)
- The tail is one thick skin, not locks: in fast dance moves it stretches wide for a moment (proof/6, top row) and it has no flying hairs. It never stood like a board and did not tear at the band in what I filmed.
- The tail's root is 30 mm behind the start of Pony1 and its line is 44 mm (rms) off the bone line, so it swings round points that are not exactly in it.
- In the dance the tail tips pass near her left shoulder and the jacket collar; I saw no cut in the stills, but I did not measure it.
- Far level (4,510): the tail is blocky and loose strands are ragged when it is forced at close range; at its own distance it reads well.
- Thin light scratch lines on the cap (flying hairs painted by the generator) are still in the picture.
- Seen from behind the hair is dark and flat (her key lamp is in front; the old hair was the same).
- The braid's shine is a guess: strand direction on cap and braid = towards the band, which is wrong across the braid's plaits.
Credit on the page stays: Spring Rig (CC-BY) Blender Foundation | studio.blender.org (changed by us).

---
# ROUND 2 (after the lead's look at phone size): what changed. Where this part and the text above differ, this part is right.

1. **Tail, a full volume.** Measured: the generated tail itself is a flat fan (cross section about 80 to 95 mm wide, 14 to 28 mm thick at 2 sigma, raw and reduced the same): the cut, the turn and the reduction had not flattened it. Now apply.py makes it 1.3 times thicker (`FAT`) and the lock grooves come from a NORMAL picture baked from the full surface (geometry + the generator's own normal picture), written relative to the reduced surface. The paint builds the frame from the screen, so no tangents ride in the model and it follows every bend.
2. **Levels keep the silhouette.** Cap + braid and tail + band are reduced separately, on a copy of the surface in which every bump stands 2.6 times higher over the smoothed surface (`RELIEF`), so plaits and grooves cost more than the smooth cap. The fine layout has 2,300 charts and its seams stop the reducer at 6,400 triangles, so the FAR level is reduced from the joined surface and has a small layout and two 256 pictures of its own (material `nova_wrapmane_far`).
3. **Loose strands are built, not cut out.** The generated strand surfaces are left out (38,848 high triangles with 3 rings at the cut). apply.py builds 9 clean tapered tubes with a point at the tip: two long curls and two short strands in front of the ears, three wisps on the forehead (they end above the brows), two at the nape. They are rooted 3 mm inside the cap, laid 3 to 13 mm over HER skin as it is in IN, and kept at least their radius + 1.5 mm off it. Their colour is a strip in the lowest 60 rows of the picture (tones of the generated strands). To change them: the list `LIST` in apply.py, points in mm (left, up, forward) from the middle between her eyes.
4. **Colour and shine.** A cheap occlusion from the shape of the full surface (grooves x 0.77, ridges x 1.23 at the tenths) is baked into the colour; thin dark flying hairs the generator painted on the cap are softened (they read as dirt); the key lamp, the fill and the shine use the normal picture; a soft lamp from behind and above (uRimC) gives the back of the head a shape. wrap.js defaults now: shine 1.6, rim 1.2, gain 1, bump 1, back 1.
5. **The tail's rest.** The band slides 18 degrees (30 mm) over the cap to the start of Pony1 (12 mm above it). The tail's middle line is bent onto the soft line of Pony1..Pony4 with twist-free frames that start at the band (nothing turns or tears there), `SOFT=9`. At rest it now goes up from the band and falls at her left like today's tail; in the 5 s rest film it does not stand out sideways. `BEND=0` gives the generated shape back.

## Numbers, round 2
- Triangles (cap + braid + tail + band, + strands): fine 30,966 + 1,824..1,872 = about 32,800; middle 11,197 + 590 = about 11,790; far 4,240 + 330 = about 4,570 (the strands' count moves a little with her face).
- Pictures: colour 1024 webp 105 KB, normal 1024 webp 94 KB (quality 80), far colour 256 14 KB, far normal 256 18 KB. Four textures instead of one.
- Model: 3.78 MB on nova-film.glb (was 3.24), 3.91 MB on the lead's nova-film-wrap.glb of 06:56. Running the stage again on its own output adds about 0.02 MB each time (packing again): build the final model once from the chain.
- Whole model at the finest level 81,608 triangles.

## Traps paid for, round 2
- Bending a 9 cm wide tail round the sharp corner of the bone line at Pony2 folds it: the bone line must be smoothed wide (SOFT) and the frames must start at the band.
- A reducer that keeps picture seams cannot go under about a fifth of a layout with 2,300 charts: give the far level its own layout.
- Tube triangles wound inwards are drawn as back faces: dark, lit from the wrong side.
- The test page can live outside the repo: srv.cjs also serves W (/dev/shm/nw/live/NAME.json, /dev/shm/nw/puppet/NAME.glb).

## Weak spots, round 2
- The bent tail is lumpy where the fan was folded round the top of the bone line; from the side it stands tall over the head. It reads as a full ponytail at phone size, in a close-up it looks a little like crumpled cloth.
- The hairline on the forehead is still a dark ragged edge under the braid; the three wisps lie on it but do not hide it. The target has hair sweeping down from the braid there.
- The strands are plain tubes: clean, but thinner and simpler than the target's curls; only the long ones curl.
- Single stills right after a page load still show the tail thrown out; after 3 s it hangs.

---
# ROUND 3 (after the blind judge: new hair 2 / 3 / 3 against today's 5 / 7 / 7). Where this part and the text above differ, this part is right.
- **The tail is one rigid piece again (default).** Bending it onto the bone line made the stiff "flame". Now: the band slides 30 mm over the cap to the start of Pony1, then ONE turn round the band (46 degrees) lays the tail's middle line as near her bone line as a rigid turn can (55 -> 44 mm rms). The generated shape (wavy, end curl) is kept. `BEND=1` gives the bent tail of round 2 back (not advised). The late swing of the tips is back to full.
- **One colour.** The two generated models painted the same hair differently (tail mean 0.62, 0.24, 0.36 against cap 0.47, 0.14, 0.23). The bake now brings the tail's colours to the cap's mean and spread per channel before anything else; both are then deepened less (DEEP 1.2), occlusion 0.8.
- **Less plastic.** wrap.js defaults: shine 1.1, the wide shine band at a third, bump 0.65 (braid less like beads), back lamp 1.3.
- **Hairline.** Two small forehead wisps only; the skirt goes 3 mm into her skin.
- **HYBRID=1** (`HYBRID=1 python3 apply.py IN.glb OUT.glb`): cap, braid, band and strands from the generated head, her OWN tail kept (meshes Tail / TailMid / TailFar, material nova_lk, today's swing, switched by film.js). The new levels are then named Crown / CrownMid / CrownFar and wrap.js switches them after FILM.hairLevel. IN must carry her own tail (nova-film.glb or a head stage output made from it): on a model that already has the generated tail, hybrid removes it, says so, and she has no tail.
- Numbers on nova-film.glb: full 3.77 MB, 81,464 triangles at the finest level, 16 draws. Hybrid 3.89 MB, 90,859 triangles at the finest level (859 over the 90,000 budget: her own tail is 20,286), 17 draws.
- Pictures: proof/r3-1 (today / full / hybrid), proof/r3-2 (dance stills, full on top, hybrid below).

---
# ROUND 4 (blind round 2: new 3 / 5 / 5, today's 5 / 7 / 8; "sculpted clay, not hair")
- **Strands in the paint** (wrap.js, key `"wrap": {"strands": 1}`): like today's hair program, fine strand lines per pixel in three sizes that fade before they flicker. The coordinate across the flow = the point's rest place on the direction across the baked strand direction (`_tan`: along the tail, towards the band on cap and braid). They colour the hair, tilt the normal and break up the shine. No new picture.
- **Soft ends**: tail tip, strand tips and the cut edge of the cap break up into strands (alpha to coverage with smoothing, a ragged cut without); the skirt is not drawn any more (it showed as the hard helmet step).
- **Loose strands** at 0.6 of their thickness (about 1.1 to 2.2 mm), plus fine flyaways: each strand gets one or two thin companions, four more at forehead and temples; 22 tubes, 3,720 / 930 / 642 triangles.
- **Back**: the generated cap stood up to 31 mm off her skull at the back (middle 15 mm): it is drawn in to 9 mm (`HUG`), smoothed. The last fifth of the tail is shrunk towards its start by up to 42 % (`TIP`): the end curl is smaller.
- Numbers on the head stage's newest output: 3.94 MB, 83,492 triangles at the finest level (hair 34,686 / about 12,100 / about 4,900), 16 draws. On nova-film.glb 3.81 MB.
- Not done: today's braid on the generated cap (the reverse hybrid), plait strands painted diagonally on the lobes.
- Pictures: proof/r4-1 (sheet, built on the head stage's output), proof/r4-2 (dance and talk stills).
