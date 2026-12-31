# What you are looking at

A children's dance game in the browser (children 6 to 10, a 3D character called Nova; her friends New Nova and Rio). The owner asked for two things:
"Nova should appear like magic while loading, maybe she steps into the room, maybe she pops out; she talks when ready and we use this time to make it pretty. At the end of each session a summary, and most most important she makes the user want to go back to play."

So there is an ARRIVAL (what the child sees from the tap on a link until the game starts) and an ENDING (the last 20 seconds after a game: a high point, one true thing she says, a summary card, a promise for next time, a goodbye, she leaves, the room sleeps, a small "Again").
Three entrances exist: a = through a door of light, b = out of the light ring, c = down on a star.
Rules the makers set themselves for children: no streaks that can be lost, no guilt, no pressure, no countdowns, no rewards for more minutes, no surprise boxes, nothing untrue (she may only say what the camera really counted), a grown-up can see a plain summary on one tap.
There is NO recorded voice for most new lines yet: the words stand in a white bubble at the top and her mouth moves (a browser also gives no sound before the first tap). Two lines reuse old recordings.

# The material (folder /dev/shm/magic/out/mx2)

Every case has `<case>-sheet.jpg` (stills in time order, left to right, top to bottom) and `<case>.json` (measured milliseconds: `css` = first picture, `pic` = room picture, `ready` = her body loaded, `here` = she stands, `word` = first word; and the log of the ending in seconds). Two cases also have a real-time film (`phone-first-b.mp4`, `phone-back-a.mp4`): take frames with ffmpeg if you want to see more moments.
Stills cannot show movement or sound. The three `slow-motion-*` sheets show each entrance four times slower so the in-between pictures can be seen.
The machine that filmed has no graphics card: loading there takes 3 to 8 s. Judge the order and the look, not the absolute seconds, except where a case is about slowness.

| Case | What it is |
|---|---|
| slow-motion-a, -b, -c | the three entrances, slowed 4 times |
| phone-first-a, -b, -c | a first visit on a phone of 384x693 points (the owner's phone), demo page: arrival, 8 s of dancing, the whole ending |
| tall-first-b | the same on 390x844 |
| laptop-first-a, laptop-back-c | a laptop window of 1536x826; "back" = a return visit the next day |
| phone-back-a | return visit next day: greeting, one true thing from last time, the kept promise (she really does the secret move), then the ending with what is new |
| phone-long-b | return after 9 days |
| phone-rio-back, phone-nn-first | the other two characters (Rio, New Nova) |
| slowcpu-first-b, slowcpu-simple | processor slowed 4 times; "simple" = the lighter version a weak phone gets |
| load3-a, load10-c, load30-b | the body file takes 3, 10, 30 s to arrive |
| loadfail-b | the body file never arrives |
| calm-first | the phone asks for "reduce motion" |
| game-up-leave | a REAL game page (Up Groove): arrival, tap on play, the child leaves after 12 s, comes back (second row of the sheet starts at the return) |
| game-energy-end | a REAL game (Energy) played to the end by a robot player that plays well: the ending on a real split-screen game (top half Nova, bottom half the player's camera) |
| game-up-still | a REAL game where the player did nothing at all: what does she say, what is on the card |

The demo page's play is pretended (it has no camera); its card says so in small letters.

# Round 2 (after changes)
Folder /dev/shm/magic/out/mx3 holds the cases that were filmed again after changes: phone-first-b, phone-back-a, laptop-back-c, load30-b, calm-first, game-energy-end, game-up-leave. The other cases in mx2 are as before, except that the ending is now shorter everywhere (buttons at 14.6 s instead of 18 s) and a tap anywhere jumps to the next beat of the ending (stills cannot show that). The "For grown-ups" card is shown in /dev/shm/magic/out/gu-grown.jpg. The "Record this game?" question, "Log", "Send log" and the "Grown-up check" belong to the owner's test build and to other teams; they are not part of what is judged, but say so if they still hurt.
