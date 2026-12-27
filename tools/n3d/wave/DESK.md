# Wave: desk play (27 Dec 2026, night)
Sitting at a laptop a stretched arm leaves the picture. With `"wave": {"fair": {}, "desk": {}}` in the page json (on in `t-wave`) the game changes to a small BENT-arm wave that fits the picture.
Without the `desk` key nothing changes. Address bar: `&desk=1` = always (also with the robot), `&desk=0` = never.

## What it does
- **When**: hips out of the picture for 2 s with a sure head and shoulders (same rule as the Up Groove), or shoulders wider than 22% of the picture, or the stretched elbow or wrist is outside the picture for 2.5 s during a try. Hips back in for 1.5 s = the big wave again. It only changes between two shows, never in the middle of a try.
- **Her demonstration**: elbow low beside the body, forearm up, hand next to the shoulder. Same lesson order: wrist, elbow, shoulder, three in a row, other side, whole wave, the animal, catch. The hand tips over, the wrist pushes in, the elbow floats up and out, the shoulder lifts.
- **Judging** (shoulder widths): wrist = how far it stands out of the line elbow to fingertips (0.055); elbow = how far the upper arm swings up, angle x its length (0.125); shoulder = how near to the ear (0.05) AND the other shoulder stayed still for 1.6 s (under 0.17) AND the shoulder moved more than the ear. A row needs all three joints to really move, the whole wave five of six. Forearm and upper arm may swing 1.0 rad at most during a try (flailing is no try).
- **Screen**: a small DESK PLAY tag in the player's picture; on a wide screen one line under it. Arm not in the picture: "Show me your arm · elbow low, hand up, inside the picture" + once "Keep your elbow by your side, and your hand up."
- **Voice**: three new lines in `live/voice-wave/` (`wd_desk`, `wd_arm`, `wd_wrist`), made by `desk_voice.py` (same free local pipeline and speaker as the door lines; every take is read back by Whisper). A missing line or file = red banner + the words as text marked "(text only)".
- **Events**: `desk {on}`. `window.NOTES` = when it went on and off. `window.WAVE.desk`.

## Measured (why these numbers)
Real films through the page's tracker, laptop views. A person holding bent arms still (bear shape): wrist number moves up to 0.04, elbow up to 0.12, shoulder up to 0.04; other shoulder moves 0.07 to 0.16 in 1.6 s.
A person standing and swaying: shoulder-to-ear number moves 0.10 to 0.15 (as much as a real small shrug, 0.06), other shoulder 0.19 and more. So a shrug is only counted on a quiet body.
[CLI-FILL] my numbers: bent pose (upper arm 49 degrees below level, forearm 93 degrees, elbow swing 34 degrees), thresholds above, wide 0.22.

## Tests
`tools/n3d/games/bench.cjs wave` (rows named DESK), `--size 1280x720 --shots <folder> --at 22,85 --stop` for stills with a drawn seated person. `Q='&desk=1' CFG=t-wave node robot.cjs good`.

## Honest limits
- No real film of a seated person doing a bent-arm wave exists here. The seated player is a model: real head and shoulders of a person holding still, arms from the game's own bent-arm picture, real tracker shake. A real child on a real laptop was NOT tested.
- A child who rocks and sways all the time gets the shoulder step passed over (she moves on kindly); the rest still counts.
- The tracker's fingertip point is rough. If a real hand is not seen well the wrist step will be passed over, not faked.
