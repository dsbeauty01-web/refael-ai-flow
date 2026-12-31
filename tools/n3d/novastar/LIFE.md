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
| `small(name)` | one small act now. Nova: weight lookHand sleeve hair shoulders bounce smileSelf. Rio: weight neck collar curls shoulders bounce chin smileSelf |
| `blink(why, kind)` | kind = full half double slow |
| `log`, `count()` | every blink with its time and cause, and what caused how many |
The mod listens by itself to the engine's events: `say saycut lift miss streak win freeze held start step`, and to who is in the camera picture.
FROZEN: while the game or the page holds her still nothing here moves, not even a lid.
