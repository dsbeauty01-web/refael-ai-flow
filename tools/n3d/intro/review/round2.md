# Round 2 review: loading intro (New Nova, Nova, Rio)

Outside review, **picture only**. I cannot hear, so every sound (squeak, shimmer, steps, boing, swish, drum roll, giggle, chord, hello) is unjudged.

How I looked: all three films, both overview sheets, 10 to 12.5 fps tiles of all nine entrances, full-size strips of the doubtful moments, the wait at 1 frame per second, a measurement of the bright arc every 0.5 s (intro-nn), and ffmpeg freeze detection on all three films. Times are seconds in the film named. My tiles are in `/dev/shm/w/out/round2/review/`.

## Scores (round 1 in brackets)

| Judge | (a) fun while waiting | (b) know what to do | (c) entrance wow | (d) speed, never frozen |
|---|---|---|---|---|
| Child of 6, cannot read | 8 (7) | 7 (5) | 7 (7) | 7 (7) |
| Active child of 8 | 7 (6) | 7 (6) | 7 (6) | 7 (7) |
| Mother | 8 (7) | 7 (7) | 7 (7) | 6 (6) |
| Game animator | 7 (6) | 7 (6) | 6 (5) | 7 (7) |

Better than round 1 on most cells, but only 2 of 16 cells reach the goal of 8. The wait is nearly there. The entrances and the slow-case ring are not.

**Rio is clearly worse on entrance 1** (animator 5, children 6). His page also still shows a "Loading Nova…" pill. New Nova and Nova are about equal; Nova's entrance 3 is a little better than New Nova's.

## The single worst thing

**The ring still looks stuck for 8 seconds on slow internet.** In intro-nn the bright arc grows from 0 to about a quarter of the visible ring between 1.0 and 2.5 s, then does not move from 2.5 s to 10.5 s (my count of lit ring samples: 21 to 27 of 107 the whole time), then jumps to about 55% at 11 to 12.5 s. The sheets show the same shape for Nova and Rio. Round 1 measured it flat for 12 s, so this is shorter but the same fault.

The running bead does not rescue it. I traced bright spots round the ring frame by frame (5 to 8 s) and found one moving only in a few frames. At full size I could not tell it from the many drifting sparkles. A mother watching the ring sees no progress for 8 s.

## The 8 faults of round 1

| # | Round 1 fault | Now | Evidence |
|---|---|---|---|
| 1 | Entrance 1 is not an entrance | **Partly** | New Nova and Nova: a round door now grows in the ring (nn 14.8 to 15.5, nova 13.9 to 14.6) and she grows inside it, so she no longer pops in. But she does not visibly step through, the door edge cuts her legs at the shin for about 0.5 s, and it ends with a wipe and a one-frame jump to the close-up. Rio: the stand-vanish-slide pop is gone and the glow is now at the left edge, but there are new problems (fault 2 below). |
| 2 | Ring flat in the slow wait | **Not fixed** | Flat 2.5 to 10.5 s (was 0.5 to 12.5 s). See the worst thing. |
| 3 | Curtain opens in one frame, animals do not pull, no laugh | **Partly** | It now opens over about 0.25 s with the animals moving apart (nn 33.68 to 33.92), a 0.5 s tug hold is visible, and the laugh reads: eyes shut, arms up, two "ha!". But the closing is still 2 frames and "caught dancing" is not visible (fault 3 below). |
| 4 | Floor glow across the face in entrance 2 | **Fixed** | The glow is gone before the head rises in all three (nn 24.0, nova 23.1, rio 22.3). The first view is still the back of the head. |
| 5 | Nothing says "tap the animals" | **Partly** | A white finger now shows under the bunny (nn 3.0 to 4.2) and on the monkey (nn 20.6 to 21.8), and the animals are bigger (about 100 px). But it shows once, for about 1.3 s, and I saw none in any second-visit scene. |
| 6 | Tapped bunny covers the tip text | **Fixed** | nn and rio 3.0: the bunny jumps to below the card and does not touch it. |
| 7 | "Loading Nova…" pill on Rio's page | **Not fixed** | intro-rio 0.6 to 0.9 (about 0.3 s) and one frame at 26.56. The credit-line part is the other team's known issue; the pill may be the same root. |
| 8 | Style and staging consistency | **Mostly not fixed** | Still mixed flat and painterly animals. The hello close-up still slices a bunny and a green toy at the edges. A ghost of the credit still sits bottom left. Fixed: "Crank the sound up" is now "Sound way up", and the 1 s stills at scene ends are gone. |

## Faults now, in order of harm

1. **Ring flat for 8 s on slow internet, bead not readable** (all three films, 2.5 to 10.5 s). As above. The ring is also cut by the right screen edge, and the lower third sits behind the animals.

2. **Rio's entrance 1 is still the weakest entrance** (intro-rio 13.8 to 16.9).
   - The left-edge glow runs 13.8 to 15.0, which is right.
   - Then a white door hole opens in the centre of the ring (15.24 to 15.32). That is New Nova's door, and it points at the wrong place.
   - Then the room is empty with nothing happening for about 0.5 s (15.40 to 15.88).
   - Then he crosses in about 0.24 s (15.88 to 16.12) in a stiff standing pose: no lean, no skid, no overshoot.
   - The collar glint (16.68 to 16.92) is a white star that sits over his chin and lower lip for about 0.2 s.

3. **Entrance 3: the closing is too quick to read, and nobody is "caught dancing"** (nn 33.12 to 34.7, nova 32.0 to 33.7, rio 29.2 to 30.9).
   - The curtain goes from open to shut in 2 frames (about 0.1 s) and the animals jump from the sides to the centre in the same 2 frames. No run is visible.
   - When it opens, New Nova and Rio are standing in the neutral pose (nn 33.76 to 34.3, rio 30.0 to 30.5). Only Nova gives a sideways "oh!" glance (nova 32.8 to 33.0), which is the best beat of the three.
   - The arms-up lasts about 0.25 s (nn 34.48 to 34.64, rio 30.6 to 30.7), too short to register.
   - Rio's version had only about 0.4 s of build-up before the curtain (`chargeMs` 443 in rio-3.json, against about 1.8 s for the others).

4. **Entrance 1 for New Nova and Nova is a growing window, not a walk** (nn 14.96 to 15.92, nova 14.1 to 14.9).
   - The door edge cuts her at the shin from nn 14.96 to 15.36, and her legs look bunched as if she were sitting.
   - The feet appear only at 15.44.
   - The door then wipes over the whole screen (15.52 to 15.6), and one frame later she jumps from full body to knee-up (15.84 to 15.92).
   - I see at most one small step. The idea reads, and it is far better than round 1, but the body does not act it.

5. **The tap hint is brief and missing on the second visit.** The finger comes about 1.4 s after the animals, stays about 1.3 s and never returns (nn 3.0 to 4.2 of a 13 s wait). In the three second-visit scenes there is no finger and no tip. The ring is empty except for two small round badges (pink star, teal wave or orange arrow) that I still cannot interpret (nn 28.9 to 33, rio 26.9 to 29).

6. **Slow start: white page, then a text pill.** On slowed internet the film is blank white from 0 to 0.7 s, then a dark page with a gold "Loading Nova…" pill for 0.3 s (also on Rio's page), then a flat purple and beige placeholder until the room arrives at about 1.8 s. This matches the measured first picture of 0.9 to 1.0 s. It is short, but it is exactly the text-only loading look the intro was meant to replace. (For the first half second the credit line also names another character's rig; that is known and owned elsewhere.)

7. **The helpers change species at the hello.** In every film the animals that did the show fade out and a different pair is in the room: a plush bunny and a green toy, sliced by the bottom corners (nn 24.0 with monkey + dragon, nn 34.0 with frog + tiger, rio 15.4). The curtain-pulling frog and tiger turn into a bunny within 0.3 s.

8. **Landings and framing are still samey, and there are small cuts.**
   - Entrances 1 and 2 end in the same foot sparkle ring and the same close-up.
   - There is a one-frame camera jump after each landing (nn 25.36 to 25.44, rio 31.0 to 31.1).
   - Entrance 2 still spends its first 0.3 s on the back of the head (nn 24.24 to 24.48, rio 22.5 to 22.7), and the room is empty for about 0.25 s before the head appears (nn 24.0 to 24.16).
   - The tapped bunny tumbles half off the left screen edge (nn 7.4, 9.0).

## What is good

- The wait is now fun: bigger animals, constant acts (peek, sweep, stretch, tumble), clear tap reactions, and tips that are readable and understandable without reading.
- "Still coming" and "You came back!" both read at a glance.
- Entrance 2 is clean: floor glow, rise, turn, dust at the feet, settle.
- The laugh in entrance 3 is now visible without sound, and the "ha!" marks sit beside the shoulders, clear of the face.
- Freeze detection found nothing over 0.6 s inside any show or entrance. The first word comes 1 to 3 ms after landing.
- The tap lag figures in the logs agree with the brief (first tap 36 to 107 ms, later taps 1 to 33 ms).

## Rule checks

| Rule | Result | Evidence |
|---|---|---|
| Tip text at most 4 words | **Pass** | Every tip seen is 3 or 4 words: "2 big steps back", "Show your whole body", "Turn the sound up", "Make room to dance", "Back up 2 steps", "Whole body in view", "Sound way up", "Clear the floor". Signs are 2 and 3 words. |
| Nothing ever covers a face | **Fail (narrow)** | Rio's collar glint sits over his chin and lower lip for about 0.2 s (intro-rio 16.68 to 16.92). Everything else is clear: the floor glow is fixed, the tips, signs and "ha!" stay off faces, and the curtain edge crossing the face while it opens (nn 33.76) is the reveal itself. The tumbling bunny's face is cut by the screen edge at nn 7.4, which is cropping, not covering. |
| Ring shows progress and never looks stuck | **Fail in the slow case** | Arc flat from 2.5 to 10.5 s (intro-nn, measured), and the bead is not distinguishable from the sparkles. Pass in the quick scenes, where the arc visibly grows (rio 20.0 to 21.7). |
| Nothing looks frozen for more than 1 s | **Pass (narrow)** | No freeze over 0.6 s in any show or entrance. Longest dead moments: Rio's empty room for 0.5 s (15.40 to 15.88), and the slow start, which is 0.7 s of white plus 0.3 s of pill, about 1.0 s before any ring. |
| Each entrance has an anticipation and a landing | **Pass, with weak spots** | Entrance 1: glow 1.2 to 1.7 s, then foot sparkle. Entrance 2: floor glow 0.4 to 1.6 s, then dust and settle. Entrance 3: curtain shut and tug 0.5 s, then arms up and "ha!". Weak: Rio's entrance 1 has a stray centre door and a 0.5 s gap, Rio's entrance 3 had 0.4 s of build-up, and every curtain closes in 0.1 s. |
| The three entrances really look different | **Pass** | Growing door (or side slide for Rio), rise with a spin from the floor, curtain with a laugh. Entrance 3 now has its own ending; 1 and 2 still share theirs. |
| Best entrance per character | New Nova: **2** (pop with spin). Nova: **3** (curtain; her sideways glance makes "caught" readable). Rio: **2** (pop with spin). | Entrance 1 is the weakest for all three, and it is the one shown after the longest wait. |
