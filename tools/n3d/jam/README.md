# JAM (lane n75, 2 January 2027): The Treehouse Jam, c=jam
A test page, one evening in one go: arrival, groove, freeze, wave, Rio, all together, card. Owner's order of 2 January 2027: one showcase with all the parts in one flow. Real pages, app, door and nova-game are not changed.

The second version is its own page, c=jam2 (she listens and answers, no Rio): see `tools/n3d/jam2/README.md`.

## Files
- `public/n3d/live/jam.json` page, `live/mods/jam.js` the flow, `live/jam/` band (music and the one clock), eyes (what was seen), stage (evening, lanterns, frame, signs, light, card), actors (her body, statue, Rio), sfx, sounds and pictures.
- Switches in files of other lanes: `engine.js` (`window.__frameHook` for the camera window, `ownBand`), `play.html` (first picture of c=jam), `ready73/first.json` (entry "jam").
- Straight to an act (lane n76): `&from=groove`, `freeze`, `wave`, `rio`, `end`. One tap, then `lead()` in jam.js puts everything as it is in a whole evening (lanterns, view, frame or cut-out, music, Rio for the end) and the evening goes on to the card. Acts left out give nothing on the card. Such an evening counts as a visit, but never touches the best number or the saved stars. After AGAIN comes a whole evening. Nobody in the picture: the room waits (STEP IN) as always.
- Addresses: `&rio=0` without Rio, `&cut=0` always the frame instead of the cut-out, `&cut=1` cut-out even on a slow phone.

## Parts that were there before
Groove from the owner's Kling film (mods/groove.js), his freeze song and its judge (live/freeze3, freeze-judge.js: song, rules and times unchanged, rounds 1 to 3 compared sample by sample: difference 0.0), eyes of the wave game (wave3see.js), cut-out (live/duet/cut.js), treehouse room, loader (ready73). Her lines are 35 existing recordings. New music: groove, wave and finale parts made by `music.py`.
Rio is a picture atlas made from his own page (`rio.cjs`, `rio_pack.py`), not a second 3D body: light enough for a phone.

## Tools
| | |
|---|---|
| `kids.cjs [WxH] [names] [runs]` | 18 pretend children, whole evenings; the laws are checks |
| `stills.cjs`, `film.cjs`, `mix.py` | pictures, the film with sound |
| `real.cjs` | real time: `cam`, `nocam`, `deny`; `BASE=` live site, `SITE_DIR=` packed copy, `NET=1`, `SLOW=4`, `VIDEO=` |
| `kidvideo.cjs` | the drawn child as a camera film for the real tracker |
| `again.cjs` | AGAIN, next visit, turned phone, microphone refused |
| `skip.cjs FROM KID WxH OUTDIR [times]` | straight to an act: pictures, log, card, what was saved; `-` = whole evening, `SITE_DIR=` an older copy to compare |
| `cost.cjs 4` | processor time of a picture, slowed 4 times |

## Faults found in the polish pass and mended
1. Her face turned yellow and pale after half a minute: the evening dimmed a lamp that the room "repaired" in every picture, so it grew from 0.9 to 18. Seen only when every picture is drawn. Now it gets its own value back first.
2. The invisible frame caught the start tap.
3. The light for CHEST sat on the shoulders.
4. The frame covered her feet when it came: now the view moves first.
5. Five seconds without a sign at the end of the groove: now two bars DANCE! with the whole band.
6. In the last freeze her arm crossed the child's face: now the bear, not the star.
7. Her outer hand was out of the picture in the wave: wider view.
8. Without a cut-out the sign lay over both of them: now under them. The frame ran out of the picture on the right.
9. Chest and shoulders by finger were not counted on a slow device: the way of the finger itself counts now.
10. Shy, small dancers got no star: the rule for small dancers of the Freeze game is used too.
11. Praise for a child who only stood still: freeze counts only after dancing; else the sign is SO STILL, no star, no number.
12. Rabbit hidden behind her legs at the statue and on the laptop; statue cut off on narrow phones.
13. Music file came after a fast tap: music and voice now load side by side; if late it joins on its beat.
14. "Next time" twice on the card: now one promise.

15. She only swayed during the free dance and stood stiff in the last bar before the freeze: now she dances through both, and the sign stays.
16. The site's own badge lay over the corner of AGAIN: the card sits higher.

## Traps
- An mp3 gets a different silence in every browser: the tick at .1 s is the ruler.
- Stills that draw only once show ghosts of the cut-out and a dark band: draw twice.
- Style sheet fades run on the real clock: film.cjs moves them by the film clock.
- Kill test runs with -9, otherwise two write into the same log.
