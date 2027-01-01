# WAIT: nobody there (lane n50, 1 Jan 2027)

What it is: `public/n3d/live/mods/wait.js`, one helper for Nova's and New Nova's games. With the camera on and nobody in the picture she does not teach an empty room:
she waits, invites three times (15 s apart) and ends quietly with "Play again". Somebody who steps in is greeted and the game goes on where it stood. The rule is Rio's (lane n46, `rioup.js`).

## Her lines (`public/n3d/live/wait/lines.json`)
| Id | Words | Voice | When |
|---|---|---|---|
| down | Put the phone down and step back until I see your knees. | older recording (voice-fe/n_down) | first invitation at the start |
| place | Put the phone a few steps away, so I can see you. | older recording (wave3/place) | the same, in the Wave (arms, not knees) |
| come | Come dance with me! | older recording (voice-try/t_come) | second invitation |
| spot | I saved you a spot. Jump in! | NEW, her free voice, 28 characters | third invitation |
| peek | Peekaboo! Where are you hiding? | NEW, her free voice, 31 characters | first invitation when a child left in the middle |
| there | There you are! | older recording (voice-fe/n_there) | somebody steps in at the start |
| back | You're back with me! | older recording (voice-try/t_back2) | somebody comes back |
| here | I'll be right here when you want to play. | NEW, her free voice, 41 characters | the quiet end |

`l_down, l_come, l_there, l_back` are the same words in her live voice (used in the Wave and when live voice is on).
The three new lines were made with the recipe of `tools/n3d/ends/voice.py` (Chatterbox-turbo, the made-up speaker of `tools/n3d/door/voice/mkref.py`, each take read back by Whisper: all three matched on the first take).
Nobody has LISTENED to them. The speaker file was built again for this run with the full-size Kokoro file; the older lines may have used a smaller one, so the voice can differ a little. Characters are listed in case they are recorded properly one day.

## Numbers
3 invitations and 15 s between them: novapython/CLAUDE.md ("silent 15s", "3 nudges, graceful goodbye"), as for Rio. Everything else is marked [CLI-FILL] in `wait.js`:
2 s of nobody after her first line before the game stands still, 1.5 s in the middle of a game, 3 s before the first invitation, 4 s of quiet after any other line, .25 s before she greets.
From the stop to the quiet end: 3 + 3 x 15 = 48 s, plus her last line.

## Tests
```
node tools/n3d/wait/check.cjs                    pretend children, whole games, no drawing (needs THREE_DIR, no internet)
node tools/n3d/wait/check.cjs t-freeze stepin    one page, one child
node tools/n3d/test/empty.cjs                    real tracker, real clock: waits, invites 3 times, ends quietly within 70 s
node tools/n3d/test/empty.cjs --step 20          the same, and a pretend child steps in at second 20
node tools/n3d/test/empty.cjs --live [--step 20] against the published site
```
Pretend children of `check.cjs`: stepin, leaves (out at 45 s, back at 65 s), gone (out at 45 s for good), coop (always there: must never see STEP IN), tap (nobody seen, a finger taps: the game goes on), face (only a face: is somebody), still (stands still: is somebody).
Both are in `tools/n3d/test/all.cjs` (full run).

## Not tested
A real phone, a real camera, a real empty room, a real child. A child who is in the room but whom the tracker does not find for more than 2.4 s (very dark without the cue add-on, lying on the floor, far away at the edge) is treated as nobody: she invites; a tap goes on.
