# PLAN MAGIC: the first and the last 20 seconds of every Nova and friends game

Written 31 Dec 2026 by the MAGIC job (lane/n40-magic), before any code. Owner: Refael.
His words: "Nova should appear like magic while loading, maybe she steps into the room, maybe she pops out; she talks when ready and we use this time to make it pretty. At the end of each session a summary, and most most important she makes the user want to go back to play."
Built by the skill `arrival-and-comeback` (project doc claude/SKILL-arrival-and-comeback.md). Every number here is either from that skill, from a report named next to it, or marked [CLI-FILL] (my own choice, not measured on children yet).

Read this first: parts 1, 2, 5 and 13. The rest is for whoever builds on it.

---

## 1. What a child gets, in one paragraph

A tap on the link. In less than a second the room is there and alive: stars twinkle, the light ring glows. Loading is not a bar and not a percent: it is the magic itself. The ring fills with light, sparks fly to it, and the child can tap the sparks. When Nova's body is ready she comes in (through a door of light, out of the ring, or down on a star), looks at the child, smiles and says hello. Only then the play button comes. If the child was here before, she says one true thing about last time and keeps the promise she made then.
At the end the last 20 seconds are the best: light, a cheer, one exact true thing she saw, a small card with pictures and stars, one promise for next time, a goodbye. She leaves by the same magic she came with and the room goes to sleep. "Again" stands there once, small.

## 2. What is built (all new files)

| File | Job |
|---|---|
| `public/n3d/live/arrive/boot.js` | Runs before everything else. Shows the room in under 1 s, turns real loading into magic, sparks to tap, the entrance. No 3D library needed. |
| `public/n3d/live/mods/arrive.js` | Runs when her body is there. Her own part of the entrance (the 3D body comes in), her first words, the greeting for a return visit, the kept promise, the kind words while camera and voice still load. |
| `public/n3d/live/mods/bye.js` | The ending: high point, true thing, summary card for the child, summary for the grown-up, promise, goodbye, exit, sleeping room, small "Again". |
| `public/n3d/live/memory.js` | Saved play on the device behind one small interface (part 9). The APP job syncs it to an account later. |
| `public/n3d/live/arrive/*` | Room pictures (portrait, wide), the shadow of each character, `lines.json` (every line she says), sounds are made in code (no sound files, no money). |
| `public/n3d/live/magic-demo.json`, `magic-demo-nn.json`, `magic-demo-rio.json` | The demo page: arrival and ending in 40 s without camera. |
| `tools/n3d/arrive/*` | Film and test tools, this plan, the reports of the helper who scores. |
| `tools/n3d/magic/LINES.md` | Every line with characters and credits per voice, so recordings can drop in later. |

**The one switch.** A page gets arrival and ending by ONE key in its json: `"arrive": {}`. Options, all optional: `"arrive": {"who": "nova" | "nn" | "rio", "in": "a" | "b" | "c", "bye": true | false, "say": true | false}`.
- `who`: whose shadow and whose lines. Left out = read from the page (model file `rio-*` = rio, `nova-real` / `nova-star` = nn, else nova).
- `in`: a = door, b = ring, c = star. Left out = b on a first visit (the ring is in the room picture, so it is the surest), then a, c, b in turn on later visits, so coming back looks new.
- `bye: false` = arrival only (the door page `home` has no ending of its own).

**The one line outside my files.** `play.html` gets one tag in its head: `<script src="live/arrive/boot.js"></script>`. Without it nothing of mine can run before the engine, and "room in under 1 s" is impossible, because the engine loads add-ons only after her body. The tag is the whole change: boot.js does nothing at all on a page without the key (it reads the page json, which the engine reads anyway, and stops). The engine file is not touched. boot.js brings `mods/arrive.js` and `mods/bye.js` in by itself when the engine's body is ready, so a page does not have to list them in `"mods"`.

## 3. Arrival, second by second

Times are from the tap on the link. "Ready" = the engine has her body on the card (its own mark `ready`).

### 3.1 First visit, fast device (his phone: 7 s from page to start today, report freeze-laptop-test2)

| Second | What the child sees and hears | What really happens |
|---|---|---|
| 0.0 | tap on the link | |
| 0.1 to 0.3 | the room's colours, twinkling stars, a soft ring (drawn by code, no file needed) | boot.js runs from the head of the page, before the engine starts loading |
| 0.3 to 0.9 | the room picture fades in over it (portrait 28 KB, wide 34 KB) | one small picture; the old first picture with a girl in it is never shown on a page with the key |
| 0.3 on | entrance prop wakes: (a) a door of light with a thin crack, (b) the ring starts to fill, (c) a star far away in the window | |
| 0.5 to ready | REAL progress drives it: the crack widens, the ring fills clockwise, the star grows. Sparks drift to the prop. The child can tap sparks: each pops with a small chime and three little stars; the first tap also wakes the sound | progress = the engine's own marks (settings, game files, body file percent, body, parts, ready). No timer fakes it |
| ready (about 3 to 5 s) | 0.4 s the prop gathers itself (ring shrinks a little, door shakes, star hangs) | anticipation [skill 2.4] |
| +0.4 | ENTRANCE 0.7 s: she comes in. Light opens from the prop over the whole screen and her real 3D body is in it | the live picture is uncovered; her body comes with overshoot |
| +1.1 | settle 0.3 s, eyes to the child, smile | |
| +1.4 (aim: under 4 s) | FIRST WORD: "Hi! I'm Nova. Come and dance with me!" (recorded line, 2.2 s). Sound if the child has tapped anything, else the words in her bubble and her mouth moves | a browser gives no sound before the first tap; this is honest, not a bug |
| +2.0 | the play buttons rise from below ("Play with my camera", "No camera, use my finger") | the engine's own buttons, held back until she has come in |
| tap | the game's own start goes on as today | camera, body tracker and live voice load behind her |
| tap +1.5, only when the game has not begun | she says "I'm almost ready. Wait till you see this!" and sparks can be tapped again | the 27 s of "Connecting" on his laptop were a dead screen; now she is there |

### 3.2 First visit, slow device or slow internet

- Simple version by itself when the device says it is weak (2 processor cores or fewer, 2 GB or less, "save data", or the first pictures come slower than 20 a second): no spark flight, six CSS twinkles, the entrance is one soft grow and fade (0.5 s). Same words, same order.
- Loading that stands still for 8 s [skill 2.2]: the magic visibly waits (sparks hang in the air, the ring breathes) and one plain line appears: "Still coming. Tap the sparks while we wait!"
- 30 s and more: the line stays, the sparks stay tappable. Nothing counts down. Nothing says "error".
- Loading fails: the child reads "Nova can't come right now. Ask a grown-up to try again." with a "Try again" button; the grown-up gets the red banner with the file name (repo law: no silent fallbacks).
- "Reduce motion" on the phone: no flight, no shake, no flash. The room, a still glow, then a 0.4 s cross-fade to her.
- Sound off: everything is readable without sound (bubble, pictures). Nothing depends on a chime.

### 3.3 Return visit (same device)

| Second | What happens |
|---|---|
| 0.1 | boot.js already knows it is a return visit (memory on the device, read at once): the stickers the child has are on the shelf of the loading room. Something of the child's own within the first second |
| ready +1.4 | "Hi again! So good to see you!" (recorded, 2.5 s). Rio: "Hey, you're back!" (recorded) |
| +4.1 | ONE true thing from last time, from saved play only: "Last time you got the elbow wave." |
| +6.4 | THE KEPT PROMISE. If she promised a secret move: "I promised you a secret move. Here it is!" and she really does it (2.6 s), with its name in big letters. If she promised a sticker spot: the empty spot glows on the shelf: "Your sticker spot is waiting. Today we fill it!" |
| +9.5 | play buttons. A child who taps earlier is never held: the buttons come at +2.0 as on a first visit, the lines go on over them |

The greeting is said once a visit (one browser tab), not again on every game page.

### 3.4 Return after 8 days or more

The same, and never a word about the time away. No "where were you", no "you missed", no lost anything. Her line is "Hi again! So good to see you!" and then "I kept your stickers safe." The promise is kept exactly as if it were the next day.

### 3.5 Coming from the door page (home)

The door page makes the game ready under her running talk (shell.js) and hands her over. There the arrival stays out (nobody waits at a loading screen), the ending stays on.

## 4. The three entrances

All three use one mechanism, so each character and each page gets all three: the loading room lies over the live picture; at the entrance, light opens from one point and uncovers the live picture, while her real body comes in. She leaves at the end by the same one, backwards.

| | While loading (driven by real progress) | Anticipation 0.4 s | Entrance 0.7 s | Her body | Exit at the end |
|---|---|---|---|---|---|
| **a. Door** | a tall door of light stands in the wall; a crack of warm light widens; her shadow (the right character's) grows in it | the door shakes once | the door swings open, light floods out | she steps forward out of the light: from small and far to her place, two small steps | she steps back, the door closes on a thin line of light |
| **b. Ring** | the room's own neon ring fills clockwise with bright light; sparks fly into it | the ring pulls in | the ring flashes, she pops out | from nothing to a little too big, then her size (overshoot) | she jumps back into the ring, it winks out |
| **c. Star** | a star in the night window grows and twinkles faster | it hangs, trembling | it falls in an arc to the rug, lands with a burst | she rises out of the landing light, bottom to top | she turns into light and the star flies back to the window |

Never shown: a percent number, a spinner, a wrong character, an error word.

## 5. The ending, second by second

Starts when the game says it is over (the engine's own `done`). The game's own last line and win card run first, as today; then:

| Second | What the child sees and hears | Rule |
|---|---|---|
| 0.0 | HIGH POINT: the room lights run with colour, sparks from the floor, a win chord, she cheers with her whole body | most light and movement of the whole visit [skill 3.1]. If nothing was won: the same light, softer, and she waves. Never a miss, never a fade |
| 1.6 | ONE TRUE EXACT THING: "You got the elbow wave!" | from what the camera really counted (part 6). No number the camera did not count |
| 4.2 | SUMMARY CARD comes up: at most 3 pictures with stars. A ribbon "NEW" on what is new since last time. The sticker of this game lands in its spot with a pop | pictures before words, a child of 6 can read it without reading |
| 10.0 | THE PROMISE, shown not told: a wrapped gift appears in the next empty spot: "Next time: my secret move." | one promise, and she keeps it (part 7) |
| 13.2 | GOODBYE: she waves. "Bye! See you next time!" | she ends the visit herself, warmly |
| 15.8 | EXIT by the same magic she came with | |
| 17.0 | the room goes to sleep: lights down, stars up, the card stays | a real stopping point [skill 3.5] |
| 18.0 to 20.0 | small buttons: "Again" (one, small), "All games", and a small "For grown-ups" | "Again" is never said aloud and never repeated |

**Session cap.** If the minutes played today reach the page's cap (`guard.capMin`, 15 where a page sets none [guard default]), there is no "Again": she says "That was a lot of dancing. Time for a rest. Bye!" and only "For grown-ups" stays. The guard's own break screen stays as it is.

**Leaving in the middle.** Closing the page or the app is always fine. What was played is saved quietly (minutes, what was counted so far). No ending plays, no promise is broken, nothing is lost. Next time she says "Last time we played together." or, when something was already counted, that counted thing.

## 6. The true thing: where it comes from

bye.js listens to what the games already announce (the event contract in live/mods/README.md) and writes nothing of its own:

| Game | What is counted by the game | Her line at the end | Her line next visit |
|---|---|---|---|
| Wave (t-wave3, t-wave) | joints the child got: wrist, elbow, shoulder; the wave sent back | "You got the elbow wave!" · all three: "You got the whole arm wave!" · sent back: "You sent the wave back to me!" | "Last time you got the elbow wave." |
| Up Groove (t-up) | lifts on the beat, the longest row | "I counted 14 lifts on the beat!" · a row of 4 or more: "6 lifts in a row!" | "Last time I counted 14 lifts." |
| Energy (t-energy) | levels filled | "You filled 2 energy levels!" · all: "You filled the whole room with energy!" | "Last time you filled 2 energy levels." |
| Freeze | freezes held | "You held 3 freezes!" | "Last time you held 3 freezes." |
| Magic moments (t-magic) | LATER: the game does not announce the animal yet, so today it gets the plain line below | | |
| Anything, nothing counted (finger play, no camera, camera saw nobody) | only that the game was played to its end | "Thanks for playing with me!" (thanks, not praise: it is true even for a child who only watched) | "Last time we played together." |

Stars on the card = things counted (one star per joint, level or held freeze, at most 3 a picture). A child who did little gets a card with what is true (the heart "You came to dance") and no empty stars. Nothing is ever shown as missing.

## 7. Reasons to come back, and which we use

| Reason | Use it? | Why |
|---|---|---|
| A wrapped secret move she shows next time | YES, first | curiosity; she keeps it herself, visibly, in the first seconds of the next visit. Five moves ready, tried on Nova, New Nova and Rio: the star, the disco, the sky reach, the cross, the roll |
| A sticker spot still empty | YES | a collection that only grows. Eight spots: hello, wave, up groove, freeze, energy, magic, secret move, back again. A spot is never taken away |
| "New since last time" on the card | YES | own progress, compared only with the child's own last visit |
| A friend who wants to learn (Pom the rabbit) | LATER | needs the friends add-on of another lane; one key, see part 11 |
| A streak that can be lost | NEVER | skill part 4 |
| Daily reward, countdown, "only today" | NEVER | skill part 4 |
| Sad face or "don't go" | NEVER | skill part 4 |
| More stars for more minutes | NEVER | skill part 4 |
| Surprise boxes | NEVER | skill part 4. The wrapped gift always holds exactly what she said |
| Notifications, reminders | NEVER (not built) | no daily nagging |

Which promise: an unseen secret move if one is left; else an empty sticker spot (she names the game that fills it); else "Pom wants to dance with you again."

## 8. Every line she says

Exact words. "Recorded" = a recording that exists is reused, the words fit. "Stand-in" = no sound yet: the words stand in her bubble for the time a voice would take and her mouth moves; a recording drops in by name later. Counts and credits: `tools/n3d/magic/LINES.md` (made from `live/arrive/lines.json`, the one source).

| Id | When | Nova and New Nova | Rio |
|---|---|---|---|
| a_first | first visit, after the entrance | "Hi! I'm Nova. Come and dance with me!" (recorded: voice/hello2) | "Hi, I'm Rio!" (recorded: rio/voice/hi) then "Come and dance with me!" (stand-in) |
| a_almost | after the tap, if the game needs more than 1.5 s | "I'm almost ready. Wait till you see this!" (stand-in) | same words (stand-in) |
| a_back | return visit | "Hi again! So good to see you!" (recorded: voice-fe/n_back) | "Hey, you're back!" (recorded: rio/voice/back) |
| a_last_* | return visit, one of part 6 | "Last time you got the elbow wave." and the others of part 6 (stand-in) | same |
| a_long | return after 8 days or more | "I kept your stickers safe." (stand-in) | same |
| a_kept_move | promise was a move | "I promised you a secret move. Here it is!" (stand-in) | same |
| a_kept_spot | promise was a sticker spot | "Your sticker spot is waiting. Today we fill it!" (stand-in) | same |
| b_true_* | ending, one of part 6 | "You got the elbow wave!" and the others of part 6 (stand-in) | same |
| b_new | something is new since last time | "That is new since last time!" (stand-in) | same |
| b_next_move | promise: move | "Next time I show you my secret move." (stand-in) | same |
| b_next_spot | promise: sticker | "One sticker spot is still empty. Next time!" (stand-in) | same |
| b_next_pal | promise: friend | "Pom wants to dance with you again." (stand-in) | same |
| b_bye | goodbye | "Bye! See you next time!" (stand-in). After a win: "Whoa, I loved that. Come back and dance with me!" (recorded: voice/end) | "Bye! See you next time!" (stand-in) |
| b_cap | cap reached | "That was a lot of dancing. Time for a rest. Bye!" (stand-in) | same |

Not her voice (plain words on the screen): "Still coming. Tap the sparks while we wait!" · "Nova can't come right now. Ask a grown-up to try again." · "Tap for sound".
One mouth: every line goes through the engine's one voice door (`API.say`), so it waits for a game line and never talks over one. Live voice on (brain): arrival and ending say nothing themselves in that moment, bubbles only.

## 9. What is saved on the device (`live/memory.js`)

One place: `localStorage["nova.memory.v1"]`. Nothing is sent anywhere. No name, no picture, no sound, no birthday. If the browser forbids saving, everything works for this visit and nothing is remembered.

```
MEM.get(key, fallback)        one small value
MEM.set(key, value)
MEM.sessions()                the last 30 visits, newest last
MEM.begin({game, who})        a visit starts (bye.js calls it at the game's start)
MEM.note(patch)               facts counted so far (saved at once, so leaving in the middle loses nothing)
MEM.end(patch)                the visit ended with its ending
MEM.promise()                 the open promise or null
MEM.promise({kind, id, text}) she makes one (only one is open at a time)
MEM.keep()                    she kept it (date written, the promise closes)
MEM.stickers()                ids the child has
MEM.stick(id)                 add one (never removed)
MEM.stat(name, n)             a counter for part 10
MEM.dump() / MEM.load(obj)    all of it as one object: the APP job syncs with these two
MEM.onChange(fn)              called after every save: the APP job hooks its sync here
MEM.forget()                  wipes it (the grown-up card has the button)
```
One visit in the list: `{t: start time, game, who, min, done, left, won, facts: {parts, lifts, row, levels, held, animal}, said: "the true line", stars, again}`.

## 10. What is measured

All on the device (memory `stats` and the engine's own log line), nothing sent:
time to first picture, to her first word, to play (aims on his phone: under 1 s, 4 s, 10 s) · sparks tapped while waiting · left during loading · ending seen to the last second · "Again" tapped · came back within 1, 3, 7 days · kept promise shown · which entrance was shown.
Read them with `MAGIC.report()` in the browser console, or on the grown-up card under "For the builders". Change one thing at a time [skill part 6].

## 11. Where it is switched on, and the one key for the other lanes

On by this job (their builders are finished): `t-wave3`, `t-up`, `t-energy`, `t-magic`, `home` (arrival only), and the demo.

For the lanes still running, add ONE key to the page json when the lane is done. Nothing else:

| Lane | Pages | The key |
|---|---|---|
| FREEZE-SONG (n38) | t-freeze, t-freeze3 | `"arrive": {}` |
| RIO-FILM (n39), STAR-RIO (n35) | rio-up, rio-star and every Rio page | `"arrive": {"who": "rio"}` |
| STAR-NOVA (n36), NN-GAMES (n34) | nn-wave, nn-up, nn-energy, nn-freeze, nova-star, nova-real | `"arrive": {"who": "nn"}` (the small script in play.html that swaps New Nova's first picture is then not needed for these pages, but may stay) |
| Friends (pals.js), for the "friend wants to learn" promise | any | later: `MEM.promise()` gives `{kind: "pal"}`; Pom waves when the page starts |
| APP (n42) | public/app | import `live/memory.js`; use `MEM.dump()`, `MEM.load()`, `MEM.onChange()` |

Demo: `play.html?c=magic-demo` (40 s, no camera). `&arrive=a | b | c` picks the entrance, `&who=nova | nn | rio` the character, `&visit=first | back | long` pretends the kind of visit (the demo keeps its own memory, apart from real play).

## 12. What could go wrong

| Risk | What we do |
|---|---|
| No sound before the first tap (every browser) | sparks invite a tap; her first line also stands in the bubble; a small "Tap for sound" |
| The loading room and the live picture do not line up | the entrance opens through a bright rim of light, never a plain cross-fade (except "reduce motion", where it is a soft one) |
| The first picture with old Nova flashes before my room on a first visit | boot.js is in the head and covers the page before the body is drawn |
| Arrival makes loading slower | boot.js is small and uses no 3D; sparks stop when the device is slow; measured in the test with a 4 times slowed processor |
| She says something untrue about last time | only saved counts are used; a visit with nothing counted gets the plain "we played together" |
| Two voices | everything through `API.say`; quiet while live voice talks |
| The game's own end buttons and mine both on screen | bye.js takes over the end screen on pages with the key and uses the game's own buttons underneath (their clicks) |
| A child in a loop of "Again" | one small button, never spoken, gone at the cap |
| Another lane changes play.html | my change is one tag; merge by hand if it clashes |
| Storage blocked (private mode) | works for the visit, nothing remembered, no banner for the child |
| Rio or New Nova cannot do a secret move (other body system) | tested per character; a move that does not play is taken out of that character's list, the promise falls to the sticker spot |
| The promise is made and the child comes back on another device | no promise is claimed there; the APP sync will carry it |

## 13. Needs money or Refael

| What | Why | Rough size |
|---|---|---|
| Recording the stand-in lines in Nova's voice | today they are silent bubbles | about 30 short lines, counts in LINES.md (ElevenLabs credits = characters) |
| Rio's lines | his free voice can make them at no cost; done by this job if the tools run here, else listed | 0 |
| His phone and one real child of 6 to 9 | every number above is a guess until measured: do they tap the sparks, do they watch the ending, do they ask to come back | 10 minutes each |
| A drawn door that belongs to the room picture | the door of light is made in code; a painted one would look richer | one picture |
| A short music sting for the ending | the win chord is made in code | one 3 s sound |
| Words for the grown-up about what is kept | I wrote plain ones; a lawyer should read them before this is sold to families | one page |
| Decide: which entrance is THE Nova entrance | I built three, as asked. Pick after seeing the demo | 1 minute |

## 14. Test plan

`tools/n3d/arrive/film.cjs` films arrival and ending at 384x693 at 2.81 pixels a point (his phone), 390x844, 1536x826 (his laptop); normal and 4 times slowed processor; loading that takes 3 s, 10 s, 30 s and loading that fails; first visit, return visit, visit after 8 days; leaving in the middle. Stills are looked at, not only counted. One helper who did not build it scores as a child of 6, a child of 9, a mother and a game designer on: magic, clear, short, warm, wants to come back, honest. Goal 8, at most four rounds, every score written down, no pass written that was not one. `tools/n3d/test/all.cjs` for the pages switched on.
