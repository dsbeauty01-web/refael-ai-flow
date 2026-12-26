# Up-pulse: one-page spec (26 Dec 2026)

Page: `n3d/live.html?c=uppulse`. Same live engine as the wave game. Files: `live/uppulse.json` (script, tempo, sizes, steps),
`live/uppulse.js` (the game), voice lines made with local Kokoro. No GPU, no paid calls.

## Who it is for
Kids 6 to 10 on a phone with the front camera, learning the base of funk dance from Nova.
Kid mode is the default: 76 counts a minute, big lift. Pro mode (90 to 110, small lift) is a setting in the script, not built out.

## The move
Bend the knees, push the floor, the body RISES on the beat. Energy goes up: knees, hips, ribs, shoulders, head.
The one rule: the lift lands ON the count. Up on the click, never down on it.

## Steps (every step waits for the player; AGAIN shows it again, NEXT moves on; no timer pushes)
| # | Step | What Nova does | Done means |
|---|---|---|---|
| 0 | Intro | Shows the full up-pulse; the player stands (camera learns the player's stillness) | she finished |
| 1-5 | Knees, hips, ribs, shoulders, head, each "double" | Round 1: she does only that part, with the player. Round 2: she watches | 4 lifts on the beat in each round |
| 6 | Choose two | Five big buttons; neighbours are hinted, any two allowed | 4 lifts where both parts rise on the beat |
| 7 | All together | Music, counts 1 to 8, a lift on every count | 8 lifts on the beat |
| 8 | Finish | Earned: gold light and the count of clean lifts. Nothing earned: a kind goodbye | - |
| later | Pro wave | Locked. The lift travels knees to head. Not judged yet | - |

A step where nothing happens for about 8 s: she shows it again with other words. She never says a negative word.

## Judging (phone camera, honest limits)
One vertical curve per part, measured against the part below, in shoulder widths, with the slow drift removed:
knees and hips = hips against ankles (the camera cannot tell these two apart); ribs = shoulders against hips (weak, so soft);
shoulders = shoulders against ears; head = nose against shoulders.
Once per count the last beat of the curve is checked: is it big enough, and is its TOP near the click?
- top near the click (kid window: a quarter beat each side) = a lift
- bottom near the click = "down on the beat": no lift, and a kind fix line
- the part itself is still but the whole body rises on the beat = soft pass in kid mode, noted, one kind tip
- also noticed, said once and kindly: pulse stops at the knees (all together), head too hard
The player's stillness is measured in the intro and sets the "big enough" level. The live curve is drawn small against the beat marks.

## Reused from the old Up Groove (dance-project, beta)
`beta/lib/groove-game.js`: the bounce curve with drift removed over about one beat, and "turning point near the beat" as the test
(the old game tested the LOW point; this one tests the TOP). Its lesson that a still body on a shaky camera "bounces" on noise:
a size floor before any timing counts. `beta/upgroove-game.js`: the station table (part, what must stay still), graded windows,
isolation as a bonus and never a fail.

## Checks before showing
Robots: good, reversed (must not pass), still (she waits), whole-body bounce (soft pass), slow, NEXT-only.
The wave page and the two older pages still finish. Look at frames; record the good robot with sound.
