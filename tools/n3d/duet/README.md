# DUET (lane n66, 1 Jan 2027): play.html?c=wave-duet

The owner after his test of c=wave-together on his phone: "As for the wave game, I disappeared. The idea is the regular Wave game, and on the highlight we dance the wave with each other. The other look is a bit bad and flashy." And: "Old Nova is the original one, the skinny. So far she is better than the new characters, also her room."

So: the page is t-wave3 (the first Nova, her lilac room, her voice; lesson, music, cues, score and timing untouched). Only the highlight is another one.
**State: on main as a TEST page (1 Jan 2027).** Five judge rounds gave 6.0, 6.9, 6.3, 6.6, 6.5 (SCORES.md). The bar for the test page was 7; the product manager lifted it: AI scores are not proof, the owner tries it on his phone. No real game uses it.

## Files
- `public/n3d/live/wave-duet.json` the page: `"as": "t-wave3"` + `"wave3": {"duet": 1}` + add-on `duet`
- `public/n3d/live/mods/duet.js` the highlight, the frame with his camera picture, the light
- `public/n3d/live/duet/cut.js` lane n59's cut-out (`live/together/cut.js`), made calm; the page decides when he is shown
- `public/n3d/live/wave3.js` three small doors, search "n66": the game's inner tools (`K`), `DUET.play()` instead of `play()` when the page has the key and `DUET.can()` says yes, `S.ampK` and `S.open` (her wave in his size, her arms out for her answer). Without the key nothing changes: the robots of t-wave3 give the same lines before and after (19 of 21, the same two old failures).

## The highlight
1. She says "Now let's play! Come stand next to me." He appears beside her, as tall as her shoulders, feet on her floor.
2. She sends the first light: her far fingers, wrist, elbow, shoulder, chest, other arm, over the gap, through him to his outer hand. Every joint it passes stays lit for a moment.
3. YOUR WAVE. The light rides his own arm only as far as his arm has really gone, then on through his chest and down his other arm at his speed, jumps to her. WATCH HER: her arms go out and her whole body waves, as long as 1.25 times his wave (1.5 to 2.3 s), as large as his (0.8 to 1.6), there and back. 2 or 3 passes; no new pass starts later than 10.5 s after her first send.
4. TOGETHER: both outer hands are lit, both wave, the two lights meet in the gap and rise to her ring. Then the regular ending.
A good child: 24 to 30 s.

## Known before
The shape model loads while he learns the elbow, the shape runs from ALL THREE on. At the start of the highlight the log says `du.duet` or `du.regular highlight` with the reason: no camera, plays close, slow phone, the phone cannot cut him out, no shape from the tracker (a shape of 160 x 120 is one the page drew from body points, a guess), tracker under 6.5 results a second, he is not whole in the picture. Then the regular highlight of t-wave3 plays.

## Never vanish
`unsure()` in duet.js: nobody found, shoulders out of the picture or wider than 36 % of it, head at the top edge, no hips, or a guessed shape. After 0.45 s: his own camera picture in a frame on his side of the room, with a moving picture sign (a small person steps back into a frame). The game waits. Sure for 0.6 s: he stands beside her again, measured anew. Seen but never whole for 10 s: the regular highlight takes over. Nobody for 40 s: the kind goodbye. The regular highlight on this page shows the frame too when nobody is found.

## Tests (free; NODE_PATH with playwright, three.js 0.188 at /dev/shm/t/package, tracker package at /dev/shm/p/mp/package)
- `node robots.cjs [words] [--size WxH] [--v]` 22 pretend children, whole games; the wave game's checks + never vanish (four looks a second), known before, the expected highlight, 18 to 32 s for a good child
- `node stills.cjs "<player>" OUT WxH 55,60,64 | 46:80:1.5`
- `KEEP=1 HALF=1 node film.cjs "<player>" OUT.mp4 WxH 44 84` film with sound (rebuilt from the page's log), and the same at half speed
- `node camfilm.cjs CAM.mjpeg` + `node cam.cjs CAM.mjpeg OUT WxH 120 [slow]` the real camera road in real time (BASE= the live site)
- `duet-test-child.mp4`: the last film, a DRAWN test child, 32 s

## Not proven
No real phone, no real child, no real person in front of the camera. The judges are AI helpers who saw still pictures and a text: no motion, no sound.

## Measured on 1 Jan 2027
- Pretend children: 22 of 22 at 384x693, 9 of 9 at 360x780, 9 of 9 at 1536x826. Longest time with neither him nor his frame in the picture: 0.25 s (one look). Duet of children who play: 21.6 to 30.9 s.
- Which highlight: duet for the good, eager, shy, slow, left-handed, still, dim room, 8 pictures a second, phone camera standing up; regular for half a body, sitting, "Play close", a tracker with 5 results a second, a tracker that gives no shape; too close for good: frame for 9 s, then regular; walks out: frame, back after he returns; walks out for good: frame, kind goodbye after 40 s.
- t-wave3 robots before and after the three doors in wave3.js: the same lines (19 of 21; "clueless" and "leaves, comes back" fail the same way on the state before).
- Real camera road in real time (cam.cjs, a drawn child as the camera film, because no free-licence film of a person could be fetched: Wikimedia answered "too many requests"): the real tracker and its real person shape in their own thread, 15 to 17 shapes a second, 50 ms a shape; on this machine without a graphics card the game said "slow phone" at ALL THREE and played the regular highlight to its end (that is the known-before rule working); with `&cut=1` the duet ran: 2 passes and the last wave in 21.9 s, he was shown 24 of 24 s, nothing was sent, no errors.
- Not run: tools/n3d/test/all.cjs, the faults and hello tools of wave3, a real phone.
