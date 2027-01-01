# Rio on the head the owner bought (page `c=rio-wrap-t`, lane n52 run B, 1 Jan 2027)

Live: `/n3d/play.html?c=rio-wrap-t`. `c=rio-wrap` (run A, free TripoSG head), `c=rio-head` and `c=rio-star` are not changed.
**The raw bought head (a Tripo model, 203k triangles, painted) is NOT in this repo and must not be committed: it is the owner's paid asset.** Only the finished character is here: Rio's own head mesh moved onto its shape, and its curls reduced and re-coloured per point. The owner should check Tripo's terms for his plan before selling.

Scores (a new blind helper each round; character artist, mother, child of 8; same boy / eyes / hair): round 1 6.3 / 6.2 / 6.7, round 2 6.8 / 6.3 / 7.0, round 3 7.0 / 6.2 / 7.3. rio-head in the same rounds: 5.7 / 6.0 / 4.7, 6.3 / 6.5 / 5.5, 6.5 / 6.2 / 5.8. **Goal 8.5 not reached. Better than rio-head on "same boy" and hair in all three rounds; on eyes equal (ahead once, behind once, level once).** Pictures: `out/`.

## Build (needs the raw head at `$TRIPO`, default `/home/claude/wrapbig/tripo/rio-tripo-200k.glb`, sha256 b1a270e9...7734f)
1. `python3 place.py` : marks read by eye on a flat front view (eye corners, nose, ears, mouth corners) are lifted onto the mesh, one turn + size + shift takes them onto Rio's own marks (his face posed with the picture's look), then the skin pulls the placing tight. This also UN-TILTS the head. Writes `$W/tripoR/`.
2. `python3 buildt.py OUT.glb PAGE.json` : the wrap (`wrap1.py` = run A's wrap.py of its round 1, unchanged but for paths), Rio posed with the picture's look while he is fitted, so the crooked smile stays an expression; the hairline read from the bought paint; the curls (`hairt.py`).
3. `python3 judget.py N` (sheet, close-ups, film), `python3 tryt.py NAME` (hair only, 20 s), `python3 shott.py NAME`.

| File | What |
|---|---|
| `tlib.py` | load the bought mesh with a colour per point, flat looks with depth |
| `place.py` | placing and un-tilting |
| `wrap1.py`, `buildt.py` | the wrap and the pack; fade and hairline into the blue of the skin's point colours |
| `hairt.py` | curls cut off by curliness (not by colour: the light side of a brown curl is as warm as skin), seam points joined, three levels, painted colour kept per point (red, green in uv, blue in col.g), dark core, loose hairs; Rio's scalp drawn in under the curls |
| `public/n3d/live/riowrapt.js`, `mods/riowrapt.js`, `rio-wrap-t.json` | the look (copy of run A's riowrap.js; hair paint takes the painted colour), the key, the page |

## Not done
- **Colours of the skin were NOT baked onto Rio's UVs** (asked for). His skin, brows, lashes and eyes are still Rio's own paint. The judges' worst points are exactly there: flat block brows, wire lashes, small flat eyes, and a crumpled closed lid in blink, half blink and smile.
- A thin red line at the front hairline; a gap on the crown seen from above (dark core shows); the fade at the back has no stubble texture; hair reads lighter from the back than from the front.
- Speed on a real phone: not measured. File 2.99 MB, 109,500 triangles in the file, about 75,500 drawn close up (one hair level at a time).
