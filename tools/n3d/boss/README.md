# Boss of the Dance (lane n80, 2 Jan 2027)

Page: `n3d/play.html?c=boss` (test page, adults only for now). The child is the boss: he dances, Nova copies him, then his move becomes a loop on the music that she and her friends dance. No rule to fail, no score.

## Files
| file | what |
|---|---|
| `live/boss.json` | the page: treehouse, split screen, voice folders, the live voice agent of the other live pages |
| `live/mods/boss.js` | the evening: hello, place, rounds 1 to 3, finale, card, again; what is seen and said; the orders |
| `live/boss/copy.js` | THE HEART: his points > 26 channels > smoothing > limits > her body, feet planted; `readLoop` finds his rhythm and lays 2 bars on the beat |
| `live/boss/band.js` | music in layers from `jam/a.mp3`, tempo, quiet under every voice; everything heard is in `BAND.log` |
| `live/boss/stage.js` | his picture with hand lights, lanterns, floor, sign, 4 buttons, card |
| `live/boss/crew.js` | Klik and Dottie, one after the other, only when the device is fast enough |
| `live/boss/voice/`, `live/boss/chat/` | her lines |

## How she copies
- His points wait 0.42 s before they are used, so the smoothing can look a little ahead: no shaking, no overshoot. She is about half a second behind him, on purpose.
- Points the camera is not sure of fade to a rest pose, they never jump. Legs out of the picture = upper body only.
- Limits for elbow, shoulder, spine and knee; hands do not cross the chest; a planted foot moves only as a step.
- Loop: period by autocorrelation, closed without a jump, set to 1, 2, 4 or 8 beats. A new move counts when its shape is clearly different from the loop for long enough (threshold by kind of move).

## Truth
`KINDS` in boss.js: a word about a move needs that move in the measured points. The card draws his own points; its name comes from the same measurement. Nothing seen = no praise.

## Talk
Live voice: `brain.js` + `live.js` + `listen.js`, unchanged. Refused, or no microphone: recorded voice, and the free browser hearing still listens when it can.
Two things only the real service showed:
- The agent does not always hand the name to the page. `nameEar` takes it from his words.
- brain.js cuts praise without a counted move, also "Nice to meet you" and "Love that name". Outside the dance rounds `mayPraise` is true.

## Tools
`THREE_DIR` = three.js 0.188 (default /dev/shm/t/package/).
- `node motion.mjs`: 10 real tracked films through copy.js (shaking, limits)
- `node moves.cjs`, `node stills.cjs KID OUT WxH times [say.json]`: pictures to look at
- `node kids.cjs [WxH] [names]`: 14 pretend children, whole games
- `node talk.cjs [case]`: the rude friend, 21 cases of SKILL-live.md
- `node live.cjs name|known|refuse`: live voice against the free stand-in. One at a time
- `node real.cjs OUT WxH SECONDS cam|nocam|deny`: real time; `VIDEO=` a camera film (kidvideo.cjs), `BASE=` the live site
- `REAL=1 node realtalk.cjs OUT.json WAVDIR 38`: one REAL talk with the agent "Nova 3D test". COSTS CREDITS (about 430 a minute). The page's voice line lives in a worker: a redirect on the page does not catch it without `sock=main`
- `node film.cjs KID OUT.mp4 WxH FROM TO filmtalk.json` with `he.py` and `mix.py`: the film with sound
- `voice.py`, `pack.py`: her lines with a free voice on this computer, read back by speech recognition, mouth shapes
