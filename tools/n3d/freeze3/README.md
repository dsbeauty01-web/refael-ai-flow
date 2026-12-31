# Freeze 3: the old Freeze in the 3D game (31 Dec 2026, lane n31)
Page `?c=t-freeze` (and `?c=t-freeze3`). The game before it: `?c=t-freeze&freeze=1`. Rules: project doc SPEC-old-freeze-rules-2026-12-28, version C.

| File | What |
|---|---|
| `public/n3d/live/mods/freeze3.js` | the game. It follows the beat of the song, it has no timer of its own |
| `public/n3d/live/freeze3/song.mp3`, `plan.json` | our own song with the whole game in it, and at which beat each thing stands (made by `song3.py`, no samples) |
| `public/n3d/live/freeze3/figures.js` | star, bear, flamingo, frog: pose, way in, life in the hold, way out, a rough look whether he copied it |
| `public/n3d/live/freeze3/moves.*` | two films of the owner's dances moved onto her body (`../mocap/motion.py` with `moves-jobs.json`) |
| `fig-*.webp` | the pictures on the card (`figs.cjs cards`) |

## The song (31 Dec 2026, lane n38: the OWNER'S OWN song, by his order)
`live/freeze3/song.mp3` = his `freezegame/animal-freeze-song.mp3` (repo dance-project, md5 c3de6c7c...): no remix, same speed and pitch, unused end left out, 160k. `song4.mjs make <file>` makes it and `plan.json`; `live/freeze3/song.js` cuts the stops into it in the browser, before anything plays.
Measured: **128.00 beats a minute** (the old game's 129.2 was wrong), first beat at .156 s, bars begin at beat 2, 6, 10 of the file. His old stops lay between the beats; each one now stands on the nearest "one": 12.344, 23.593, 34.843, 47.968, 61.093, 64.844 (surprise), 77.969, 89.219 (long), end 98.59 s. A hold is 6 beats (2.81 s), the last 12 (5.63 s), so the music always comes back on the beat.
Lesson: two softer pieces of the same song. Listen by numbers: `song4.mjs lay` + `listen4.py` (the file), `rt.cjs wav=1` + `hear4.py` (what really leaves the page).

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

## Added by lane n38
- "Danced": over the bar for 11% of the dance, or an arm, knee or head that travels .5 shoulder widths beside his own chest in both halves of the dance. Works with 4 pictures a second.
- Held still without dancing = ice star and "So still!" (outcome `still`), never gold. Walking up to the camera in a freeze = no star.
- Page keys: `cues.fill` (his picture fills his side, head always inside), `trk` (tracker on the processor on computers, small picture, warmed up), `smooth` (never under 30 a second by the page's own limit, climbs back up), `quick` (talk starts before all files are here), `onetab`, `limit`.
- Log line `freeze.speed` once a round: pictures a second, step, tracker pictures a second and ms, graphics card.
- Players made from the owner's own test: `hips`, `metre`, `seat`, `hips4`, `stone`.
