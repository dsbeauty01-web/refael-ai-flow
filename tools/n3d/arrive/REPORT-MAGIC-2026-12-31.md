# REPORT MAGIC, 31 Dec 2026: arrival and ending for Nova and friends

Job MAGIC, lane/n40-magic, repo refael-ai-flow. Plan: claude/PLAN-MAGIC.md. Skill (improved today): claude/SKILL-arrival-and-comeback.md.

## Short
- Built and live: Nova, New Nova and Rio arrive by magic while the page loads (door of light, light ring, falling star) and every game ends with a high point, one true line, a summary card, one promise, a goodbye and a sleeping room.
- Switched on: t-wave3, t-up, t-energy, t-magic, home (arrival only), and the demo.
- The outside reviewer's score after two rounds is about 6.3 of 10 for both. **The goal of 8 was not reached.** The biggest reasons: most new lines have no voice yet, words where a child of 6 needs pictures, and the three entrances end too alike.
- Nothing was spent.

## Links
- Demo, 40 s, no camera: https://refael-ai-flow.lovable.app/n3d/play.html?c=magic-demo
  Add `&arrive=a` (door), `b` (ring), `c` (star) · `&who=nn` or `rio` · `&visit=back` (next day) or `long` (9 days later) · `&slowmo=4` (entrance four times slower).
- Games: https://refael-ai-flow.lovable.app/n3d/play.html?c=t-up (also t-wave3, t-energy, t-magic, home).

## What was built (all new files, one tag in play.html)
| File | Job |
|---|---|
| public/n3d/live/arrive/boot.js | runs from the head of the page: room in under 1 s, real loading turned into magic, sparks to tap, the entrance light, slow and failed loading |
| public/n3d/live/mods/arrive.js | her real body comes in, her first words, the return greeting, the kept promise, "I'm almost ready" after the tap |
| public/n3d/live/mods/bye.js | the ending, the card, the grown-up card, Again, the way back |
| public/n3d/live/memory.js | saved play on the device: get, set, sessions, promise, stickers, dump, load, onChange (for the APP job) |
| public/n3d/live/arrive/* | small room picture, each character's shadow made from the real body, facts.js (the true thing), lines.json, Rio's 31 lines in his free voice |
| public/n3d/live/magic-demo*.json | the demo for the three characters |
| tools/n3d/arrive/* | film.cjs, matrix.sh (the whole test), live.cjs (opens the published pages), sil.cjs, voice_rio.py, lines.py, the plan, the reviews |
| tools/n3d/magic/LINES.md | every line with characters |

The one change outside my files: one script tag in play.html. Reason: the engine loads add-ons only after her body, so nothing of an add-on can show while loading. On a page without the key the script reads the page settings and stops; tested on t-up before the key was added (first picture as before, no errors).

The one key: `"arrive": {}` in the page json. For the running lanes: Freeze pages `"arrive": {}`, Rio pages `"arrive": {"who": "rio"}`, New Nova pages `"arrive": {"who": "nn"}`. A page made with `"as"` does not inherit it; it needs its own key.

## Measured (test machine without a graphics card, so the body loads slowly there)
| | Aim on his phone | Measured here |
|---|---|---|
| Page to first picture | under 1 s | 0.07 to 0.2 s (colours and stars), room picture 0.1 to 0.3 s. Published site through our proxy: 0.45 to 1.15 s |
| To her first word | under 4 s | 3.3 to 6.4 s here: 1.1 s after her body is ready. Depends on the body file |
| To play | under 10 s | not measurable here (needs his camera, tracker, live voice). The first word no longer waits for them |
**Not measured on his phone.** After one game the times are on the grown-up card under "For the builders" and in the Log (`magic.times`).

## Tests
- tools/n3d/test/all.cjs: t-up 38 of 38, t-energy 20 of 20, home 6 of 6, page guard 2 of 2. No cases exist there for t-wave3 and t-magic.
- One real failure found and fixed: the door robot clicks the door's own "back to all games" button at the end, which my ending hid. Now it comes back under the card.
- tools/n3d/arrive/matrix.sh, 23 cases, stills looked at: 384x693 at 2.81, 390x844, 1536x826 at 1.25; processor slowed 4 times; loading of 3, 10, 30 s; loading that fails; first visit, next day, 9 days later; Rio and New Nova; reduce motion; simple version; a real Up Groove left after 12 s and opened again; a real Energy game to its end; a real game where the player did nothing.
- Leaving in the middle: saved, no ending, next visit "Last time we played together." Player did nothing: "Thanks for playing with me!", card "You came to play", no stars, no praise.
- Published: the 14 new files are byte for byte the same as pushed; the demo pages ran to the end on the live site with no errors.

## Scores of the outside reviewer (a helper who did not build it; stills, numbers and two films)
Average of child of 6, child of 9, mother, game designer.
| | magic | clear | short | warm | come back | honest |
|---|---|---|---|---|---|---|
| Arrival, round 1 | 6.5 | 5.75 | 6.0 | 6.25 | 6.0 | 7.25 |
| Arrival, round 2 | 6.5 | 6.0 | 6.0 | 6.25 | 6.0 | 7.25 |
| Ending, round 1 | 5.5 | 5.5 | 5.0 | 6.25 | 5.5 | 7.0 |
| Ending, round 2 | 6.25 | 6.25 | 6.25 | 6.25 | 6.0 | 7.25 |
Lowest single scores in round 2: 5 (child of 6, clear, both tables). Goal 8: **not reached**. Two rounds were run, not four: the remaining faults need voice, drawing and other lanes' screens, not another pass of the same kind. Full reviews: tools/n3d/arrive/review/round1.md and round2.md.

## What is not good
1. No voice for most new lines: silent bubbles. A child of 6 cannot read them. Nova: 28 lines without a number, 931 characters. Rio has his in the free voice, but nobody has listened to them.
2. Words where a small child needs pictures: tile names, "Tap for sound", "Next time", the play buttons of the game.
3. The three entrances look different while loading but end alike (a wipe of light, the same pose, the same hello). Nobody really walks through the door; she comes forward from far.
4. On a phone the card covers her body during the goodbye; on a laptop its text is small.
5. Loading fails: the child gets a kind line and "Try again", but the page's own red bars with the file name show too (they belong to the page guard, not to this job).
6. On real game pages the test build's "Record this game?", "Log", "Send log" and the "Grown-up check" still stand in the first and last seconds. Other lanes own them.
7. The promise is always a secret move for the first five visits, then a sticker spot. The reviewer finds it vague.
8. Lines with a number ("I counted 14 lifts") would need 408 recordings per voice. They stay silent until somebody decides.
9. t-magic gets only the plain line: the game does not announce which animal the child became.
10. The friend who "wants to learn" is not built (needs the friends add-on).
11. Sound before the first tap is impossible in a browser. The arrival invites a tap; it cannot force one.

## Needs money or Refael
| What | Size |
|---|---|
| Record Nova's 28 lines (931 characters) | one small ElevenLabs job; with every number line 12,479 characters |
| Listen to Rio's 31 free-voice lines | 2 minutes |
| His phone: one game on t-up, then read "For the builders" on the grown-up card | 5 minutes |
| One real child of 6 to 9 | do they tap the sparks, watch the ending, ask to come back |
| Pick THE entrance for Nova after seeing the demo | 1 minute |
| A painted door and a 3 s music sting | one picture, one sound |
| A lawyer's look at the words about what is kept on the device | one page |

## [CLI-FILL] values (my choice, not measured on children)
Entrance 0.7 s; buttons 0.6 s after she stands; stand-in speech 15.5 letters a second; "almost ready" after 1.5 s; ending beats at 1.4, 3.4, 5.2, 7.4, 10.2, 12.8, 13.9, 14.6 s; stars for lifts at 8 and 16; at most 6 s wait for the game's own last line; cap 15 min where a page sets none.
