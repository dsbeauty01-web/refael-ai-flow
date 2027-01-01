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
