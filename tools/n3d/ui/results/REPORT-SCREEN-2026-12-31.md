# REPORT SCREEN: every screen measured, first round of fixes live (lane n41, 31 Dec 2026)

Owner's order, 16:11 Bangkok: "UX and UI, for the characters' look and best visibility, size; now it's a mess. Run an agent that tests each screen, each one, till all pass, both mobile and laptop."
This run: 16:46 to about 01:30 Bangkok. Not all screens pass yet. What is left is written down below with its reason.

## The numbers
Machine test, the owner's two sizes (his phone 384 x 693, his laptop 1536 x 826), judged before and after by the same rules:

| | Before (main, commit 996afab) | After round 1 (live now) |
|---|---|---|
| All 15 pages | **0 of 778** | **451 of 712** |
| His phone | 0 of 389 | 219 of 356 |
| His laptop | 0 of 389 | 232 of 356 |

After has 66 screens fewer: in the family view (page key "fam" of the other SCREEN session) the Mic, Chat and Log screens no longer exist.

| Page | Phone before | Phone after | Laptop before | Laptop after |
|---|---|---|---|---|
| home | 0 of 33 | 22 of 26 | 0 of 33 | 16 of 26 |
| t-wave3 | 0 of 53 | 37 of 45 | 0 of 53 | 37 of 45 |
| t-up | 0 of 48 | 27 of 39 | 0 of 48 | 28 of 39 |
| t-energy | 0 of 44 | 26 of 35 | 0 of 44 | 25 of 35 |
| t-magic | 0 of 21 | 9 of 21 | 0 of 21 | 11 of 21 |
| t-wave | 0 of 19 | 5 of 19 | 0 of 19 | 14 of 19 |
| t-freeze | 0 of 31 | 21 of 31 | 0 of 31 | 27 of 31 |
| rio-up | 0 of 22 | 1 of 22 | 0 of 22 | 1 of 22 |
| rio-star | 0 of 7 | 0 of 7 | 0 of 7 | 1 of 7 |
| nn-wave | 0 of 24 | 24 of 24 | 0 of 24 | 24 of 24 |
| nn-up | 0 of 24 | 18 of 24 | 0 of 24 | 17 of 24 |
| nn-energy | 0 of 21 | 15 of 21 | 0 of 21 | 14 of 21 |
| nn-freeze | 0 of 22 | 14 of 22 | 0 of 22 | 15 of 22 |
| nova-real | 0 of 10 | 0 of 10 | 0 of 10 | 1 of 10 |
| nova-star | 0 of 10 | 0 of 10 | 0 of 10 | 1 of 10 |

The four other sizes (390x844, 360x780, 1366x768, 1920x1080), after, pages done in this run: home 75 of 100, t-energy 96 of 140, t-up 105 of 156, t-wave3 137 of 180 = 413 of 576. Their "before" run was stopped after 746 of 1,556 screens (none passed) to free the machine.

Most common faults before: A1 750 · E1 702 · E2 668 · H8 620 · F1 586 · F2 278 · B1 197 · E7 115 · F5 85 · A4 78.
Most common faults after: A1 94 · F1 81 · B5 64 · E1 60 · E2 56 · H8 46 · H9 32 · C4 30 · C2 25 · B3 20.

The look (a helper that built nothing, as designer, mother and child of 7, five pages, 326 pictures): phone 77 of 164 pass, laptop 81 of 162 pass. It is stricter than the machine: one "no" fails a screen. Its table: tools/n3d/ui/results/LOOK-after-round1.md.

So the honest state: the machine says 63 % of the screens are clean, the eye says about half of the five main pages. Before, the machine said none.

## What was built
- claude/SKILL-nova-screens.md: 35 rules with sources; changed three times on day one where our own numbers were wrong (written in the skill).
- claude/PLAN-SCREEN.md: 15 pages, 389 screens, how each is reached, work order, fix lists, the money list.
- tools/n3d/ui/: screens.cjs (the list), measure.js, rules.cjs, audit.cjs (the test agent), rejudge.cjs (old measurements by today's rules), SCREENS.md, fix/ (18 pictures for the other lanes), results/ (tables).
- public/n3d/live/ui/layout.js and ui.css: the shared layout, on with `"ui": 1`. Three small hooks: engine.js (loads it; frames her), split.js (share of her pane), play.html (credit line while loading).

## What changed on the live pages (home, t-wave3, t-up, t-energy, t-magic; key also on t-wave and t-freeze, and through them on the New Nova games)
1. When she talks she is a close-up (face 26 % of the short side); on a phone her half is 60 % of the height.
2. Home 48 x 48, state badge 16 points, Mic and Chat 48 high; "Type" is "Chat".
3. Her words under her chin, never under 16 points. The sign no longer sits across the line between the halves.
4. Next and Again at least 96 x 56 with the word inside, clear of the site badge corner.
5. Credit line only on the loading, start and end screen, readable. Log, Send log and the recording question only on a device with a test code.
6. Home: name row and game buttons 48 high, game buttons two by two on the phone.
7. Energy: his camera picture always fills his side. Magic: every animal button has its word.

Published twice (commits 11ff5d91 and c07e49c7 on main; Lovable shows 38ec3c7e, which holds both). 12 of 12 changed files on the live site are the same as in the repo (play.html differs only by Lovable's own badge code). Seven live pages opened in a browser with a pretend camera: all start, no error, no missing file.
Game tests after the change: Up Groove, Energy, home, Freeze, old Wave (tools/n3d/test/all.cjs, quick set, 45 cases) pass; Wave 3 robots 21 of 21. The full all.cjs (both sizes, long robots) was not run: it needs about two hours on this machine.

## What is NOT good yet (worst first; the look's words)
1. The end of a game. In the test picture the end screen shows no goodbye and no button. My own dark end card made it worse and is taken out again (second publish). MAGIC's ending card (bye.js) is not reached by the test, so the end is NOT verified. First thing for the next run: play one game to the end on the live site and look.
2. Error screens name files ("wave3see.js", "lines.json (404)"). mods/guard-boot.js needs a family sentence and "Try again".
3. Magic is outside the system: no home button, no state badge, three buttons in one row, animal buttons across the line, one black half on the laptop (again-pick).
4. Things on the child's face: the head ring, shoulder rings, the catch burst, the light trail, "TIGER!", and the game buttons when he sits close. Needs a keep-out zone around his head in the cue code of each game.
5. "Again, or a new game?" is asked with no two buttons to tap.
6. The name question looks different on home and in the games; in Up Groove and Energy it lies on her body.
7. In Up Groove and Energy she is still small on the phone while he must copy her (the close-up is only on for talk moments; the copy shots are the games' own).
8. One-room Wave game on the laptop: her bubble lies on the players' legs.
9. Laptop: some talk moments have no bubble, some signs exist only on the phone.
10. Rio (rio-up 1 of 22), the show pages (rio-star, nova-real, nova-star: about 0 of 10) and the old Wave page (t-wave) are not fixed. On t-wave a family still meets the "Grown-up check" wall of text, and the door opens t-wave, not the new Wave.
11. Rules still red on the five pages: her face does not stand out in the Wave game room (B5), a strip without camera picture in Up Groove (C2, C4), the state word "Looking for you" is cut on the phone.
12. A3 (the change of layout takes half a second) is not built: the pane changes in one step.

## Not verified, said plainly
- No real phone, no real camera, no real child: everything was measured with a drawn pretend child in a test browser.
- The end screen with MAGIC's ending (point 1).
- Speed on his phone and laptop with the new framing (one more calculation per picture, small).
- The four other sizes for the pages outside the five.

## Another session on the same lane
A second SCREEN run stood down at 11:50 UTC. A third session pushed the family view (key "fam", live/ui/family.js) to this lane and to main at 12:40 and 13:05 UTC; it is merged and kept. It did not touch layout.js, ui.css or tools/n3d/ui.

## Needs money or Refael
See claude/PLAN-SCREEN.md, last table: the Lovable badge (paid plan), his one look at the close-up size, whether the door should open the new Wave, the fonts.
Nothing was spent in this run. No Lovable chat, no posts, no keys or pictures of real people in the repo.

## Next run, in this order
1. Play to the end on the live site, fix the end screen (one card: her close-up, one line, Again, All games).
2. Family sentence for errors. 3. Keep-out zone around his head. 4. Magic into the system. 5. One name box. 6. Copy shots closer on the phone. 7. Rio and the show pages. 8. The look again, then the owner on his phone.
