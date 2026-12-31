# Round 4 review: loading intro (New Nova, Nova, Rio)

Outside review, **picture only**. I cannot hear, so every sound is unjudged.

How I looked: all three films; 1 fps overview sheets; 10 fps tiles of all nine entrances; 25 fps tiles of the doubtful moments; the star row cropped every 0.25 to 0.5 s through all three slow scenes and the quick and second-visit scenes; full-size frames of the wait; ffmpeg freeze detection on all three films. Times are seconds in the film named. My tiles are in `/dev/shm/w/out/round4/review/`.

## Scores (round 3 in brackets)

| Judge | (a) fun while waiting | (b) know what to do | (c) entrance wow | (d) speed, never frozen |
|---|---|---|---|---|
| Child of 6, cannot read | 8 (8) | 8 (8) | 8 (8) | 8 (8) |
| Active child of 8 | 7 (7) | 8 (8) | 8 (8) | 8 (7) |
| Mother | 8 (8) | 8 (8) | 8 (8) | 8 (7) |
| Game animator | 8 (8) | 8 (7) | 7 (7) | 8 (7) |

14 of 16 cells reach 8 (round 3: 10 of 16). The two that do not:

- **Active 8, fun (7):** unchanged. 13 s on slow internet is still three acts to watch and a tap that gives a wiggle. Nothing builds up from tap to tap.
- **Animator, entrance wow (7):** New Nova's entrance 1 is still a standing figure faded in and scaled up, and the girls' faces do not laugh in entrance 3.

The animator's speed 8 is a low 8: the stars step, they do not fill (see fault 4).

## The single worst thing

**New Nova's entrance 1 is still not a walk (nn 15.0 to 15.9).** It follows the longest wait, so it is the entrance a child on a slow phone gets.

- She now fades in inside the light over about 0.3 s, in the centre (15.08 to 15.4). That part is fixed.
- She stands with her feet together and arms down the whole time. There is no step.
- She gets bigger because the picture is scaled and the round wipe opens (15.4 to 15.7), then the view jumps to the close-up (15.8).
- Nova, on the same entrance, shifts her legs and steps forward (nova 16.3 to 16.8). New Nova does not.

## The 8 faults of round 3

| # | Round 3 fault | Now | Evidence |
|---|---|---|---|
| 1 | Arc looks stuck 1.0 to 12.5 s | **Fixed, by the stars** | Five stars sit in the middle, fully on screen. New stars light at about 1.0, 4.8, 9.0, 12.8 s (nn); 0.7, 4.5, 8.0, 12.0 s (rio); 1.0, 5.0, 9.5, 13.5 s (nova). The newest star is pale and pulses. Longest time with the same count: about 4.5 s. The arc itself is unchanged and still cut by the screen edge. |
| 2 | New Nova's entrance 1 a pop-in and stiff stand | **Partly** | The pop-in is gone: 0.3 s fade, centred (nn 15.08 to 15.4). The stiff stand is not: no step, feet together. See the worst thing. |
| 3 | Light pays off with an empty door | **Fixed** | Both girls are first seen as a pale shape inside the glow (nn 15.08 to 15.4, nova 16.0 to 16.4). No empty grey disc. |
| 4 | Rio's entrance 1: hard cut and empty room | **Mostly fixed** | A one-frame round wipe now sits at the cut (rio 14.0). The empty room is about 0.2 s (14.2 to 14.36), was 0.35 s. Ring, glow and comet still go in one step. |
| 5 | Tiger covers the frog's face at the curtain | **Fixed** | The two stand apart in front of the shut curtain in all three films (rio 28.5 to 28.9, nn 33.0 to 33.3, nova 32.9 to 33.3). Still nobody grips the cloth, and the tug is a tiny wiggle of the seam (nova 33.0). |
| 6 | Unreadable badges; finger points at the floor | **Fixed, one part not shown** | The badges are gone; the frog has a ribbon streamer (it floats above the frog, not in its hand: nn 30.6, rio 26.9). The finger stays at the animal's feet (nn 1.7 to 6.0; rio 19.8 to 20.5 on the monkey; nn 30.6 on the tiger). The films again have taps in every scene, so "comes back after 6 s" is not on film and I could not check it. |
| 7 | New Nova's closed eyes look broken | **Not changed** (the model's own blink shape; other team) | Still seen at nn 16.1 and 34.0. |
| 8 | Smaller things | **Partly** | Bunny tumble: the face now stays on screen, an ear and the head top are still cut by the left edge (nn 8.6 to 8.9). Entrances 1 and 2 still share the foot sparkle (nn 16.3 and 25.2). Rio's hello bubble still comes about 1 s after his landing dust (rio 15.3 to 16.3; 22.4 to 23.5). Rio's quick-scene floor glow is still about 0.5 s (`chargeMs` 522; glow seen 20.8 to 21.0). |

## Faults now, in order of harm

1. **New Nova's entrance 1 has no step** (nn 15.0 to 15.9). See the worst thing.

2. **In entrance 3 the girls do not laugh in the picture** (nn 34.2 to 34.9, nova 34.2 to 34.9).
   - New Nova's mouth is shut and her eyes are half closed. Nova's mouth is small and still.
   - The body does not shake or bounce.
   - The two "ha!" are small white letters on pale lilac and are easy to miss.
   - Rio grins wide, so his works (rio 29.8 to 30.6).
   - A child of 6 with the sound off sees arms up, then a calm face.

3. **Nothing builds for the active child in the slow wait** (all films, 0 to 13 s).
   - Tap answers are there and quick: a wiggle (nn 5.3 to 6.0), a tumble (nn 8.6 to 8.9).
   - Each tap is a one-off. Nothing counts up, grows or changes because the child tapped.
   - After the first few taps there is no reason to tap again.

4. **The stars step, snap and leave early.**
   - Slow case: the count is the same for up to 4.5 s (nn 4.8 to 9.0). Only a size pulse of the newest star moves. No star fills bit by bit.
   - Quick case: the row goes from 1 star to 5 in one step (rio 18.9 to 19.0; nn 19.9 to 20.15), then shows five lit stars for 1.6 to 2 s while nothing comes.
   - "Pale last star means not done yet" is too fine a difference for a child.
   - The row and tip go away 1.5 to 1.7 s before the entrance starts (nn 22.2 to 23.9; nn 31.2 to 32.6).

5. **Second visit: 1.4 s of empty ring before the curtain** (nn 31.2 to 32.6). The sign and stars leave, the animals stand at the sides, and only the comet moves until they run. There is no tip in the ring on this visit, so the ring is bare for the whole wait.

6. **Small things.**
   - Rio's hello bubble is about 1 s after his landing in entrances 1 and 2 (rio 15.3 to 16.3; 22.4 to 23.5). I cannot hear whether he already speaks.
   - Rio's quick-scene anticipation is 0.5 s of floor glow (rio 20.8 to 21.0); the girls get 1.7 s.
   - Both signs sit on the lower edge of the star row ("Still coming" nova 12.5, nn 11.5; "You came back!" nn 30.6, rio 26.9).
   - The glow of entrance 1 is a plain bright disc for about 1.4 s (nn 13.6 to 15.0, nova 14.6 to 16.0).
   - Other teams, noted once: one frame of the old pill or a wrong credit line at a page start (rio 25.4, nn 0.0), the plush pair in the corners after the hello, the jump to the close-up.

## What is good

- Progress can now be read by a child who cannot read: five stars in the middle of the screen.
- The start is still instant, with animals on screen by about 0.3 s.
- Entrance 1 now comes out of the light for both girls, and Nova really steps.
- Rio's side entrance is smooth: glow at the left, a wipe, lean and smile, chest glint clear of the chin.
- Entrance 2 is clean in all three: floor glow, face first, spin with hair follow-through, dust, settle.
- Entrance 3 tells its joke: run, shut, hold about 0.4 s, open, caught with arms up for 0.6 s. The animals no longer overlap.
- The finger sits on an animal, not on the floor. The odd badges are gone.
- "Still coming" at about 10.3 s with a new act; "You came back!" with a heart on the second visit.
- No freeze of 0.4 s or more anywhere in the three films.

## Rule checks

| Rule | Result | Evidence |
|---|---|---|
| Tip text at most 4 words | **Pass** | "2 big steps back", "Show your whole body", "Turn the sound up", "Make room to dance", "Back up 2 steps", "Whole body in view", "Sound way up", "Clear the floor": 3 or 4 words each. Signs: 2 and 3 words. |
| Nothing ever covers a face | **Pass** | Curtain pair stand apart (rio 28.5 to 28.9, nn 33.0 to 33.3, nova 32.9 to 33.3). Tips, stars, signs, "ha!", finger and Rio's glint are all clear of faces. The bunny's ear is cut by the screen edge at nn 8.6 to 8.9 (an edge, not a cover). A white ring appears over the monkey's and tiger's face at the tap (rio 19.8 to 20.3, rio 27.0 to 27.3); I take it for the film's tap marker. If it is part of the game it is thin and lasts about 0.4 s. |
| Progress is visible and never looks stuck | **Pass (narrow)** | Stars are fully on screen and step at about 1, 5, 9, 13 s in the slow scenes. Longest unchanged count 4.5 s, with the newest star pulsing. Weak points in fault 4: no gradual fill, snap to five in the quick case. |
| Nothing looks frozen for more than 1 s | **Pass** | Freeze detection found nothing of 0.4 s or more in any film. Quietest moments: the bare ring at nn 31.2 to 32.6 (comet and animals still move) and the plain disc of entrance 1. |
| Each entrance has an anticipation and a landing | **Pass** | Entrance 1: 1.1 to 1.8 s of glow, then foot sparkle. Entrance 2: floor glow, then dust and settle. Entrance 3: curtain shut and held, then arms up, "ha!" and a puff. Weak: Rio's entrance 2 glow is 0.5 s. |
| The three entrances look different | **Pass** | Door of light (side slide for Rio), pop from below with a spin, curtain with arms up. Only the foot sparkle of 1 and 2 is shared. |
| Best entrance per character | New Nova: **2** (pop and spin; the hair swing sells it). Nova: **3** (curtain; arms up and the kick step after). Rio: **3** (curtain; his grin makes the laugh work). | Entrance 1 is third for all three. For Nova and Rio it is close to the others now; for New Nova it is clearly behind. |
