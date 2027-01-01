# SIGNATURE (lane n60, 1 Jan 2027): one special thing per game

| Page | Special thing | Add-on (new) | Made from |
|---|---|---|---|
| `c=freeze-world` | YOU STOP THE WORLD | `live/mods/sig-freeze.js` | nn-freeze (the game, its song and its rules are untouched: the add-on only listens) |
| `c=energy-crew` | YOUR CREW | `live/mods/sig-crew.js` | nn-energy (own show step) |
| `c=up-band` | YOU ARE THE BAND | `live/mods/sig-band.js` | nn-up (own show step) |

The page files are written by `node build.cjs` from `pages.cjs` (the engine follows "as" one step only, so they are whole pages). Change a base page = run it again.

## Tools (free, no graphics card, no sound card)
- `film.cjs <page> <kid> [out.mp4] [fps=12] [size=384x693] [track=5] [shots=3,10 dir=..]` one pretend child plays; film with sound (`mix.py`), stills, or only the facts.
- `all.sh` every pretend child on every page. `real.cjs <page>` the page as a family opens it (real clock, real sound engine, finger); `BASE=https://refael-ai-flow.lovable.app/n3d/` = the live site.
- `bench.cjs`, `prof.cjs` the work of one picture with the processor slowed 4 times.
- `kids.js` the pretend children of energy-crew and up-band; Freeze uses `freeze3/kid3.js`.

## Notes for the next builder
- All sounds of the three add-ons are made from numbers by `wave(name, rate)` in the add-on itself; the film tool renders the same function. The band's five loops have exactly the same length (16 counts at 100 a minute) and start in the same moment: they can not drift.
- The crowd is one small canvas (8 delays) used twice: as the texture of ONE instanced draw in her world, and by drawImage behind him in his own picture. "Behind him" = his outline from his own joints is cut out of the layer (no segmentation model).
- His song's strongest tone is D (chroma of freeze3/song.mp3), so the held glass note is D.
- A picture film made with `QA.run` needs one real browser frame between two draws (see film.cjs), or a half stands empty after a change of layout. That is the tool, not the page.
