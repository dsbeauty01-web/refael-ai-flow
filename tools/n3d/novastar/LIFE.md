# life.js: one acting file for New Nova, Rio and whoever comes next (lane n36, 31 Dec 2026)

`public/n3d/live/life.js` moves the face, the eyes and small parts of the body of ANY character that has the face shapes below. It works on top of the body that is already there (dance, talk hands, game pose), so no game and no body file has to change.

## Switch it on: one key
Page json: `"mods+": ["life"]` (or add `"life"` to `"mods"`), as the LAST entry, after `real`, `rio` or `nn`. Optional `"life": { "who": "nova" | "rio" }`; without it Rio is found by his own file, everybody else is Nova.
Off again: `?life=0` in the address.
New Nova's new look is a second key: `"model": "nova-star.glb"` and `"star"` before `"life"` in the same list.

## Face shapes it needs (ARKit and Oculus names, exact spelling)
Must have (New Nova and Rio have them): `jawOpen mouthSmileLeft mouthSmileRight smileOpen mouthPucker eyeBlinkLeft/Right eyeWideLeft/Right eyeSquintLeft/Right browInnerUp browOuterUpLeft/Right browDownLeft/Right viseme_PP FF TH DD kk CH SS nn RR aa E I O U`
Better with (used when the model has them, ignored when not):
| Shape | What it must do |
|---|---|
| `cheekSquintLeft/Right` | cheek goes up and out, presses a little on the lower lid, starts the line beside the mouth |
| `noseSneerLeft/Right` | nose wing up and out, small |
| `mouthPressLeft/Right` | lips pressed, corners in |
| `mouthDimpleLeft/Right` | corner of the mouth goes deep into the cheek |
| `smirk`, `smile` | Rio: one corner / both corners, closed lips |
What a lid must do: `eyeBlink` = 1 is really closed, the lashes ride on the lid and stay visible, pointing down. `eyeSquint` lifts the LOWER lid only.
Eyes: bones `LeftEye` / `RightEye` that turn, or a paint uniform `uGaze` (vec4: x, y left, x, y right, in radians). Pupil size: uniform `uPupil` (1 = as painted), used when it is there. Lid shade: `uLid`.
Bones (Mixamo names): Hips Spine Spine1 Spine2 Neck Head, Shoulder / Arm / ForeArm / Hand and UpLeg / Leg / Foot on both sides.

## Calls (window.LIFE)
| Call | What |
|---|---|
| `tell(what, {part, side})` | what the game knows about the child: `seen` `tries` `nearly` `got` `stopped` `left` `back`. The face starts to answer in the next picture. Never negative |
| `mood(name)` | the face she keeps: rest warm proud listening encouraging thinking joy doubt sleepy |
| `act(name, seconds)` | one reaction on top of the mood: surprised proud thinking encouraging nearly joy doubt |
| `look(target, seconds)` | target = `eyes` `mouth` `handL` `handR` `knees` `hips` `chest` `shoulders` `head` `away` `up` `own` or a Vector3 in the room |
| `watch(part)` / `watch(null)` | she watches the child move: her eyes stay on the part, few blinks |
| `small(name)` | one small act now. Nova: weight tap lookHand hair shoulders bounce smileSelf (sleeve exists but is NOT in her list: the arm went through the chest). Rio: weight neck collar curls shoulders bounce chin smileSelf |
| `blink(why, kind)` | kind = full half double slow |
| `log`, `count()` | every blink with its time and cause, and what caused how many |
The mod listens by itself to the engine's events: `say saycut lift miss streak win freeze held start step`, and to who is in the camera picture.
FROZEN: while the game or the page holds her still nothing here moves, not even a lid.

## Where the numbers come from
| What | Number here | Source |
|---|---|---|
| Lid shuts | Nova 0.078 s, Rio 0.088 s | closing phase 76 ms, closed 58 ms, back to 97 % after 299 ms: PMC4043155 (made blinks, high speed camera) |
| Opening slower than closing, women more often (19 a minute) than men (11) | opening 0.155 and 0.235 s with a soft end; counts below | PubMed 18565090 |
| Eye jump | 25 ms + 2.4 ms a degree | Eyes Alive, Lee, Badler, Badler 2002 |
| Looks away while speaking about 0.9 s, while listening about 0.4 s; speaker looks away much more | 0.45 to 1.0 s; chance 20 % against 6 % a look | the same |
| Head after the eyes | Nova 0.11 s, Rio 0.18 s, chest later | default head delay 100 ms: Pan and others, head-eye model (evansamaa.github.io) |
| Big look takes a blink along | over 15 degrees 76 %, over 30 degrees 97 % | 97 % over 33 degrees: Evinger and others 1994; the 76 % comes from a study of peacocks (PMC5004160), taken because no human number was found |
| Smile grows 0.5 to 0.9 s, fades slower, one corner first | warm smile 0.62 / 0.70 s, corners 0.09 s apart | real smiles: 0.93 s up, 1.1 s down, corners about 4 pictures of 50 apart: PMC5826373 |
| Eyeball a little down and in when the lid shuts, brow dip, cheek | our choice by eye, no number found | [own choice] |
Sizes, moods and small acts are our own choice, judged on films.

## Blinks, counted (three minutes a state, no picture drawn, `count.cjs`)
| State | Nova a minute | Rio a minute | What caused them (Nova) |
|---|---|---|---|
| calm | 17 | 14 | calm slow one 29, thought 8, new mood 6, look 5, settles 2, turn of the head 1 |
| talks | 22 | 19 | end of the sentence 44, pause 14, calm 5, thought 2, look 2 |
| listens | 15 | 12 | calm 38, thought 5, look 2 |
| watches the child | 8 | 8 | long look 20, look 3 |
| dances | 8 | 7 | between two moves 20, thought 4, look 1 |
Honest: "calm", "long look" and "between two moves" are a timer that waits until no better reason came for some seconds. Before this file every blink was a timer (12 in 40 s for Nova).
