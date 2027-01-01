# One test command for Nova (QA lane, 27 Dec 2026)

```
NODE_PATH=/opt/npm-tools/node_modules node tools/n3d/test/all.cjs
```
One line per case: `PASS` or `FAIL` with the reason. A total at the end. Exit code 1 when anything fails.
Run it after every change, so a change cannot silently break an old game.

- It starts its own web server (this checkout's `public/n3d`), one browser at a time, robots play without drawing.
- Needs: Playwright (`NODE_PATH`), three.js 0.188 unpacked at `/dev/shm/t/package` (or `THREE_DIR=`). No internet, no camera, no sound.
- `TMPDIR` defaults to `/dev/shm/tmp-qa` (the main disk of the night machine was full).
- Time: about 15 minutes alone on the 2-core machine, much longer when other jobs run.

```
node tools/n3d/test/all.cjs t-wave 390     only cases whose name has all these words
node tools/n3d/test/all.cjs --quick        phone size only, no long robots
node tools/n3d/test/all.cjs --list         the case names
node tools/n3d/test/all.cjs --md t.md --json t.json
```

## What is run
| Pages | Players | Sizes |
|---|---|---|
| `play.html?c=t-up, t-wave, t-freeze, t-energy` | good robot · still robot · camera plays well · camera plays badly · camera stands still · nobody in the picture · laptop seat (top half only) plays well · laptop seat sits still | 390x844, 1280x720 |
| the same four + `home` | every chat button pressed | both |
| `play.html?c=home` | loads and asks the name; the door robot (answers, silence, each game, back); the chat robot | both |
| `live.html?c=nova, uppulse, wave, creature, groove2` | good robot · still robot | both |
| `live.html?c=greeter` | waits, answers a tap | both |
| older tools as they are | `uppulse/robot.cjs cam`, `wave/robot.cjs cam`, `alive/desk.cjs good, still`, `games/robot.cjs` x3, `extra/x.cjs robot` x4 | phone |
| Freeze proof run (`freeze/prove.cjs`) | 24 pretend players, whole games: holds 8 of 8 (three shapes, far, late stopper, slow phone, half in the picture), movers caught, one arm waving, never dances, leaves, nobody, finger | both |
| every game: `rio-up, t-up, nn-up, t-wave3, nn-wave, t-freeze, nn-freeze, t-energy, nn-energy` | **empty room with a moving picture** (`test/empty.cjs`, n46, 31 Dec): the REAL tracker on the real clock, the camera shows Chromium's moving test pattern and a drawn empty room (swinging lamp, running television, noise). Nothing may be praised, counted, added or won; the picture may not be taken for a body; Rio must wait and invite. Needs the internet (tracker). `EMPTY=0` leaves it out | 384x693 |
| the same pages but Rio's, and `t-magic` | **nobody there: she waits** (`mods/wait.js`, n50, 1 Jan 2027). `test/empty.cjs` also asks for: an invitation shown, nothing taught to the empty room, a quiet end within 70 s with "Play again"; and with `--step 20` a pretend child steps in at second 20, is greeted and plays on. `wait/check.cjs`: pretend children step in, leave, come back, leave for good, tap, show only a face, stand still | 384x693, 390x844 |
| page guard | a missing code file and a missing voice file must give a red banner | phone |
| she hears (`listen/robot.cjs`, a pretend speech recognizer) | the door by voice · chat intents by voice in a game, nonsense, her own speech, music words · no recognition, refused microphone, hidden tab · the live-text bubble in pixels | both, and 320x568 for the door and the bubble |

"Camera" players are a drawn pretend child (`person.js`): body points go through the page's real camera path (`__n.fake`), and the child is painted
into the pretend camera picture, so the You box shows it. Up Groove uses a made-up body that follows the beat; Wave, Freeze and Energy use the real
tracked films of `tools/n3d/games/lm` (through `games/bench_page.js`).

## What every game case checks (`judge` in all.cjs)
1. No console error, no file that did not load, no red banner, no link opened to the outside (socket, beacon, recorder).
2. The game ENDS (a child is never stuck). Cap: 420 s of play.
3. A player who played well gets the win. A player who did nothing (still, nobody) never wins and never hears a praise line (the list `PRAISE`).
4. One voice: no line starts more than 0.3 s before the line before it has ended (game lines and chat answers together).
5. Layout, looked at once a second: nothing sits on her face, no words on a control, no control on a control, nothing off the screen.
The longest quiet stretch (no new word, sound, big text or count) is printed as a note, not judged.

## Other tools here
- `empty.cjs [pages] [--live] [--cam pattern|room] [--sec n] [--film DIR]` the empty room test, also against the PUBLISHED site (`--live`). `first.cjs OUT URLBASE page...` the first pictures of a page and every text of the loading button with its time (no page may show another character or name). `poster.cjs PORT OUT` makes Rio's own first picture from his page.
- `one.cjs <page> <player> [WxH] [play.html|live.html] [stills every n s | t1,t2,]` one game, prints everything as JSON.
- `walk.cjs <scene> <page> [WxH]` plays like a person and takes stills: `well badly nothing nobody desk away buttons resize finger slow door doorsilent chatall nocam`, and `clip` (a short mp4 from page frames).
- `pub.cjs` the PUBLISHED site: every file 200, time to ready, the camera path with Chromium's pretend camera, every request listed.
- `scale.cjs` the scale guard: requests of a full game, load size, draw calls and triangles, hidden tab, graphics crash.
- `lib.cjs`, `page.js` (clock, runner without drawing, record of her lines, what covers what), `person.js` (the drawn child).
