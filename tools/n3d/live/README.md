# Live character engine: the method (2026-12-25)

One engine, many products. A product is one small script file, not new code.

## What it is
- `public/n3d/live.html?c=<name>` loads `live/engine.js` and `live/<name>.json`.
- The engine owns: the 3D body, move mixing, crossfades, feet on the floor, eyes and head, face and lips, hair, camera tracking, voice, music.
- The script file owns: which character, which room, which voice lines, and the show as a list of steps.
- Cost: $0. No GPU. Runs on the viewer's phone.

## The layers (every frame, in this order)
1. Move (a formula or a mocap clip)
2. Crossfade to the next move
3. Player follow (arms, lean, duck) or playback of what the player did
4. Look (eyes, then head, then chest)
5. Legs keep the feet planted
6. Face: lips from the voice file, smile, blink
7. Hair spring

## A show is a list of steps
Each step can set: `part`, `shot` (camera), `music`, `move`, `smile`, `big` (title), `follow`, `say`, `remark`, `answer`, `freeze`, `dur`. Steps can nest (`steps`) and carry `sec` for jumping with `?at=`.
- `say`: one line, a random one from a list, or a different line for camera and finger.
- `remark`: she names the biggest thing the player just did (arms high, went low, leaned, fast, calm, or "come closer").
- `answer`: "your turn" for 8 beats while she watches, then she plays the player's move back, bigger, on her own groove. If the player barely moved she shows a move herself.
- `freeze`: music stops, she freezes, the camera judges if the player held still.
- `on.tap`: steps that run when someone taps her (for a site helper).
- `start: "auto"`: no start button; she is just there.

## Two products built on it today
| File | What it is |
|---|---|
| `live/nova.json` | Nova dance game: hello, copy me, remark, she answers you x2, dance and freeze x2, low / swing / sky, goodbye (94 s) |
| `live/greeter.json` | Site helper: stands idle, eyes follow the finger, waves and speaks on tap (12 lines of script) |

## To make a new product
1. Copy `greeter.json`, change the steps.
2. New lines: add them to `tools/n3d/live/say2.py`, run it (free voice), copy the mp3s and `lines.json` to `live/voice/`.
3. New character: a GLB with Mixamo bone names; face shapes optional. Set `model` and `assets`.
4. Run the checks below, look at stills, then show Refael.

## Checks (run before showing anyone)
| Check | Tool | Result today |
|---|---|---|
| Whole show runs to the end, right lines in order | `check.cjs` | 94.3 s, all parts, all lines |
| No snapping | same | worst hand jerk 124 (v1: 123.5, before fixes 456) |
| Feet do not slide | same | 0.009 m/s |
| Her answer matches what the player did | same | arms 0.81 / 0.85, going down 0.93 (1.0 = identical) |
| Works with a real camera picture | `cam2.cjs` (dancer film) | sees the player, said "you went so low", copied the move |
| Second product works | `g2.cjs greeter` | idle, tap, wave, line |
| Looked at stills and a clip | `g2.cjs`, `rec2.cjs` | done |

## Not tested
A real phone. A real child. Hebrew. Live talking (voice lines are ready-made files). Two people in the camera.

## Rules that came out of this
- Never switch a pose source in one frame: hold the last pose and fade (the snap at the end of her answer was 581, now 63).
- Remarks must come from a measurement, never random praise.
- Keep v1 (`puppet.html`) untouched while v2 grows next to it.
- Do not name a global `dbg`: it breaks the camera tracking.

# You are the creature (2026-12-26)
`live.html?c=creature`: the player raises both hands and becomes a furry creature that copies the whole body, next to Nova. $0, no GPU, runs on the phone.
- `body.py` makes the body (soft shapes melted together, one mesh, 9,288 triangles); `creature.js` draws the fur (11 layers on a phone, 14 on a computer) and moves the body; `creature.json` is the show.
- Camera numbers used: arms with depth, both feet, squat, jump, turn, head tilt. If the legs are not in the picture: squat and jump come from the shoulders.
- New steps in a show file: `you` (creature on/off), `nova` (where Nova stands), `until` (`hands`, `jump`, `five`, with `max` seconds), `five` (high five). Tap the creature: next of 4 colours.
- Checked with a film of a cartoon dancer through the phone's own tracker (`lm.cjs`, `real.cjs`): hands follow 0.95 / 0.88, feet 0.94 (1.0 = the same), about 0.04 s behind, camera and tracker time not included. Robot run (`k.cjs`): whole show 60 s. Old Nova game rerun: same numbers as before.
- 374k triangles in all (Nova alone 245k). NOT tested: a real phone, a real person.
