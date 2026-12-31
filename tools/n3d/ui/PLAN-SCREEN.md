# PLAN-SCREEN: every screen of Nova and friends, clean on phone and laptop (lane n41, started 31 Dec 2026, 16:46 Bangkok)

Owner's order, 31 Dec 16:11: "UX and UI, for the characters' look and best visibility, size; now it's a mess. Run an agent that tests each screen, each one, till all pass, both mobile and laptop."
Note: a second run of this task started at 11:29 UTC, saw the first one working, stood down and left a first version of this doc; its three findings (the empty blur is made in camPaint, Wave 3 has no `__cam`, rule B5 must work in both directions) are all built in. This is the version of the run that owns the lane.
Rules: project doc claude/SKILL-nova-screens.md (copy in the repo: tools/n3d/ui/SKILL-nova-screens.md). Branch lane/n41-screen of refael-ai-flow.

## What exists now
| Thing | Where | Job |
|---|---|---|
| The rules | claude/SKILL-nova-screens.md | 35 rules A to H, each measured (M) or looked at (L), sources named |
| The list of screens | tools/n3d/ui/screens.cjs, SCREENS.md | 15 pages, 80 runs, 389 screens, and how the test reaches each one |
| The test agent | tools/n3d/ui/audit.cjs, measure.js, rules.cjs, rejudge.cjs | walks every screen at six sizes, takes a picture, measures, writes a table and picture sheets |
| The shared layout | public/n3d/live/ui/layout.js, ui.css | places everything by the rules; on with the key `"ui": 1` in a page json |

## Every page and its screens
Full table with one line per screen and how it is reached: tools/n3d/ui/SCREENS.md in the repo. Short form:

| Page (play.html?c=) | Who | Lane | Screens | Runs (how the test gets there) |
|---|---|---|---|---|
| home | Nova | free | 33 | first visit, camera, name typed, a game picked; nobody answers, then "No name today"; back from a game (name known); no camera (finger); camera refused; nobody in the picture; sitting close (laptop seat); microphone on (pretend speech service); microphone refused; browser without speech recognition; a voice file is missing; reduced motion |
| t-wave3 | Nova | free | 53 | camera, good player; no camera (finger); too close, then steps back; too close, stays; nobody there; walks away in the lesson and in the game; stands still (no try); chat and the Next button in the lesson; camera refused; microphone on (pretend speech service); microphone refused; browser without speech recognition; a code file is missing; reduced motion |
| t-up | Nova | free | 48 | camera, good player; no camera (finger); no answer to the name question; name known from the door; nobody there; laptop seat (top half only); stands still (no try); walks away, chat, buttons; camera refused; microphone on (pretend speech service); microphone refused; browser without speech recognition; a code file is missing |
| t-energy | Nova | free | 44 | camera, good player; no camera (finger); no answer to the name question; name known from the door; too close (phone in the hand); nobody there; stands still (no try); walks away, chat, buttons; camera refused; microphone on (pretend speech service); microphone refused; browser without speech recognition; a code file is missing |
| t-magic | Nova | free | 21 | camera, good player; no camera (finger); nobody chooses, nobody there; walks away; camera refused; an animal file is missing |
| t-wave | Nova | free (old page, the door still opens it) | 19 | camera, good player; no camera (finger) |
| t-freeze | Nova | n38 | 31 | camera, good player; no camera (finger); never stops dancing; sitting close; nobody there |
| rio-up | Rio | n39 | 22 | camera, good player; too close; nobody there; no camera (finger) |
| rio-star | Rio | n35 | 7 | the buttons of the show page |
| nn-wave | New Nova | n34 | 24 | camera, good player; no camera (finger) |
| nn-up | New Nova | n34 | 24 | camera, good player; no camera (finger) |
| nn-energy | New Nova | n34 | 21 | camera, good player; no camera (finger) |
| nn-freeze | New Nova | n34 | 22 | camera, good player; no camera (finger) |
| nova-real | New Nova | n34 | 10 | the buttons of the show page |
| nova-star | New Nova | n36 | 10 | the buttons of the show page |

Not in the list yet: magic-demo, magic-demo-nn, magic-demo-rio (MAGIC's arrival and ending demo pages, made after the list was built) and the app pages under public/app (lane n42 APP). Old pages nobody is sent to are left out (t-up-talk, home-talk, t-freeze-old, nova-real-old, live.html pages).

Kinds of screen that are reached on the game pages: loading, start, name question, hello, placing (step in, farther away, play close), each lesson part (she shows, together), the game, a success, a miss, freeze rounds, the end line, the end screen, chat box open and her answer, Next and Again tapped, no camera (finger), camera refused and blocked, nobody there, walks away, too close, microphone on, heard, refused, no speech recognition, a missing file (red banner), reduced motion.

Screens that exist in code but the test cannot reach yet (reason in SCREENS.md): the grown-ups card of mods/guard.js (no family page loads it), the live-voice "Grown-up check" and all live-voice screens (need the stand-in voice service), "Opening the camera" texts, the hidden tab, recording on, the owner's test line.

## The six sizes
384x693 at 2.81 (his phone), 390x844, 360x780, 1536x826 at 1.25 (his laptop), 1366x768, 1920x1080.

## Work order
1. DONE. Skill and this plan.
2. DONE. Test agent, "before" table on main (commit 996afab): his phone 0 of 389, his laptop 0 of 389. Table: tools/n3d/ui/results/before-owner-sizes.md. The four other sizes were started and stopped after 746 of 1,556 screens (none passed) to free the machine for the fixes.
3. DONE (first round). Shared layout switched on for home, t-wave3, t-up, t-energy, t-magic. What it changes: see "What the shared layout does" below.
4. DONE (key only, not tuned). Rules on for t-wave (the page the door opens) and t-freeze; nn-wave, nn-up, nn-energy, nn-freeze get them through their base page. Their lanes had not pushed for over 40 minutes.
5. NEXT. The faults that are left on the five pages (list below), worst first; then Rio (rio-up has its own buttons and signs: `#rui`, `#ryou`, `#rme`), then the show pages (rio-star, nova-real, nova-star: test pages with rows of small buttons).
6. NEXT. The four sizes that are not the owner's: full run and fixes.
7. NEXT. Screens the test cannot reach (grown-ups card, live voice) with the stand-in voice service of tools/n3d/brain.
8. NEXT. The look on a real phone: one visit of the owner, his words go into the skill.

## What the shared layout does (key "ui": 1)
- TALK moments are a close-up: the engine frames her face at 26 % of the short side, under the top row; on a phone her pane is 60 % of the height.
- One layout per moment, said on the page (`body[data-lay]`): talk, copy, dance, duo (one room), solo (before the camera). It does not pump inside a lesson.
- Top row: home 48 x 48, state badge 16 points, Mic and Chat 48 high. "Type" is called "Chat".
- Her words: under her chin at the bottom of her pane, never under 16 points. The sign: on her side of the line on a phone, at the top of his pane on a laptop. Never across the line.
- Next and Again: at least 96 x 56 with their words, bottom corners of his pane, above the corner of the site badge.
- The end screen is one card in his pane; its words no longer lie on the child or on the camera card.
- Credit line: only on the loading and start screen and the end card, 12 points on a plate.
- Log, Send log and the recording question show only on a device with a test code (`nova.qa.v1`, or `?qa=`, `?log=1`).
- Home: name row and game buttons 48 high, game buttons two by two on a phone, the typing box in his pane.
- Energy: his camera picture always fills his side (the Freeze lane's `cues.fill`, switched on).
- Magic: every animal button carries its word.

## Fix lists for the other lanes (pictures in the repo, drawn pretend child only)
The fastest fix for a page built on the same shell (home row, chat, start add-on, split): put `"ui": 1` into its page json, then `node tools/n3d/ui/audit.cjs PAGE --sheets` and fix what is left. To look first without changing anything: add `&ui=1` to the address.

### FREEZE (n38): t-freeze
Already switched on by SCREEN (key in t-freeze.json). Left for the lane: the figure card `#fzcard` and the star row `#fzn` are not placed by ui.css yet.
Before, most common faults (screens x the two owner sizes):
- 56 x F2 "Ellie Rig (CC) Blender Found…" (#cr) is .. from the edge of the window, at least N
- 54 x E1 "Mic" (#lmic): letters of .. points, at least N
- 54 x E1 "Type" (#copen): letters of .. points, at least N
- 54 x E2 [Back to all games] (#dhome) is .. x N, a thing to tap is at least .. x N
- 54 x E2 "Mic" (#lmic) is .. x N, a thing to tap is at least .. x N
- 54 x E2 "Type" (#copen) is .. x N, a thing to tap is at least .. x N
- 54 x E2 "Mic" (#lmic) and "Type" (#copen) are .. apart, at least N
Pictures: `tools/n3d/ui/fix/t-freeze--name--384x693.jpg` (23 faults), `tools/n3d/ui/fix/t-freeze--name--1536x826.jpg` (21 faults)

### RIO-FILM (n39): rio-up
Own buttons and signs (`#rui`, `#ryou`, `#rme`, `#rnear`): ui.css sizes `#rui` and `#rnear` only. The loading picture is old Nova, not Rio (rule H1). 26 screens were not reached on main: the pretend child of riohd/kid.js is not taken into WATCH HIPS any more.
Before, most common faults (screens x the two owner sizes):
- 26 x H9 NOT REACHED: not reached: WATCH HIPS (waited .. s of game time; the page stands at dance | sign "" | bubble "", second N)
- 16 x F2 "Snow Rig (CC) Blender Founda…" (#cr) is .. from the edge of the window, at least N
- 14 x B5 her face does not stand out from the room around it (its brightness is .. times the room; it must be under .. or over N)
- 14 x F1 "Next" (#rui>button:nth-of-type(N)): it is .. x N, at least .. x N
- 14 x F1 "Snow Rig (CC) Blender Founda…" (#cr): the credit line belongs on the home page and the end card only
- 10 x A1 the page declares no layout (body[data-lay] is missing); this moment should be TALK
- 6 x A1 the page declares no layout (body[data-lay] is missing); this moment should be COPY
Pictures: `tools/n3d/ui/fix/rio-up--place-back--384x693.jpg` (9 faults), `tools/n3d/ui/fix/rio-up--place-back--1536x826.jpg` (7 faults)

### STAR-RIO (n35): rio-star
A test page: six buttons under 48 points, the label "Test", no pane for a player. For families it needs the game shell, or it stays a test page behind a test code.
Before, most common faults (screens x the two owner sizes):
- 14 x A4 there is no pane for the player: her picture takes the whole window
- 12 x B5 her face does not stand out from the room around it (its brightness is .. times the room; it must be under .. or over N)
- 12 x E2 "Face" (#sb>div:nth-of-type(N)>button:nth-of-type(N)) is .. x N, a thing to tap is at least .. x N
- 12 x E2 "Whole body" (#sb>div:nth-of-type(N)>button:nth-of-type(N)) is .. x N, a thing to tap is at least .. x N
- 12 x E2 "Dance" (#sb>div:nth-of-type(N)>button:nth-of-type(N)) is .. x N, a thing to tap is at least .. x N
- 12 x E2 "Talk" (#sb>div:nth-of-type(N)>button:nth-of-type(N)) is .. x N, a thing to tap is at least .. x N
- 12 x E2 "Smile" (#sb>div:nth-of-type(N)>button:nth-of-type(N)) is .. x N, a thing to tap is at least .. x N
Pictures: `tools/n3d/ui/fix/rio-star--face--384x693.jpg` (23 faults), `tools/n3d/ui/fix/rio-star--face--1536x826.jpg` (16 faults)

### NN-GAMES (n34): nn-wave
Gets the rules through its base page t-wave3 since today. Check her framing with the New Nova body (lens keys in "fit").
Before, most common faults (screens x the two owner sizes):
- 42 x E1 "Mic" (#lmic): letters of .. points, at least N
- 42 x E1 "Type" (#copen): letters of .. points, at least N
- 42 x E2 [Back to all games] (#dhome) is .. x N, a thing to tap is at least .. x N
- 42 x E2 "Mic" (#lmic) is .. x N, a thing to tap is at least .. x N
- 42 x E2 "Type" (#copen) is .. x N, a thing to tap is at least .. x N
- 42 x E2 "Mic" (#lmic) and "Type" (#copen) are .. apart, at least N
- 42 x H8 the test word "Type" is on the screen for families: "Type" (#copen)
Pictures: `tools/n3d/ui/fix/nn-wave--nocam-hello--384x693.jpg` (19 faults), `tools/n3d/ui/fix/nn-wave--nocam-hello--1536x826.jpg` (15 faults)

### NN-GAMES (n34): nn-up
Gets the rules through t-up.
Before, most common faults (screens x the two owner sizes):
- 44 x F2 "Spring Rig (CC-BY) Blender F…" (#cr) is .. from the edge of the window, at least N
- 42 x E1 "Mic" (#lmic): letters of .. points, at least N
- 42 x E1 "Type" (#copen): letters of .. points, at least N
- 42 x E2 [Back to all games] (#dhome) is .. x N, a thing to tap is at least .. x N
- 42 x E2 "Mic" (#lmic) is .. x N, a thing to tap is at least .. x N
- 42 x E2 "Type" (#copen) is .. x N, a thing to tap is at least .. x N
- 42 x E2 "Mic" (#lmic) and "Type" (#copen) are .. apart, at least N
Pictures: `tools/n3d/ui/fix/nn-up--name--384x693.jpg` (21 faults), `tools/n3d/ui/fix/nn-up--name--1536x826.jpg` (20 faults)

### NN-GAMES (n34): nn-energy
Gets the rules through t-energy.
Before, most common faults (screens x the two owner sizes):
- 38 x F2 "Spring Rig (CC-BY) Blender F…" (#cr) is .. from the edge of the window, at least N
- 36 x E1 "Mic" (#lmic): letters of .. points, at least N
- 36 x E1 "Type" (#copen): letters of .. points, at least N
- 36 x E2 [Back to all games] (#dhome) is .. x N, a thing to tap is at least .. x N
- 36 x E2 "Mic" (#lmic) is .. x N, a thing to tap is at least .. x N
- 36 x E2 "Type" (#copen) is .. x N, a thing to tap is at least .. x N
- 36 x E2 "Mic" (#lmic) and "Type" (#copen) are .. apart, at least N
Pictures: `tools/n3d/ui/fix/nn-energy--name--384x693.jpg` (24 faults), `tools/n3d/ui/fix/nn-energy--name--1536x826.jpg` (21 faults)

### NN-GAMES (n34): nn-freeze
Gets the rules through t-freeze.
Before, most common faults (screens x the two owner sizes):
- 40 x F2 "Spring Rig (CC-BY) Blender F…" (#cr) is .. from the edge of the window, at least N
- 38 x E1 "Mic" (#lmic): letters of .. points, at least N
- 38 x E1 "Type" (#copen): letters of .. points, at least N
- 38 x E2 [Back to all games] (#dhome) is .. x N, a thing to tap is at least .. x N
- 38 x E2 "Mic" (#lmic) is .. x N, a thing to tap is at least .. x N
- 38 x E2 "Type" (#copen) is .. x N, a thing to tap is at least .. x N
- 38 x E2 "Mic" (#lmic) and "Type" (#copen) are .. apart, at least N
Pictures: `tools/n3d/ui/fix/nn-freeze--name--384x693.jpg` (22 faults), `tools/n3d/ui/fix/nn-freeze--name--1536x826.jpg` (21 faults)

### NN-GAMES (n34): nova-real
A test page: the buttons "Old Nova / New Nova" and the row of moves are under 48 points and under 16 points, the label "Test", the bubble "Loading today's Nova" over her head.
Before, most common faults (screens x the two owner sizes):
- 20 x A4 there is no pane for the player: her picture takes the whole window
- 18 x E1 "Old Nova" (#ab>button:nth-of-type(N)): letters of .. points, at least N
- 18 x E1 "New Nova" (#ab>button:nth-of-type(N)): letters of .. points, at least N
- 18 x E1 "Test" (#rt>i): letters of .. points, at least N
- 18 x E2 "Old Nova" (#ab>button:nth-of-type(N)) is .. x N, a thing to tap is at least .. x N
- 18 x E2 "New Nova" (#ab>button:nth-of-type(N)) is .. x N, a thing to tap is at least .. x N
- 18 x E2 "Old Nova" (#ab>button:nth-of-type(N)) and "New Nova" (#ab>button:nth-of-type(N)) are .. apart, at least N
Pictures: `tools/n3d/ui/fix/nova-real--talk--384x693.jpg` (43 faults), `tools/n3d/ui/fix/nova-real--hello--1536x826.jpg` (40 faults)

### STAR-NOVA (n36): nova-star
As nova-real. The loading picture is old Nova (play.html swaps it only for nn- and nova-real).
Before, most common faults (screens x the two owner sizes):
- 20 x A4 there is no pane for the player: her picture takes the whole window
- 18 x E1 "Old Nova" (#ab>button:nth-of-type(N)): letters of .. points, at least N
- 18 x E1 "New Nova" (#ab>button:nth-of-type(N)): letters of .. points, at least N
- 18 x E1 "Listen" (#div:nth-of-type(N)>button:nth-of-type(N)): letters of .. points, at least N
- 18 x E1 "Wait" (#div:nth-of-type(N)>button:nth-of-type(N)): letters of .. points, at least N
- 18 x E1 "Rest" (#div:nth-of-type(N)>button:nth-of-type(N)): letters of .. points, at least N
- 18 x E1 "Well done!" (#div:nth-of-type(N)>button:nth-of-type(N)): letters of .. points, at least N
Pictures: `tools/n3d/ui/fix/nova-star--talk--384x693.jpg` (60 faults), `tools/n3d/ui/fix/nova-star--talk--1536x826.jpg` (58 faults)

### MAGIC (n40): loading and ending
- Loading: the credit line was 10 points at 1.7 to 1 contrast and lay in the corner of the site badge. SCREEN moved it to the top on a plate while the page loads (play.html, one css rule).
- Loading picture: Rio pages and nova-star still show old Nova first (rule H1).
- Ending (bye.js): on the laptop end screen the measure found no words of it. The look has to judge it; put its words into elements with ids so the test can measure them.

## What is still red on the five pages, and why (after the first round)
- B5 in the Wave game (one room): her face is 0.91 to 0.96 times the brightness of the room, so she does not stand out. Needs light on her or a darker wall behind her in that shot.
- C1 at "he stepped back" in Wave 3: the game takes him in when his head touches the top edge of his pane. The placing check should ask for 4 % of room above his head.
- C2 and C4 in Up Groove (4 % of his pane without picture) and in Wave 3's goodbye: the game's own camera painter leaves a strip. The cure is the Freeze lane's `fillFrame` (cuekit.js) for every game.
- H8 in every "file missing" screen: the red banner names the file ("wave3.js", "lines.json"). For families it should say "Something did not load. Try again." and keep the file name for a device with a test code. File: mods/guard-boot.js.
- Magic: the animal buttons sit across the line between the panes on a phone (the game places them around his body); "Another animal / Dance with Nova / Back to me" are three buttons in one row (rule F4 allows two); the picture card on a laptop.
- Home with a child who sits very close: the game buttons lie over his face. The door has no "step back" state.
- Home: a picked game button grows for a moment and touches its neighbour (4 points apart).
- A long state word ("Looking for you") is cut on a 384 point phone.
- A3 (change of layout in 0.4 to 0.6 s) is not measured: the pane changes in one step today.
- The numbers of the last run stand in claude/REPORT-SCREEN-2026-12-31.md.

## Needs money or Refael
| What | Why | Cost |
|---|---|---|
| The dark "Edit with Lovable" badge, bottom right | it takes the corner where Next belongs; hiding it is a setting of a paid Lovable plan | Lovable plan price, to be checked by the product manager |
| One look by Refael on his phone and his laptop | three numbers are our own choice: close-up size (24 % of the short side), pane shares (60 / 50 / 38), bubble length | 5 minutes |
| QUESTION: is the close-up in TALK close enough, and may the state badge be shortened ("Looking")? | rules B1 and E7 | none |
| QUESTION: should the door open the new Wave (t-wave3) instead of the old one (t-wave)? | home.json still names t-wave | none |
| Recorded lines if a bubble must be cut in two | rule D3 (two lines); longer lines need two voice files | ElevenLabs credits per line |
| Baloo 2 and Nunito as files on our own site | the pages name the fonts but do not load them; a phone without them shows its system font | free fonts (OFL), no money; a decision |
