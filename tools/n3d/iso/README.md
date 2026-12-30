# The short isolation lesson (lane n27-iso, 30 Dec 2026)
Script: `../SCRIPT-isolation-v2.md`. Code: `live/isokit.js` (bar machine, music, lights, wishes), `live/isowave.js`, `live/isoup.js`. On with the page key `"iso": {}` in t-wave and t-up; `?lesson=1` = the older lesson, unchanged.

## How it works
- The base loop is the engine's song (`X.useSong({id: 'w-base' | 'u-base'})`), so holds, ducking and the beat clock are the engine's. The other instruments run along as silent loops and are opened with `ISO.stem(name, 1)`. In the Wave game the whole song is one more such loop: nothing is stopped and started.
- One part = `one()`: her line and her lifts on the clicks, the light flies over, his turn (`st.task` as in the older lesson, so both judges work), then on. Nothing answered = once together, smaller.
- `hit()` is the only place where a sound, a light and the picture answer him. It is called by: `trying` (try-judge.js: the asked part moves), `lift` (the game's own count), `ear` (below).
- The words Next, Again, Slower, the song: `ISO.wish()`. Buttons, typed words, the free hearing layer and live voice all end there.

## When does a sound come? (truth)
| Judge | Used for | Bar |
|---|---|---|
| try judge | first sign of the asked part | Wave 1.55 x his noise line, restless 1.9 (an arm held out shakes up to 1.45). Up Groove 1.0, restless 1.6 |
| the game's own count | every clean lift | unchanged |
| beat ear (`J.beatEar`), Up Groove | the last look at the end of his turn when nothing answered | swing on the beat over .0065 shoulder widths, over .56 of the rest, over 1.6 x of what he did while he watched, on the click or up to .48 of a count late, and only for a child who stood quietly |
`restless` = his whole body moves faster than .3 shoulder widths a second while she shows.

## Tools (free)
- `mock.cjs [words] [--size WxH] [--real] [--v]` every mock user, whole games. In test/all.cjs.
- `bench.cjs <wave|up> [runs]` only the lesson, other moments of the standing film: turns answered, and answers without a try.
- `measure.cjs <wave|up> [kid] [--lesson]` the three times, for the older and the new lesson.
- `real.cjs <wave|up> [WxH] [slow] [s]` real time with sound: the longest hole in what the page really plays, pictures a second.
- `film.cjs`, `mix.py`, `sheet.sh`, `stills.cjs` films and stills. The sound of a film is rebuilt from the page's log.
- `stems.py` the music. `voice/cut.py` her short lines, cut from her own recorded lines.

## What the mock users are, and are not
Standing, swaying and arm shake are real tracked films (tools/n3d/games/lm); the lifts are put on top by numbers. `--real` puts a drawn child in front of the page's real tracker. No real child, no real phone.
