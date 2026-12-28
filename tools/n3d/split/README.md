# Half screen (28 Dec 2026)
Owner: "the cam should be half screen bottom". Page json `"split": 1` (home, home-talk, t-up, t-wave, t-freeze, t-energy). Old pages have no key and load nothing of it. `&split=off` in the address = the old layout.
- Upright: Nova top half, the player's camera bottom half, full width, mirrored. On its side or a laptop: Nova left, the player right. It starts with the visit; the start screen is as before.
- Code: `live/split.js` (sizes, places, the "camera is off" picture with one button), `cuekit.js` camPaint (camera picture past the 240 x 320 core to all edges; a soft copy fills what the camera does not have), engine.js (her canvas = her half, `shotsSplit` = her framing in it).
- Her framing: `"shotsSplit"` in the page json, same numbers as "shots". Games: head to feet, room for her words above her hair, also when she jumps. Door: from the waist up.
- Free places: her face and body, his body (a game) or his face (the door). Words: her line above her head, his words low in his half, the count dots on the line between the halves, AGAIN / NEXT in the bottom corners, the chat low in her half.
- Tests: `test/page.js` measures the player's body in the picture instead of "nothing over the You box" (his picture is now the background of half the screen).
- Look: `stills.cjs` (every page, size, moment), `states.cjs` (no camera, desk, nobody, chat open, the end). Lights on the joint: middle value 0 %, 95 of 100 looks under 1.2 % of body height (knees, wrist, elbow; three sizes, a drawn player).
Not tested: a real phone, a real person.

## Later on 28 Dec (from his phone picture)
Door: the four games are one small strip, his face and chest stay free. The talk = two small lines on her side of the join; "Type" opens one line to write in, right above them. Nothing sits in the lowest 48 px of his half on the right, because Lovable's own badge lies there (`--lb`; `badge.js` = a stand-in for the stills).
