---
name: arrival-and-comeback
description: Use when designing or building the first seconds (loading, the character's magic entrance) and the last seconds (summary, goodbye, reason to return) of any Nova or friends game, or any kids app with a live character.
---
# Arrival and comeback: the first and the last 20 seconds (31 Dec 2026, built once and corrected the same day)

Parts 1 to 6 were checked on the web on 31 Dec 2026. Part 7 is what building it taught us (MAGIC job, repo refael-ai-flow, lane n40). Not yet proven on real children: measure it (part 6).

## 1. Why these two moments
- People remember a game by its strongest moment and by its end, not by its length (peak-end; shown for casual games, CHI 2016). The end decides whether they want to play again.
- A wait feels shorter when something moves at a moderate speed, when the screen already shows what is coming, and when the user can do something. A blank screen or a spinner feels longest. Many people leave at a wait.

## 2. Arrival: loading IS the entrance
1. Under 1 second: her room is on screen (colours from code at once, then one small picture), with something alive: stars twinkle, the ring glows.
2. Real progress drives the magic, never a fake timer: the ring fills, a door of light opens with her shadow in it, a star grows. Stalled loading = the magic visibly waits, and after 8 s a plain line says so.
3. Something to do while waiting: tap the sparks. Nothing here is needed to go on. Show without words that a spark can be tapped (one spark wears a pulsing ring until the first tap).
4. She enters when her body is ready: steps through the door, pops out of the ring, or drops from a star. Anticipation (0.4 s), entrance (0.7 s), settle (0.3 s), then eyes to the player and a smile.
5. She talks as soon as she stands, before camera and tracker: "Hi! I'm Nova. Come and dance with me!" Heavy parts load behind her talking. After the tap on play, if the game needs more than 1.5 s: "I'm almost ready. Wait till you see this!"
6. Back again: "Hi again! So good to see you!", then ONE true thing from saved play ("Last time you got the elbow wave."), then the kept promise. First time: hello first.
7. Never show the wrong character, a percent number or an error word to a child. Missing file = red banner for the grown-up, a kind line and "Try again" for the child.

## 3. Ending: a peak, a summary, a door left open
1. Last 20 seconds are a designed high: the biggest cheer, most light, a win sound. Never end on a miss or a fade. Nothing counted = she waves and says thanks; thanks is not praise.
2. One true, exact thing she saw ("You got the elbow wave!"). No numbers the camera did not count.
3. Summary card for the child: pictures and stars, at most 3 things, a NEW ribbon on what is new since last time, a sticker that lands in its spot.
4. Summary for the grown-up (one tap, plain words): minutes, what was practised, what is new since last time, what the camera cannot see, what is kept on the device, a Forget button.
5. A real stopping point: she says goodbye herself, leaves by the same magic, the room goes to sleep. "Again" is offered once, small, never spoken, and not at all after the day's play cap.
6. The reason to return is curiosity and a promise, shown not told: a wrapped gift on the card ("Next time: my secret move"), a sticker spot still empty. She keeps the promise in the first seconds of the next visit, visibly.

## 4. Never (children)
No streaks that can be lost, no "don't leave", no sad face when they stop, no countdown offers, no rewards for more minutes, no surprise boxes, no daily nagging, no asking the child for data. After the session cap she ends warmly herself. These are the tricks regulators and researchers name as harmful for children; we do the opposite: nudge to breaks and to a happy stop. A long time away is never mentioned.

## 5. Build rules
- One shared file for arrival and one for ending, switched on per page by ONE key; every game and every character uses them.
- Saved play lives on the device by default, behind one small interface, so an account can sync it later.
- Voice lines recorded once per character; the live voice only answers. Until a line is recorded it is a silent stand-in: the words in her bubble for the time a voice would take (about 15 letters a second), her mouth moving.
- Entrance and exit also work with sound off, slow phones (simple version) and "reduce motion".

## 6. Measure
Log: time to first picture, to her first word, to play; taps during the wait; left during loading; ending seen to the last second; Again tapped; came back within 1, 3, 7 days; kept promise shown. Change one thing at a time.

## 7. What building it taught us (31 Dec 2026)
**Where the code must sit**
- An engine that loads its add-ons after the character's body cannot show an arrival from an add-on: by then the wait is over. The arrival needs one small plain script in the HEAD of the page, with no 3D library, that reads the page's settings itself. It brings her own files in when the body is there.
- That script must decide before the body of the page is drawn, or the old first picture flashes. Keep a small list on the device of which pages have an arrival, so a return visit covers the page at once; on a first visit hold the old picture dark until the page's settings have answered.
- Do nothing at all on a page without the key. Test that page too.

**Making the loading room and the live picture one place**
- Frame the loading picture with the SAME numbers the engine uses for its first camera shot. Then the entrance can open a hole of light in the loading picture and the live picture behind it fits. Two different crops with a cross-fade look like a jump (the owner had already reported that jump).
- Read progress from what loading really did: the engine's own stage marks and its file percent. Ease the shown value towards the real one; never past it.
- Things that must not freeze (twinkles, the breathing ring) go on CSS animations: they keep moving while the processor compiles the 3D. Sparks on a canvas stop in those moments, so they are the extra, not the base.
- Her shadow in the door is made from her real 3D body (one still with her, one without, the difference is the shape), so each character gets his or her own.
- The entrance of the body is her real body: scale and place are changed after the engine has posed her, on the same clock as the light. Out of a ring = grow around the chest, not up from the feet.

**Sound and voice**
- No browser plays sound before the first tap. So: sparks invite a tap, the first tap wakes the sound, a small "Tap for sound" shows until then, and every line also stands as words. Do not design an arrival that only works with sound.
- One mouth: every line of arrival and ending goes through the engine's one voice door and waits for a game line.
- Lines with a number in them ("I counted 14 lifts") need one recording per number: 400 recordings for two facts. Prefer true things without numbers, or let the live voice say the number.
- A free voice (Kokoro, for Rio) made 30 lines in a few minutes at no cost. Nobody has listened to them yet.

**The ending**
- Do not take over the game's own last line: wait until her mouth is free, then begin.
- The true thing comes only from what the games already announce (lift, level, held, win). A game that announces nothing gets "Thanks for playing with me!", which is true for everybody.
- On a split screen the card belongs in the player's half: his camera picture is not needed any more and nothing covers her face.
- Other parts also want the end screen (the way back to all games, test buttons). Do not hide them for good: let them come back in a free strip when the ending has been seen. A robot test that clicks the old button found this.
- A tap anywhere jumps to the next beat of the ending. Nobody is held for 20 seconds.
- A page that starts by itself fires no "start": begin the saved visit yourself.

**Memory and promises**
- Save the visit at its start and after every counted thing, so leaving in the middle loses nothing and breaks no promise.
- One promise open at a time. It is kept only when it was really shown: a child who taps play before the secret move keeps the promise for next time.
- A demo needs its own pretend memory, apart from real play, and must say on its card that the play is pretended.

**Testing**
- Stills cannot show an entrance of 0.7 s. Add a slow-motion switch and film that.
- Film: his phone's size, a tall phone, his laptop; processor slowed 4 times; loading of 3, 10, 30 s; loading that fails; first visit, return, return after 8 days; leaving in the middle; reduce motion; the simple version; one real game to its end; one game where the player did nothing.
- Let somebody who did not build it score it as a child of 6, a child of 9, a mother and a game designer. Write every score down.

Code: `public/n3d/live/arrive/boot.js` (head script), `live/mods/arrive.js`, `live/mods/bye.js`, `live/memory.js`, `live/arrive/facts.js` and `lines.json`; tools and the plan in `tools/n3d/arrive/`; every line with its characters in `tools/n3d/magic/LINES.md`.

## Sources
- Gutwin et al., Peak-End Effects on Player Experience in Casual Games, CHI 2016: dx.doi.org/10.1145/2858036.2858419
- Stanford GSB (Ding, Kyung): moderate-speed loading animation gives the shortest felt wait: gsb.stanford.edu/index.php/node/628868
- Khuc, Drexel 2024: looped animation plus skeleton screen felt shortest (134 people)
- van Nimwegen, van Rijn, ECCE 2022: active waiting feels shorter
- UK ICO Children's code, standard 13 (nudge techniques): ico.org.uk
- Designing for Disengagement (children's exit from play): arxiv.org/abs/2303.15400
- Google, Building for kids: developers.google.com/building-for-kids/designing-engaging-apps
