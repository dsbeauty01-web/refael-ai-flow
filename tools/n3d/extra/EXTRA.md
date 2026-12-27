# EXTRA: one earned reward moment per game, and Nova's friends (27 Dec 2026)

Code: `public/n3d/live/mods/extra.js` (add-on, no engine edit). Pages: `uppulse-x`, `groove2-x`, `wave-x`, `nova-x`, `energy-x`
(each = the base page + `"mods":["fx","extra"]` + a small `"extra"` block). Tests: `tools/n3d/extra/x.cjs`.

## Rules every extra keeps
- EARNED: it starts only from a measured event of the game (a counted lift, a judged wave, a measured hold, measured motion). Never random, never a timer.
- A child who does it the wrong way, stands still, or only taps NEXT sees nothing extra and hears nothing bad. No "wrong", no "no".
- 3 to 6 seconds, then the friend hops off, so the lesson goes on. Nothing covers Nova's face or the "You" picture.
- No new voice lines (nothing was spent). The extras use light, small made-here sounds, the big word, and one existing true line in Energy.
- The animal is `live/creature.js` (the same furry body as "the animal is you"), with its own colours per friend.

## The four extras

| Game | Friend | Trigger (earned) | What the child sees and hears (3 to 6 s) | Why it fits this game |
|---|---|---|---|---|
| UP GROOVE (`uppulse-x`, `groove2-x`) | BOP, orange | Clean lifts ON the count in a row: 4 the first time, then 8 (event `streak` from `uppulse.js`). In the final dance: stays while the row lives; 16 in a row = he grows. | A gold ring on the floor, Bop pops up in his corner (where Nova's arms never come) and bounces on every count with her. Every lift the child lands makes him hop with sparks at his feet. Row ends: two more bounces and he hops off, no word. At 16 in the dance he grows and glows. | The game teaches "rise on the count". Bop only lives on the count: he is the pulse you can see. Keeping him there = keeping the pulse. |
| WAVE (`wave-x`) | PIP, teal | The child sends the wave back to Nova with a real, judged wave (event `lift {part:'back'}` from `wave.js`). At the win (child is the animal, 2+ waves): the wave train. | Pip hops in between Nova and the child's animal and passes the SAME wave on through his own arms: same direction, at the speed the child's wave was measured (0.7x its seconds), gold light running through his fur. It jumps off his hand in sparks, he throws his hands up. Win: the light runs through the child's animal, then Pip, then to Nova. | The game teaches that a wave travels joint by joint. The reward makes it travel further, through one more body. A slow wave gives a slow Pip, a quick wave a quick one: the child sees their own wave. |
| FREEZE (`nova-x`) | MIMI, pink | A hold that was measured still (the engine's "YOU HELD IT!", only said when the camera or the robot proved it). | The shape the child froze in (kept 0.7 s into the hold) appears in the corner as a glassy ICE STATUE (frost, shine, crack lines) with a chime. 1.25 s later it breaks into flat ice shards, she turns pink, hops, and for 3 s copies every move of the child. | The game teaches "make a shape and hold it". The statue IS the child's shape, so a funnier shape next time gives a funnier statue. Moving in the hold = no statue to make. |
| ENERGY (`energy-x`) | LUMI, lilac | The child's own movement (arm, squat, lean and step speed from the tracker) fills a bar while the music plays. Full bar = the extra. About 7 s of real dancing. Standing still: the bar slowly empties. | The bar on the left fills, the room ring turns gold and sparks rise from the floor as they move. Full: "FULL POWER!", Nova says "BOOM! So much energy!" (true: it was measured), Lumi bursts out with a halo and for 6 s is the child's glowing twin, dancing every move they make. Then the bar starts again. | Energy is about moving big and not stopping. The room only wakes up from the child's motion, and the reward is their own dance, made of light. |

Energy note, said plainly: the old Energy game (`public/freeze3d/energy7.html`) is a 235 KB page on the older engine that needs the live voice pod, its own
event names (`nova:*`) and a GPU face. It cannot take this add-on cleanly today. `energy-x` is a small 49-second show on the live engine that proves the idea
(hello, music, 20 s of charging dance, Nova's remark, "your turn / my turn", goodbye). It is not the full Energy game.

## Nova's friends (shared)
- Four friends, one per game: Bop, Pip, Mimi, Lumi (Bop, Pip and Lumi are the names of the film version's creatures; Mimi is new: she mimes your statue).
- A friend is collected the first time the child earns that game's extra. Kept on the device only (`localStorage` key `nova.friends.v1`,
  `{bop:{n:3}}` = earned in 3 games). No name, no date, nothing sent anywhere. If the phone refuses to save, the shelf says "(not saved on this phone)".
- The shelf: on the start screen and the end screen (big, with names and "x3"), and for 4 s at the top left when a friend arrives. Empty places show "?"
  and the place of this game says "play!". First time: tag "NEW FRIEND! BOP". Later visits: a new greeting and a new look each time (see QA pass).

## Numbers and where they come from
- Up: rows 4 / 8 / 16 = the streak steps already used by the light effects (`fx.js` TIER) and the game's own "4 IN A ROW" call. Stay 5.5 s, rest 8 s between visits: QUESTION (my choice, to keep it a moment and not a habit).
- Wave: Pip's speed = 0.7 x the measured seconds of the child's wave (`WAVES[].D`), kept between 1.0 and 2.8 s: QUESTION (0.7 chosen by eye so the moment stays under 5 s).
- Freeze: statue 1.25 s, whole visit 4.4 s: by eye on the stills. The hold test itself is the engine's (moved < 0.22).
- Energy: motion number e (sum of the change of the 8 arm numbers, squat x2, lean x2, side step, per second). MEASURED here: robot dancing 10.8 (median), fake camera person who never stops 13.9, standing person with 0.2% tracker shake 0.4, with 1% shake 1.9, with 2% shake 4.1. So the bar starts at e = 3 and is at full speed at e = 9. Fill 7 s, empty 18 s: QUESTION.
- Friend sizes and places: measured on 390x844 (hands of Nova over whole robot games, `qa.cjs reach` / `cover`); other screen shapes are not tested.

## Smallest changes in the games (events only, no game logic changed)
- `uppulse.js`: `lift`, `streak`, `miss` in `onCount` (+ `st.row`), `stepdone` in `practice`, `win` in `finish`, `step` in `step()`.
- `wave.js`: `stepdone` at the end of `learn` (not for catch turns), `lift` + `streak` in `turn`, `win` in `finale`, `step` in `step()`.
- Freeze: nothing changed. The add-on listens to the engine's `big` event ("FREEZE!", "YOU HELD IT!").

## Cost (after the QA pass, 27 Dec; measured by `tools/n3d/extra/qa.cjs cost`)
- No extra on screen: 0 extra draw calls from extra.js (the light effects add 1).
- Friend on screen: +5 draw calls (body, fur, face, floor picture, sparks) and +25,100 triangles on a fast phone; +18,900 on `API.level` 1 and 2 (one fur layer).
  Before the QA pass it was +20 draw calls and +100,000 to +128,000 triangles. The friend is re-packed inside extra.js (`lightFriend`); `creature.js` is unchanged.

## QA pass (27 Dec): what changed
- Place: the friend stands in a screen corner that Nova's hands never reach (`"px": [x, y, height]` in parts of the screen, `"jamPx"` for the final dance). Measured over whole games with `qa.cjs reach` and `qa.cjs cover`.
  Pip stays between Nova and the child's animal (the wave has to pass through him) but is smaller, 15 points clear of her hand.
- Mimi's statue is real ice: pale and glassy, shine, frost glitter, dark crack lines that grow, flat ice shards when it breaks. No fur while frozen.
- A friend the child knows greets differently: visit 2 party hat + a wave ("HI AGAIN!"), visit 3 crown + a spin ("TA-DA!"), visit 4 bow + hops in from the side ("MISSED YOU!"), then round again.
- The small shelf is a column at the right edge (it used to lie over the speech bubble and the big word).
- Light effects (`fx.js`): a burst at Nova's body is drawn behind her and softer, the streak hoop stops at her waist, room gold is capped at 0.62, win rays and bars are half as bright.
- Tests: `qa.cjs seq | cover | reach | leak | store | cost`.
