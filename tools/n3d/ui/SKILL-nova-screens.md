---
name: nova-screens
description: The rules for every screen of Nova, New Nova and Rio on phone and laptop - which of three layouts a moment uses, how big the character and the player must be, where every button, badge, sign and bubble sits, and how each rule is measured by tools/n3d/ui/audit.cjs. Use before building, changing or judging any screen of a game, the home page, a card, a loading or error state, and whenever somebody says "mess", "too small", "covered", "cut off", "empty", "I can't see her".
---

# NOVA SCREENS: one look and you know what to do

Owner, 31 Dec 2026, after his own tests on phone and laptop: "UX and UI, for the characters' look and best visibility, size; now it's a mess. Run an agent that tests each screen, each one, till all pass, both mobile and laptop."

A screen is right when a child of 7 knows in one look **who is talking, what to do now, and where he is himself.** Everything else leaves the screen.

Order when things fight for room: **faces (hers, his) > the one thing to do now > the one message > controls > credits and badges.**

Every rule has a number. The test agent (`node tools/n3d/ui/audit.cjs`) measures the rules marked M on every screen at every size. The rules marked L are failed by one look at the picture sheet (a helper that built nothing looks as a designer, a mother and a child of 7).

## The test sizes
| Name | Window (points) | Pixel ratio | Why |
|---|---|---|---|
| his phone | 384 x 693 | 2.81 | the owner's Android, measured from his logs |
| phone tall | 390 x 844 | 3 | common iPhone |
| phone small | 360 x 780 | 3 | common Android |
| his laptop | 1536 x 826 | 1.25 | the owner's Windows Chrome window |
| laptop small | 1366 x 768 | 1 | most common laptop |
| desktop | 1920 x 1080 | 1 | big screen |

"Short side" below = the shorter side of the window in points. "Her pane" = the part of the screen that shows the character. "His pane" = the part that shows the camera picture.

## A. Three layouts, and when
A moment uses exactly one layout. The page says which one (`body[data-lay]` = `talk`, `copy`, `dance`, `duo`, `solo`, or `card`).

| Layout | When | Phone upright | Laptop |
|---|---|---|---|
| **TALK** (close-up) | hello, name, a question, her answer, praise, goodbye, placing ("step back") | her pane 60 % of the height on top, framed head to waist; his pane below | her pane 50 % left, framed head to waist; his pane right |
| **COPY** (side by side) | she shows, he copies: lesson parts, "together", "now you" | 50 / 50, she is framed on the body part that matters (arm wave: head to hips with both hands in the picture) | 50 / 50 |
| **DANCE** (he is the star) | the game itself, music on, freeze rounds, free dance | his pane 62 % of the height, hers 38 % on top, whole body | his pane 60 % of the width, hers 40 % |
| **DUO** (one room) | a game where he stands beside her in her room (Wave game, a magic moment) | one picture over the whole window, both from head to feet | the same |
| **SOLO** | before the camera is on: loading, start screen | she has the whole window, buttons at the bottom | the same |
| **CARD** | grown-ups check, end card (a card in his pane), errors without a stage | one card, centered, at most 560 points wide | the same |

- A1 (M) Every measured screen declares a layout, and the pane sizes fit the table within 6 % of the screen.
- A2 (L) The layout fits the moment: no full body far away while she only talks; no close-up while he must copy her arms.
- A3 (M) A change of layout takes 0.4 to 0.6 s, and at most one change in 3 s (no pumping). Never during a count or a freeze.
- A4 (M) The two panes together fill the whole window. No third area, no letterbox.

Source: skill lexi-ux-patterns pattern 1 (the size follows what matters in the moment); skill game-cues-lights layout laws (talk 66/34, game 60/40, change in 0.5 s). The exact shares 60/50/62 are [CLI-FILL]: chosen so that his pane never drops under rule C3 on a 693 point phone. Inside a lesson or a game a part where she only shows something keeps the layout it has (no pumping).

## B. The character is big enough to read
Face = the box the test takes from her head bone (`QA.boxes().face`): from the top of her hair to her collar. In TALK the engine frames her by this box (ui/layout.js sets 26 % of the short side), so the rule holds for any body, pose and pane.
| Layout | Face height at least | Whole body |
|---|---|---|
| TALK | 24 % of the short side (his phone: 92 points; his laptop: 198) | head to waist at least |
| COPY | 15 % of the short side (58 / 124) | the body part of the lesson fully inside her pane, with 4 % air |
| DANCE | 9 % of the short side (35 / 74) | head to feet inside her pane |

- B1 (M) Face height reaches the table.
- B2 (M) Her face box is fully inside her pane, at least 8 points from its edge. The top of her hair is not cut (hair that sticks out = 12 % of the box upward and sideways, measured on Nova).
- B3 (M) In COPY and DANCE the hands and feet the lesson needs are inside her pane (bones projected to the screen).
- B4 (L) Her face reads: light on the face, darker room behind the head, eyes visible, no part of the room (ring, lamp, speaker) growing out of her head.
- B5 (M) She stands out from the room: the middle brightness of her face box differs by at least 10 % from the ring of pixels around it (under 0.9 or over 1.1 times; never over 3, never under 0.33). Her room is light, so she is the darker, stronger coloured shape; the first version of this rule asked for a lighter face and was wrong for this room. [CLI-FILL]
- B6 (L) Camera height: at the height of her chest in COPY and DANCE, of her eyes in TALK. Never from below the hip (long legs, tiny head).

Source for the idea: lexi-ux-patterns ("closeup: both BIG"). The numbers are [CLI-FILL], set from the owner's complaint ("character is small") and what could be read on a 384 point phone picture; to be confirmed by his one look. QUESTION for the owner: is TALK close enough at 24 %?

## C. The player sees himself whole
- C1 (M) His head is never cut: the box of his head (from the tracker: ears, nose, a head height above the shoulders) lies inside his pane with at least 4 % of the pane height above it. Checked with the pretend players "far", "mid", "close" and "laptop seat".
- C2 (M) The camera picture fills his whole pane, edge to edge (cover, mirrored). It is never a box inside a pane: no camera picture smaller than 34 % of the window, no blurred copy beside it, no bars.
- C3 (M) His pane is at least 240 points high on a phone and at least 38 % of the width on a laptop.
- C4 (M) Empty area: in his pane, the part that shows neither camera picture nor a card is 0. On the laptop no area larger than 12 % of the window has a flat colour or a blur only.
- C5 (M) When his face fills more than 45 % of his pane he is too close: the screen is in the state "too close" (rule H4), not in a lesson.
- C6 (L) Cue lights sit on his joints, not beside them.

Source: his test of 31 Dec (REPORT-freeze-laptop-test2: "the camera picture shrinks into a box, his head is cut off, half of his side is an empty blur"); game-cues-lights ("full figure, never cropped", "zero black anywhere"). 34 %, 240, 45 % are [CLI-FILL].

## D. One message at a time
- D1 (M) At most ONE sign (big word) on the screen, at most 3 words, at most 14 letters.
- D2 (M) At most one speech bubble. A bubble and a sign together only when the sign is the thing to do and the bubble is her line about it; never two bubbles, never a bubble plus a note plus a sign.
- D3 (M) Her bubble has at most 2 lines on a phone (at most 80 letters); longer lines are cut into two bubbles in time, not made smaller than rule E1.
- D4 (M) A sign lies fully inside ONE pane. Nothing sits across the line between the panes, except the count dots.
- D5 (L) The sign says what to DO ("STEP BACK", "COPY ME", "FREEZE!"), in words a child of 7 reads.

Source: game-cues-lights law 2 (cue density kills, one concept at a time); the owner's fault list ("signs sit over the border of the two halves").

## E. Text and buttons
- E1 (M) Text is at least 16 points. Credits and legal lines may be 12, and only on the loading and start screen, the grown-ups card and the end card.
- E2 (M) Every button and every other thing to tap is at least 48 x 48 points, with at least 8 points between two of them.
- E3 (M) A button carries its WORD inside (or a picture plus a word). No button with a picture only, except home (a house) and close (X) which carry an aria-label.
- E4 (M) The words of a button lie inside the button, on one line, not cut (scroll width no larger than the box).
- E5 (M) No button is covered: the middle and the four corners of every button belong to the button (`elementFromPoint`).
- E6 (M) Contrast of text against what is behind it at least 4.5 to 1 (large text of 24 points or bold 19: 3 to 1; a button that cannot be used right now is free of this, as in WCAG). Text over the 3D picture or the camera always has its own plate or a dark outline; the test measures against the real pixels.
- E7 (M) No text leaves the window or its own box. Nothing is cut by the window edge.
- E8 (L) One font family (Baloo 2 for signs and buttons, Nunito for running text), three sizes on a screen at most.

Sources: WCAG 2.2 success criteria 1.4.3 (contrast 4.5:1 and 3:1 for large text), 2.5.8 (target size) and 2.5.5 (44 points, enhanced); Material Design 3 accessibility (48 dp touch targets, 8 dp apart); Apple HIG (44 points); 16 point body text: Material type scale "body large". Children hit less exactly than adults, so we take the larger of the published values (48).

## F. Fixed places (the same thing is in the same place in every game)
Phone upright (points from the edges of the window or pane). Laptop: the same corners of the same panes.
| Thing | Place | Size |
|---|---|---|
| Home (house) | top left of the window | 48 x 48 |
| State badge (Watching, Listening, Talking, FREEZE!) | top of HER pane, right of home | height 32, text 16 |
| Mic and Type | top right of her pane | 48 high, with their words |
| Speech bubble | bottom of HER pane, under her chin, above the band of the sign. One room: low on the floor, above the buttons | width at most her pane minus 16 |
| Sign (big word) | upright phone: on HER side of the line, in the band right above it (his head is right under the line), or under the top row when she is a close-up. Laptop: the top of HIS pane. One room: under the top row | one line |
| Stars or round dots | top right of HIS pane | 28 high |
| Next (yellow) | bottom right of his pane | at least 96 x 56 |
| Again or the second choice (white) | bottom left of his pane | at least 96 x 56 |
| Count dots | on the line between the panes, centered | |
| Credit line | loading and start screen, end card | 12, on its own plate |
| Site badge "Edit with Lovable" | bottom right of the window: measured on the live site 148 x 24, 12 from the right and the bottom edge (`audit.cjs --badge`); the test keeps a box of 152 x 28 plus 8 free | nothing of ours inside it |

- F1 (M) Each of these, when present, lies in its zone (the test knows the zones).
- F2 (M) Safe edges: nothing to tap or read within 8 points of the window edge, or inside `env(safe-area-inset-*)`.
- F3 (M) The site badge zone is free. Next sits above it (bottom offset 54).
- F4 (M) At most 2 buttons in the bottom row of his pane, at most 4 things in the top row.
- F5 (M) The bottom of the screen holds one row only. Credit line, test line and badge never pile up.

Source: lexi-ux-patterns patterns 2 and 4 (state badge on her tile; pause and exit always there); the owner's fault list of 31 Dec ("the yellow Next button is half hidden", "three small figure buttons without words", "the credit line, the test line and the site badge pile up at the bottom"). The badge box was measured on the live site on 31 Dec 2026.

## G. Nothing over a face
- G1 (M) No bubble, sign, button, badge or note overlaps her face box grown by her hair (35 % up, 15 % to each side).
- G2 (M) Nothing but cue lights overlaps his head box.
- G3 (L) No effect hides a face for longer than a blink (0.3 s).

Source: the owner ("speech bubble covers her hair"); test law 5 of tools/n3d/test ("nothing sits on her face").

## H. States that are not the game
Each has one picture, one line of at most 8 words, one button at most, and the character stays on the screen.
- H1 LOADING: her own first picture (Nova, New Nova or Rio: never another character), a line "Nova is coming", no button that cannot be tapped without saying why. Over 10 s: something moves.
- H2 ERROR (a file is missing, no net): the red banner of the page guard with a human sentence and "Try again". No code, no file name for families.
- H3 NO CAMERA and CAMERA REFUSED: his pane shows the friendly camera card with ONE yellow button "Turn my camera on" and a second quiet choice "Play with my finger". The card fills his pane.
- H4 TOO CLOSE: sign "STEP BACK", a dashed body outline that fills 70 % of his pane height, her line once. After 6 s without change: "Play close" appears as the white button.
- H5 NOBODY THERE: sign "COME BACK", she waves, nothing else. No praise, the clock of the game is held.
- H6 NO MICROPHONE or mic refused: the Mic button shows "Mic off" and a note of one line under the top row for 4 s; the game goes on with buttons.
- H7 GROWN-UPS and consent cards: CARD layout, text 16, two buttons with words, the kept-data line readable (contrast E6).
- H8 (M) No test words for families: "Log", "Test", "QA", "debug", "bot", the label "Type", a file name, a number with a unit of the machine ("fps", "ms") appear only when the address has `qa=` or `test=`. ("Type" as the name of the chat button is a test word: families get "Chat".)
- H9 (M) Every state above can be reached by the test (PLAN-SCREEN lists how) and passes A to G.

Source: the owner's fault list ("no test words for families"); CLAUDE.md law 4 of the games (no silent fallbacks, missing asset = red banner); SKILL-live (a character that shows a listening sign and does not hear is the worst bug).

## How it is tested
```
NODE_PATH=/opt/npm-tools/node_modules node tools/n3d/ui/audit.cjs               every page, every screen, six sizes
node tools/n3d/ui/audit.cjs t-wave3 384x693                                     one page, one size
node tools/n3d/ui/audit.cjs --out /dev/shm/out/ui --md table.md --sheets        table and picture sheets
node tools/n3d/ui/audit.cjs --ui rio-up                                         a page that has no "ui" key yet, with the rules on
node tools/n3d/ui/rejudge.cjs DIR --md table.md                                 saved measurements judged again by the rules of today (before and after by the same rules)
```
- The table has one line per screen and one column per size: PASS, or FAIL with the rule numbers (for example `E5 Next covered 40 %`).
- A sheet = all sizes of one screen side by side, with the measured boxes drawn: green = fine, red = the box that fails.
- Then the look: a helper that built nothing gets only the sheets and this skill, and answers for each sheet as a designer, a mother, a child of 7: "who talks, what do I do, where am I?" A wrong or missing answer fails the screen under the L rules.
- A screen passes only when both pass. A rule that cannot be met is written down with its reason in PLAN-SCREEN, never switched off silently.

## How a page gets the rules
One key in the page json: `"ui": 1`. The engine then loads `live/ui/ui.css` and `live/ui/layout.js`. `layout.js` decides the layout of the moment from the part of the game (a game may say it itself: `UI.say('talk' | 'copy' | 'dance')`, or bring a list `"ui": {"lay": [["^jam", "dance"]]}`), sets the share of her pane (split.js), and frames her (engine.js: close-up in TALK, room for the top row in the others). `ui.css` holds the places and sizes of rule D to G for the known things (ids in tools/n3d/ui/SCREENS.md). `&ui=1` in the address shows any page with the rules on, `&ui=off` without. Without the key a page is untouched.

## Traps already seen
- A phone held in the hand at 0.4 m: his face fills his pane and she is a doll far away. TALK layout plus H4 is the answer, not a smaller camera picture.
- 100vh is taller than what a phone shows: sizes come from `innerHeight` in pixels (split.js does this).
- The camera picture drawn into a small fixed canvas and stretched: the head leaves the top. The picture is drawn with "cover" around the tracked head, not around the middle of the frame.
- Words placed by hand per game: each game puts Next somewhere else. Only `UI.put` places things.
- Pictures of real people never go into the repo or a sheet: the test uses the drawn pretend child.
- (31 Dec) Two things at the same place look fine one by one: her bubble and the note of the microphone both wanted the band under her chin. The test sees it only when both stand; give every kind of message its own band.
- (31 Dec) A rule that is our own number ([CLI-FILL]) was wrong twice on the first day (face lighter than the room; hair 35 %). Look at the annotated picture before believing a red box, and write the change of the rule down here.
- (31 Dec) Text painted into a canvas (name tags, stars, words in the camera picture) is invisible to the measure. Only the look catches it.
