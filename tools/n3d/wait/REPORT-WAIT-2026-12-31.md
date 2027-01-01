# REPORT WAIT, 1 Jan 2027 (lane n50): nobody there, she waits

Job WAIT, branch `lane/n50-wait` of refael-ai-flow, merged into `main` (commit `795119e`), published with main `299649f` (another lane had pushed on top; it holds this commit). Cost 0. One helper agent (the three new voice lines).
Proof (pictures and two films, the fake camera only, no person): `tools/n3d/wait/proof/`.

## Short
| What was asked | State | Where |
|---|---|---|
| One shared helper | **Built:** `public/n3d/live/mods/wait.js` (97 lines), lines in `live/wait/` | new files |
| On in t-wave3, nn-wave, t-freeze, nn-freeze, t-up, nn-up, t-energy, nn-energy, t-magic | **On and live.** One word ("wait") in the add-on list of the five base pages; the four New Nova pages take it from their base page | 5 page files, 1 line each |
| Camera on, nobody seen: she waits, invites 3 times 15 s apart, ends quietly with "Play again" | **Live.** Checked on the published site with Chrome's fake camera: 9 of 9 Nova pages (and Rio as before) | |
| Who steps in is greeted and the game goes on where it stood | **Live.** Pretend child at second 20 on the published site: see "Tests" | |
| A child who leaves in the middle gets the same waiting | **Live** (checked on this checkout with pretend children) | |
| "Next" always skips; finger play unchanged; standing still and a face only are somebody | **Yes** (pretend children: tap, face, still) | |
| No game file and no ending code touched | **Yes.** No line in any game file, none in `bye.js`, `ends.js`, `memory.js`. One small door in the shared `engine.js` (see below) | |

## What she does now (camera on, nobody in the picture)
1. She says her hello and asks the name as before (the name question keeps its own 8 s). Then the game stands still: no lesson, no music, no count. In the Wave she still says "Today, the wave" first (the tracker was not ready sooner).
2. The sign **STEP IN** stands in the child's half of the screen. The game's own "I can't see you" sign is hidden while it stands (one sign).
3. Three invitations, 15 s apart, each with a small wave and a bubble: "Put the phone down and step back until I see your knees." (Wave: "Put the phone a few steps away, so I can see you."), "Come dance with me!", "I saved you a spot. Jump in!".
4. Nobody came: "I'll be right here when you want to play." and the start button **Play again** (and "Play another game"). No ending show, no praise, no stars, nothing saved. Measured: 53.5 to 64.5 s after the start on all nine pages (limit 70 s).
5. Somebody steps in: "There you are!" and the game goes on at the next line. Measured on the published site: greeted 0.2 to 0.4 s after stepping in.
6. A child who leaves in the middle: after 1.5 s with no body found (on top of the tracker's own 0.9 s) the same wait, with "Peekaboo! Where are you hiding?" first. Back: "You're back with me!" and the game goes on where it stood.
7. Any tap, NEXT, AGAIN or key ends the wait at once. She waits again only after she has seen somebody and lost them again.
8. Somebody = any body the tracker finds: only a face, cut at the knees, a statue. The placing help of the games looks after those as before. Finger play: nothing changes.

### One decision I made that was not in the order
**A child who played and then left for good keeps what was counted.** If the game had counted something of his (a lift, a held freeze, a level, an animal) before he left, then after the same wait the game's OWN ending runs (it is the ending that saves his stars and shelf). Only when nothing was counted is the end the quiet one with no ending show. Reason: the endings skill says "leaving in the middle loses nothing". Without this a child who earned three freezes and ran to the toilet would have lost them.
QUESTION for the owner: is that right, or should the end be quiet in both cases?

## How it is built
- The helper uses the engine's own `hold()` and `release()` (built by lane n19 for "the game stands still while they talk"): the game's clock stops and starts, so nothing in a game had to change.
- `engine.js`, one addition: `API.quit()` = the show is not taken up again. Without it a game that was stopped for good could say one more line when the phone woke up. [CLI-FILL]
- The quiet end fires the engine's `done` with `{why: 'nobody'}` (or `'left'`). For `'nobody'` the ending add-ons are kept from starting by their own public switch (`ENDS.on`, `BYE.on`) for the moment of that event. **This is the weak spot:** it leans on a switch of lane n47. If that lane renames it, the ending show comes back for an empty room (nothing breaks). The clean way is one line in `ends.js` and `bye.js` that reads `why`; I did not touch them, as ordered.
- Numbers: 3 invitations, 15 s apart: novapython/CLAUDE.md, as for Rio. All others are my own choice, marked [CLI-FILL] in the file: 2 s before the stop at the start, 1.5 s in the middle, 3 s before the first invitation, 4 s of quiet after any other line, 0.25 s before she greets.

## Her lines
| Words | Voice |
|---|---|
| Put the phone down and step back until I see your knees. / Put the phone a few steps away, so I can see you. (Wave) | older recordings |
| Come dance with me! | older recording |
| There you are! / You're back with me! | older recordings |
| **I saved you a spot. Jump in!** | NEW, her free voice |
| **Peekaboo! Where are you hiding?** | NEW, her free voice |
| **I'll be right here when you want to play.** | NEW, her free voice |

The three new lines were made with the recipe of the endings job (Chatterbox, the made-up speaker), each read back by a speech recogniser: all matched. **Nobody has listened to them.** The speaker file had to be built again and may differ a little from the older free-voice lines. 100 characters in all, if they are recorded properly one day.

## Tests
| Test | Result |
|---|---|
| Published site, Chrome's fake camera (moving pattern), real tracker, real clock: waits, STEP IN, 3 invitations, nothing taught, quiet end within 70 s, "Play again", no ending show | **9 of 9 Nova pages pass** (53.6 to 64.5 s). Rio: pass, as before |
| Published site, the same, and a pretend child steps in at second 20: greeted, game goes on, no second wait | **9 of 9 pass.** Greeted 0.2 to 0.4 s after stepping in |
| This checkout, the same with the pattern, with the drawn empty room, and with the step-in | 9 of 9, 9 of 9, 9 of 9 |
| Pretend children, whole games, no drawing (`tools/n3d/wait/check.cjs`): steps in, leaves and comes back, leaves for good, always there, taps, only a face, stands still | **43 of 43** (Magic: 3 kinds only, see "Not tested") |
| A child who is seen is never told to step in | 0 pictures with STEP IN for the children "always there", "only a face", "stands still" on all five base pages |
| The short lesson's 18 pretend users (Up Groove) | 18 of 18. Its user "leaves, comes back" now hears "Peekaboo! Where are you hiding?" and "You're back with me!" |
| Freeze proof run, 24 pretend players | 22 pass; the 2 that fail ("face over cst", the chip on her face for a player who sits close) fail the same way with the helper switched off |
| The one-command test, phone size (108 cases, run before the last merges) | 98 pass. 10 fail: 2 were mine and are fixed (the two lines above); 8 are not from this job (see below) |
| Laptop size 1280x720 | 12 games run directly (3 games x 4 players): all end; nobody = quiet end at 64 to 65 s. "big over the player" in Freeze and Energy is the same on main |

**Not from this job.** Run side by side against main by me, same failure there: the door robot and the chat buttons (a click that times out), two "listen" layout cases on the door, one "start t-up" case (dots on his face), "big over the player" on a laptop; the two Freeze proof players fail the same with the helper switched off. Named as failing on main in the BUGS report of 31 Dec and not run against main again by me: the short lesson of the old Wave page (AGAIN over the player), the other "start t-up" case and "talk t-up" (dots on his face).

Tests I changed because the behaviour changed: `test/empty.cjs` (the new demands, `--step 20`, Magic added), `test/all.cjs` (38 cases: 20 empty room, 9 step-in, 9 pretend children), `iso/mock.cjs` (while she waits the music waits too, and the lesson's clock stands still), `freeze3/prove3.cjs` (a player who walks out is ended by the wait).

## Not tested
- A real phone, a real camera, a real empty room, a real child. Nobody has heard the lines.
- The one-command test was not run to its end after the last merges: the laptop half was stopped after 27 cases (it would have taken two more hours); the groups named above were run again one by one.
- Live voice (the owner's test view with the microphone): only the old pretend-voice tests ran; no real talk.
- Magic moments without drawing: that page never ends in the no-drawing runner (also without the helper), so its step-in and its cooperative child were checked only on the real clock.
- The child who left for good after playing: checked with pretend children and one film, not on the published site.

## Publish
Normal pushes, no force. Main was merged several times on the way (intro n48, motion n49, places n58, endings n47); the five page files conflicted once (the intro job had changed the same line), I took main's line and put the one word back. No conflict in an ending. Last good state before: main `29e0794`. Published commit `299649f`; nine changed files compared with the live site byte for byte: the same. Nothing had to be put back.

## Open, for the owner or the next lane
1. Listen to the three new lines (and to the whole wait once, on a phone).
2. The QUESTION above: the ending for a child who played and left.
3. Lane n47 (endings): read `done {why: 'nobody'}` in `ends.js` and `bye.js`, so the quiet end no longer leans on the switch.
4. In the Wave the greeting comes twice when somebody steps in at the start: her "There you are!" and, a few lines later, the game's own.
5. At the quiet end of Magic the start button reads "Another animal" (that page's own name for it).
6. A child in the room whom the tracker cannot find for 2.4 s (very dark, lying on the floor) is treated as nobody: she invites, a tap goes on.
