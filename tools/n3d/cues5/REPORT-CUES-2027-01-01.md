# REPORT CUES, 1 Jan 2027 (lane n53): smart detection cues

Order (Refael, 1 Jan 2027, 11:34 Bangkok): "We need smart detecting cues, and start to implement cool games and features. The little touch-ups that make Nova the coolest."
Run: 04:38 to about 07:50 UTC. Cost 0. Two helpers (one audited, one judged). Branch `lane/n53-cues`, merged into `main`.

## Short
- New shared cue file `public/n3d/live/mods/scues.js`, test page **https://refael-ai-flow.lovable.app/n3d/play.html?c=cues-lab** (buttons play 11 pretend children).
- Switched on in **nn-wave** and **nn-freeze** by one entry (`"scues"` in `mods+`). `?cues=old` gives the page as before.
- **The goal of 8 everywhere was NOT reached.** Three judge rounds: lowest score 5, then 6, then 7. In round 3, 14 of 20 scores are 8. Two more rounds were allowed and not run (this session had no room left).
- The judge saw only the test page. **nn-wave and nn-freeze with the new cues were not judged**, only tested by machine and looked at by me on a few stills.
- No real phone, camera or child. The real body tracker cannot load in this test machine, so every test fed body points straight into the page's camera path.

## What the child gets now
1. She sees me: a pill at the top left of his side (I see you, Step back, Come closer, Too dark, Only your face, Move over, Where are you?) and small white dots on the joints she sees.
2. Not seen well: a small moving picture of a child walking to the right place, or a big arrow at the edge. No ring on him and the task waits.
3. What she wants: a gold ring on HER joint and on HIS joint in the same picture, a faint ghost of the move and one arrow.
4. How close: the ring fills like a glass, a note rises with it, "nearly" has its own tick.
5. Got it: green flash, ring and 1, 2 or 3 stars on the joint. A try that did not count gets a white sparkle. There is no fail sign.
6. Smart: three clean hits = fewer cues. Struggling = thick ghost, slower count, easier bar, one tip at a time as a motion on the body. Slow tracker = forgiving mode.

## The judge's scores (a helper that built nothing; four people; 12 films each round)
Round 3, with rounds 1 and 2 in brackets:

| | sees me | what to do | how close | fair | pretty |
|---|---|---|---|---|---|
| Child of 6, cannot read | 8 (7, 7) | 8 (7, 8) | 8 (6, 7) | 8 (7, 7) | 8 (8, 8) |
| Active child of 8 | 8 (7, 7) | 7 (7, 7) | 7 (5, 6) | 7 (5, 6) | 7 (7, 7) |
| Mother | 8 (8, 8) | 8 (7, 8) | 8 (7, 7) | 8 (7, 8) | 8 (8, 8) |
| Game designer | 8 (7, 7) | 8 (7, 7) | 7 (6, 7) | 7 (6, 6) | 8 (7, 7) |

The judge said in round 3 that it watched fewer pictures than before and took some grades from the log. Full verdicts: `tools/n3d/cues5/scores/VERDICT-r1.md`, `-r2.md`, `-r3.md`.

Worst things still open (round 3):
1. The wild child never wins Freeze, and "stop" is only a pulsing ring. Too weak.
2. HAND UP has almost no "how close": the arm is up in half a second, two notes.
3. In Freeze the foot rings look different from the hand rings while he moves.
4. A child who does nothing for 100 s gets the same two hints every task. Nothing new happens.
5. Small things: the FREEZE sign lies over her ankle rings, the burst touches the edge of a small child's head, the "other hand" arrow leaves dots on his chest.
Fixed after round 3 and NOT judged: the gold rings no longer come back for half a second after a Freeze hit.

## Machine checks (round 3 films, `tools/n3d/cues5/run5.cjs`)
| Child | Tasks (P perfect, G good, O ok, - none) | Note |
|---|---|---|
| good | PPPPPPPP | clean level after 14 s |
| slow | GPPPGPPP | 6 tips, never the same twice in a row |
| wild | PO-GPO-G | a hard wave counts with one star, no Freeze |
| shy | OPPGGPPG | 2 tips |
| small, close, halfout, dark | PPPPPPPP | close: Step back for 8 s, halfout: Move over for 8.8 s, dark: Too dark for 6.4 s, then full stars |
| confused | GPPPPPPP | one "other hand" tip |
| still | -------- | 0 hits, 0 stars |
| nobody | no task starts | 0 lights in 3,003 steps |
| good at 5 tracker results a second | PPPPPPPP | slow mode on |

- Lights on him while he is not seen: 0 in every film. Cue parts inside his head box: 0 of 12 films. Her ring and his ring together in every step of a task (her ring alone only in the 0.3 s fade-in).
- "Nearly" in the same step as the tracker result (0 to 0.1 s).
- Cost: the whole test page needs 3.7 ms a picture (slowest tenth 6 ms) on a 4 times slowed processor with the cues drawing. The cues alone were not measured apart. One 2D canvas, no 3D draw call.
- A truth hole found by my own test and fixed before round 1: the first version summed the tracker's shake into a "dance" and a statue got three stars for Freeze. Dancing is now counted in seconds of real travel.

## The games' own tests
| Test | Before | With the cues on |
|---|---|---|
| Wave 3 with New Nova, 21 pretend children | 21 of 21 | 21 of 21 (run twice) |
| Freeze 3 with New Nova, 17 pretend children | 17 end clean | 17 end clean, same holds for every child |
| After the last merge of main | | Wave: cooperative and nobody pass. Freeze: good 8 gold, statue 8 ice, no error |
NOT run: `all.cjs` (over 34 minutes here; its 4 old fails are on t-wave and t-up), `empty.cjs` (needs the real tracker, cannot load here), the screen audit `ui/audit.cjs`, laptop size.

## In the games
- nn-wave: gold ring on her and on him also while she shows (before: only in TOGETHER, three joint colours). The ring fills with the game's own seconds of good moving. Stars by how clearly he moved. Two guarded lines in `wave3show.js` leave out the game's old ring and its arrow while the smart cues are on. Step ALL THREE and PASS IT keep their own lights.
- nn-freeze: the rings fill while he dances ("danced enough" was shown nowhere), pause marks in the hold, stars on him for gold and silver. A statue gets the game's ice star and from the cues only a white sparkle. No line of `freeze3.js` was changed.
- Not solved: Freeze still shows its own long cards (step back, 12 words) beside the new pill. The game's own ice, shower and sparks stay, so a gold hold is busy. Wave keeps joint colours in its signs and thread.

## File name
The order says `live/mods/cues.js (new)`. That file exists since 27 Dec and Freeze and Energy use it. The new file is `mods/scues.js`. [CLI-FILL]

## Files
`public/n3d/live/mods/scues.js`, `scues-games.js`, `cueslab.js`, `live/cues5/kids5.js`, `live/cues-lab.json`; one entry each in `nn-wave.json`, `nn-freeze.json`; two lines in `wave3show.js`.
`tools/n3d/cues5/`: AUDIT.md (every cue of six games, 41 pictures), HOWTO-test.md, PLAN-CUES.md, run5.cjs, live5.cjs, tones.py, sheet5.sh, scores/.
Project docs: PLAN-CUES.md, SKILL-cues-trying.md (rules added), this report.

## Publish
Round 1: main `f33e043`, deployed, 5 of 5 new files the same on the live site, the live test page played with the good child (2 hits in 14 s, no error), nn-wave and nn-freeze opened without error.
Round 3 with the games: main `7837255`, then `8ba4999` (one more fix found on the live site: in play without any camera the pill said "Where are you?"; now it stays away). Lovable showed `8ba4999` as latest, deployed, published commit `8ba4999`. 8 of 8 changed files on the live site are the same as in the repo. Opened live: the test page with the good child (3 hits in 14 s, all three stars, no error), nn-wave and nn-freeze (cues loaded, no error, no failed request), both also answer with `?cues=old`. Nothing had to be put back. All pushes were normal pushes; main was merged before each one.

## Next, in this order
1. Refael on his phone: the test page first, then nn-wave and nn-freeze. Does the pill, the glass and the stars read at arm's length?
2. Judge nn-wave and nn-freeze with the new cues (not done).
3. The five open things above, then rounds 4 and 5.
4. Take Freeze's long cards out in favour of the pill and the help picture (needs the Freeze lane).
5. The other games (nn-up, nn-energy, rio-up) have the worst truth faults in the audit: an empty room fills the tower in nn-up and hears "too close" in nn-energy.
