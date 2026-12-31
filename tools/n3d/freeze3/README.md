# Freeze 3: the old Freeze in the 3D game (31 Dec 2026, lane n31)
Page `?c=t-freeze` (and `?c=t-freeze3`). The game before it: `?c=t-freeze&freeze=1`. Rules: project doc SPEC-old-freeze-rules-2026-12-28, version C.

| File | What |
|---|---|
| `public/n3d/live/mods/freeze3.js` | the game. It follows the beat of the song, it has no timer of its own |
| `public/n3d/live/freeze3/song.mp3`, `plan.json` | our own song with the whole game in it, and at which beat each thing stands (made by `song3.py`, no samples) |
| `public/n3d/live/freeze3/figures.js` | star, bear, flamingo, frog: pose, way in, life in the hold, way out, a rough look whether he copied it |
| `public/n3d/live/freeze3/moves.*` | two films of the owner's dances moved onto her body (`../mocap/motion.py` with `moves-jobs.json`) |
| `fig-*.webp` | the pictures on the card (`figs.cjs cards`) |

## The song
132 beats a minute (the old one: 129.2), so a hold is exactly 5.5 beats = 2.5 s and the last one 11 = 5.0 s. 8 stops at beat 24, 50, 76, 106, 132, 140 (no warning), 170, 196 of the game; 94 s of game, 98.6 s with the end.
Taken from the old song: tempo, mood (G with a flat seventh), house beat, pumping chords, glass bells, noise swells. Measured, not copied. The old song has no known licence and is not in this repo.
The mp3 may start a little late in some browsers: the page finds the first sound once and moves the song (`first_s`).

## Decisions
- Star = he danced AND stood still 2.5 s (judge `freeze-judge.js`, not changed). Figure never judged; copied = small sparkle.
- Silver: moved at the end; or stopped late and then stood still; or, after a miss, legs or arms that were really still. Never without dancing.
- The word after a miss names the part whose ice fell off at the end of the hold (the same measure that draws the ice).
- His own stillness is measured in the try together (no "stand still" lesson); used only when he was really quiet.
- Only head and shoulders in the picture is never "ok". 20 s of waiting, then "Play close"; by herself after 40 s (phone) or 45 s (laptop).
- One voice: every line is a file, in both voices. Nothing is sent to the live voice as text except the one line that has no live twin ("You're too close", laptop only).

## Test
`play.cjs <kid> [size] [--v] [--film x.mp4] [--shots 10,20]` kids: clueless good late statue never sitting two leaves gone next silent shy sway walk shaky slowphone nobody · `film.sh` a whole visit with sound · `prove3.cjs` 24 players against the judge · `rt.cjs` real time, slowed, the stop measured · `mic.cjs` the silent microphone · `livecheck.cjs` the published page.
Scores: `SCORES.md`. Lines that would be nice: `LINES.md`.
