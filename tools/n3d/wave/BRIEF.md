# Nova Wave: brief (26 Dec 2026)
Puppet mode: live 3D on the phone, no mp4, no GPU, $0. Page: `n3d/live.html?c=wave`.

## Idea
Nova teaches the arm wave one joint at a time, together with the player, then they do it side to side with music.
Six points: wrist, elbow, shoulder on each arm.

## Flow
1. Nova idles, relaxed. "Pick a side." The player lifts the left or right arm (or taps).
2. Picked side: wrist x3, then elbow x2, then shoulder shrug x2. She shows it once, then both do it together.
3. Other side: the same, x2 each.
4. All six, side to side, slowly.
5. Not caught: she goes back one step, once. Second time: she moves on kindly. Nobody gets stuck.
6. Music round 1: one pass = 4 beats. Round 2, faster: one pass = 2 beats.
7. Ending: gold light, sparkles, clapping, how many waves were caught.

## Rules
- Light on her six points shows where the wave is. Light on the player's points shows what the camera really saw.
- A wave counts only if the points move one after the other in the right direction. Both arms together is not a wave.
- Player out of the picture: she asks to step back. That is not a fail.
- Tone: calm and cool, short lines, never "wrong".

## Kept from the old wave game
Light follows the real person, not a timer. The order of the joints is the score.

## Checks before showing
Good robot finishes. Robot that stands still is sent back and still finishes. Robot that moves both arms together gets no waves. Film of a real person waving goes through the phone's tracker. Old Nova game and creature still pass. Look at stills and a clip.

## Built (26 Dec 2026)
Files: `public/n3d/live/wave.js` (game), `wave.json` (script), small hooks in `engine.js` (`wv`) and `creature.js` (wrist bend, light in the fur, size). Tools here: `robot.cjs good|still|both|away|cam|camweak|camboth|finger`, `film.cjs`, `mix.py`, `say_wave.py`.
Score: six signals (how far a joint stands out of the line between its neighbours) are compared with the ideal wave in both directions, delay 0 to 0.85 s. Counts when fit > .42 and forward minus backward > .28.
Not caught at all: the animal still comes, from her hand, in the last wave.
Not tested: a real person, a real phone.
