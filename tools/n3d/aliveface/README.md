# aliveface (lane n69, 1 Jan 2027): a face that is never dead, original Nova and Rio

One file: `public/n3d/live/mods/aliveface.js`. Put `"aliveface"` into `"mods"` as the last acting file, before `"touchup"`. Nothing else is needed. `?aliveface=0` = off.
Test pages (each is the real page plus that one word): `o-alive` (t-wave3), `o-rio-alive` (rio-up), `o-riostar-alive`, `o-freeze-alive`, `o-energy-alive`, `o-up-alive`, `o-home-alive`.

| Tool | What it answers |
|---|---|
| `measure.cjs o-alive,t-wave3 130` | longest time the face does not change, blinks, looks, stuck smiles |
| `same.cjs` | the game is the same with and without it: every word, praise and second; errors; 3 sizes |
| `lips.cjs o-alive 60` | mouth against the sound letters of the recording |
| `cost.cjs o-alive 3` | page work of one picture, processor slowed 4 times |
| `sheet.cjs`, `strip.sh`, `film.cjs`, `moments.cjs` | still faces, a strip of close faces, films with sound, the sheet for blind readers |

Found out: in `nova.glb` cheeks, outer brows, dimples, press, nose and puff are EMPTY shapes. Everything older files wrote there was never visible. aliveface.js fills them in memory (no new model file).
Traps: a half closed lid on Nova reads as sly or angry, so blinks pass the middle in a picture or two and looking down hardly lowers the lid. Her `viseme_aa` alone is a hole: half of it is the open smile. Rio: a thin strip of teeth reads as nervous, so a grin is whole or not there. The star head's brows hang at the outer end and need a constant correction.
Debug: `AFACE.now()`, `AFACE.acts`, `AFACE.looks`, `AFACE.blinks`; `AFACE.pose({sm:1, ck:.8})` = one still face.
