# Is he TRYING? The judge, the tests, the honest limits (lane n22, 30 Dec 2026)

The owner: "we want to know if the child mostly TRIES or not, and if so encourage, and have a live feeling."

## How the judge sees (`public/n3d/live/try-judge.js`)
1 gone · 2 still · 3 something else · 4 trying · 5 close · 6 clean, with a confidence. "Not sure" (`sure: false`) = nobody says anything that needs a yes.
- **His body is the ruler.** Shoulder width (slow middle value; his back when he turns). No calibration step, no fixed sizes for big or small people.
- **Each part against its neighbour**: wrist against elbow, elbow against shoulder, shoulder against head and the other shoulder, knees and hips against the feet. So walking and swaying cancel out.
- **His own shake is the zero.** Every number of every part is listened to in his quiet seconds; a move = 1.5 x that shake or more. Only the lowest floor is fixed (what a camera shakes on a statue).
- **On the beat** (`period` in the ask, Up Groove): a lift of 8 mm drowns in the shake, but it comes back on every count. Four counts are listened to at exactly that tempo and just beside it.
- **Dancing** (Energy, Freeze): the bend in the path (second difference over .4 s): still .06, swaying .13 to .21, a small dance .35, a real one 1.1. The line is .245.
- **Freeze**: trying = he danced and then slowed down. Standing all the time is STILL, no try.
- Something else: walks (.85 shoulder widths to one side in .9 s), hand at his face, another part does all the moving.

## What she does (`public/n3d/live/mods/try.js`)
| he | she |
|---|---|
| first sign of the part | light on that joint and a small climbing tone, same picture |
| a try | eyes, nod, smile; sometimes one true word ("Your wrist is moving!"), only when the move was well over his shake |
| three misses, nearly | one small help ("So close! A little bigger."), the bar 7% lower each time (to 74%) |
| three clean | bar 5% higher (to 110%) |
| still 4.5 s in his turn | she comes closer, "Just a tiny one, with me."; knees, hips, chest: "Show me big, so I can see it!"; 13 s: "Do you want another part? Say next!" (once a game) |
| still in the music | closer, "Come dance with me!" (twice a game at most) |
| walks, does something else | "Come dance with me!" / "I like that! Now try this one." |
| end | one true sentence: kept trying / got bigger (one joint, last three over the first three) / gave it a try. No try = no such sentence |

Words: at most 2 a part, 10 a game, 7 s apart (16 in music), never in a move, never on a line, never the last 5.6 s before a freeze, none in the hello.

## The tests (free)
```
node --experimental-default-type=module tools/n3d/cues/bench.mjs        the judge alone against the truth, seconds
node --experimental-default-type=module tools/n3d/cues/bench-body.mjs   the same for dancing and freezing
node tools/n3d/cues/robots.cjs [child] [game] [--v] [--md out.md]       15 kinds of children in the 4 games, the real page (25 min for all)
node tools/n3d/cues/robots.cjs shy up --real --v                        a drawn child in front of the page's REAL body tracker (3 min)
node tools/n3d/cues/film.cjs shy wave 32 78 out.mp4                     a film with sound, real tracker
```
After a merge conflict in a page file (one long line): take the other side, then `python3 tools/n3d/cues/keys.py`.
`players.mjs` + `kids.js` make the children: real recorded body films (`tools/n3d/games/lm`: standing, swaying, dancing) with a known small move put on one joint, so the truth is exact. `noise.mjs` = the shake measured on those films.

## Results
See TABLE.md next to this file (every child in every game) .

## Honest limits: what needs a real child
- **A shy hip or chest lift of about 8 mm is under what the real tracker can see.** With the drawn child about 1 in 2 of those are seen (arms: 4 in 5, big moves: all). Then she says "Show me big, so I can see it!", which is true for him and for a statue.
- **A child who sways without wanting anything** is called "trying" in about 1 of 12 seconds (worst: chest). A light may flicker; words need a clearer move.
- Two people: the page follows one body. When the tracker jumps, the judge starts again.
- The pretend children are adults' films. Real children wriggle more, have other shoulders and heads, stand in bad light. The lines above were not tuned on one.
- Nobody but a machine has listened to the new lines.
