# Round 3 review: loading intro (New Nova, Nova, Rio)

Outside review, **picture only**. I cannot hear, so every sound is unjudged.

How I looked: all three films; 1 fps overview sheets; 10 fps tiles of all nine entrances; 25 fps tiles of the doubtful moments; full-size frames of the wait; a measurement of the bright arc every 0.5 s in the three slow scenes; ffmpeg freeze detection on all three films. Times are seconds in the film named. My tiles are in `/dev/shm/w/out/round3/review/`.

## Scores (round 2 in brackets)

| Judge | (a) fun while waiting | (b) know what to do | (c) entrance wow | (d) speed, never frozen |
|---|---|---|---|---|
| Child of 6, cannot read | 8 (8) | 8 (7) | 8 (7) | 8 (7) |
| Active child of 8 | 7 (7) | 8 (7) | 8 (7) | 7 (7) |
| Mother | 8 (8) | 8 (7) | 8 (7) | 7 (6) |
| Game animator | 8 (7) | 7 (7) | 7 (6) | 7 (7) |

10 of 16 cells now reach 8 (round 2: 2 of 16). The six that do not:

- **Active 8, fun (7):** 13 s is long with three acts and nothing to do but tap.
- **Active 8, speed (7), mother, speed (7), animator, speed (7):** the progress arc does not visibly move for 11 s in the slow case.
- **Animator, know what to do (7):** two badges nobody can read, and the finger points at bare floor for a second.
- **Animator, entrance wow (7):** entrance 1 is still below entrances 2 and 3.

**Per character:** no character is clearly worse any more. Rio's entrance 1 was the weakest in round 2 and is now level with the others. New Nova's entrance 1 is now the weakest single entrance: she pops in and stands stiff, where Nova strides.

## The single worst thing

**On slow internet the bright arc still looks stuck, now for about 11 s, because its growing end is off the screen.**

- The arc starts at 12 o'clock and reaches the right screen edge by 1.0 s.
- The ring is wider than the screen, so the stretch from about 2 to 4 o'clock is cut off. Any growth there cannot be seen.
- From 1.0 s to 12.5 s the visible arc is the same in every frame. In intro-nn it crosses the right edge at y 253 to 296 at every second I measured; intro-rio and intro-nova are the same.
- At 12.5 to 13.0 s it suddenly appears at the lower right and runs to about 7 o'clock, partly behind the green animal.

The yellow comet is now easy to see and laps about every 3.5 s, so the page looks alive. It does not look like it is getting anywhere. Streaming the body file in small pieces did not change what the eye sees.

## The 8 faults of round 2

| # | Round 2 fault | Now | Evidence |
|---|---|---|---|
| 1 | Ring flat 8 s, bead not readable | **Partly** | Bead fixed: a big yellow comet with a tail, clear at full size (nn 1 to 13). Arc not fixed: unchanged 1.0 to 12.5 s in all three slow scenes, then a jump. Ring still cut by the right edge; lower third still behind the animals. |
| 2 | Rio's entrance 1 weakest | **Mostly fixed** | The door arc now opens at the left edge where the glow is (rio 13.84 to 13.92), not in the centre. He comes in leaning with a smile over 0.6 s (14.5 to 15.1). The glint is on the chest stripe, clear of the chin (15.3 to 15.5). Left over: a hard cut from wide view to close view at 13.96 before he is in, then about 0.35 s of empty room (14.16 to 14.48). |
| 3 | Curtain shuts too fast, nobody "caught" | **Fixed** | Shuts over about 0.28 s with the animals coming in (nn 33.04 to 33.3), stays shut about 0.45 s, opens over 0.25 s. All three are revealed with arms already going up and hold them 0.6 to 0.7 s (nn 33.9 to 34.5, nova 35.1 to 35.8, rio 27.8 to 28.4). Rio adds a jump with arms wide (28.4). The tug is still small. |
| 4 | Entrance 1 is a growing window, not a walk | **Partly** | Nova: fixed enough; she strides and the legs read (nova 16.0 to 16.6). New Nova: not fixed; she appears in one frame, right of centre (nn 15.08), then drifts to the middle in a standing pose with bunched legs (15.1 to 15.6). For both, the door goes from bright to empty grey and she then pops into it; she does not come out of the light. The door wipe is still there (nn 15.5 to 15.7). |
| 5 | Tap hint brief, missing on second visit | **Fixed, one part not shown** | The finger is on from 1.4 s to about 6 s in the slow scene (nn), and is there in the quick scene (nn 20.7 to 22) and the second visit (nn 30.2 to 30.7, on the tiger). The films have taps in every scene, so the "comes back after 6 s" behaviour is not on film and I could not check it. The two small badges on the second visit are still there and still mean nothing to me (nn 30.5 to 33, rio 26 to 27.9). |
| 6 | White page then text pill on slow start | **Fixed** | First picture at 0.08 s, animals at 0.24 s (nn, rio). One frame of the "Loading Nova…" pill at 0.0, also on Rio's page (other team). |
| 7 | Helpers change species at the hello | **Not fixed** | Unchanged in all films (other team's plush pair; noted once). |
| 8 | Samey landings, small cuts | **Partly** | Entrance 2 now shows the face first, then spins: fixed (nn 24.0 to 24.3, nova 25.5 to 25.8, rio 21.2 to 21.4). Entrances 1 and 2 still end in the same foot sparkle ring. The one-frame jump to the close-up is still there (nn 15.84 to 15.92; engine's). The tumbling bunny still goes half off the left edge (nn 9.0). |

## Faults now, in order of harm

1. **Arc looks stuck 1.0 to 12.5 s on slow internet** (all three films). The growing end is off the right screen edge, then hidden behind the animals. See the worst thing.

2. **New Nova's entrance 1 is a pop-in and a stiff stand** (nn 15.0 to 15.9).
   - The door empties to grey at 15.0.
   - She appears in one frame at 15.08, off-centre to the right.
   - She slides to the centre with no step and her legs bunched.
   - This entrance follows the longest wait, so it is the one a child on a slow phone sees.

3. **Entrance 1, both girls: the light pays off with an empty door** (nn 14.9 to 15.1, nova 15.8 to 16.0). 1.6 s of growing glow is good anticipation. The glow then fades to a plain grey disc for 2 to 3 frames before she is there. She should be seen as a shape inside the light.

4. **Rio's entrance 1 has a hard cut and an empty room** (rio 13.96 to 14.48). The ring, glow and comet vanish in one frame as the view jumps closer. The animals leave, and the room is empty for about 0.35 s before his shoulder shows.

5. **The tiger covers the frog's face while the curtain is shut** (rio 28.1 to 28.6; nn 33.4 to 33.9, lighter). The tiger's head and arm hide the frog's right eye and part of its mouth for about 0.5 s. Neither animal visibly grips the curtain.

6. **Second-visit badges are unreadable, and the finger sometimes points at nothing.**
   - A pink star and a teal wave (an orange arrow on Rio's page) sit at the bottom of the ring with no meaning a child could guess.
   - From 1.5 to 2.5 s (nn, rio) the finger points at the floor while the bunny is in the air above it.

7. **New Nova's closed eyes look broken** (nn 34.24 to 34.36 in the laugh; also 16.28 to 16.4). For 3 frames the eyes become smooth skin with dotted marks on the cheeks. It is short, but it lands on the laugh, the moment the child is looking at her face. This may be the model's own blink shape.

8. **Smaller things.**
   - The bunny tumbles half off the left edge, face cut (nn 9.0).
   - Entrances 1 and 2 share the same foot sparkle.
   - Rio's hello bubble comes about 0.7 s after his landing dust in entrances 1 and 2 (rio 15.2 to 16.1, 22.3 to 23.2); the girls' bubble comes with the dust. I cannot hear whether he is already speaking.
   - Rio's quick scene gives entrance 2 only about 0.5 s of floor glow (`chargeMs` 510).
   - The one-frame jump to the close-up, and the plush pair in the corners (other team).

## What is good

- The start is instant: picture at 0.08 s, animals at 0.24 s. No white page.
- The wait is a real little show: peek, sweep, stretch, tap answers, four clear tips, and a "Still coming" sign at 10.5 s with a new act.
- The comet is the right fix for "is it alive".
- The finger now stays until the first tap and is there on every kind of visit.
- Entrance 2 is clean in all three: floor glow, face first, spin with hair follow-through, dust, settle.
- Entrance 3 now tells its joke: run, shut, hold, open, caught with arms up, "ha! ha!" beside the shoulders.
- Rio's side entrance now has its own look, with a lean and a smile.
- No freeze of 0.5 s or more anywhere in the three films.

## Rule checks

| Rule | Result | Evidence |
|---|---|---|
| Tip text at most 4 words | **Pass** | "2 big steps back", "Show your whole body", "Turn the sound up", "Make room to dance", "Back up 2 steps", "Whole body in view", "Sound way up", "Clear the floor": all 3 or 4 words. Signs are 2 and 3 words. |
| Nothing ever covers a face | **Fail (narrow)** | The tiger covers the frog's eye and mouth while the curtain is shut (rio 28.1 to 28.6, nn 33.4 to 33.9). Round 2's fail is fixed: Rio's glint is on the chest. Tips, signs, "ha!" and floor glow are clear of faces. The bunny's face is cropped by the screen edge at nn 9.0. |
| Ring shows progress and never looks stuck | **Fail in the slow case** | Visible arc identical from 1.0 to 12.5 s, then a jump (nn, nova, rio). The comet moves all the time, so it does not look dead, but it shows no progress. Pass in the quick and second-visit scenes. |
| Nothing looks frozen for more than 1 s | **Pass** | Freeze detection found nothing of 0.5 s or more. Longest dead moment: Rio's empty room, about 0.35 s. |
| Each entrance has an anticipation and a landing | **Pass** | Entrance 1: 1.1 to 1.6 s of glow (ring or left edge), then foot sparkle. Entrance 2: floor glow, then dust and settle. Entrance 3: curtain shut and hold, then arms up, "ha!" and a puff. Weak: Rio's entrance 2 glow was 0.5 s. |
| The three entrances really look different | **Pass** | Door of light (side slide for Rio), pop from below with a spin, curtain with a laugh. Only the foot sparkle of 1 and 2 is shared. |
| Best entrance per character | New Nova: **2** (pop and spin; her hair swing sells it and her face stays clean). Nova: **3** (curtain; her "caught" face is the best beat in the films). Rio: **3** (curtain; the jump with arms wide suits him). | Entrance 1 is no longer bad, but it is still third for all three. |
