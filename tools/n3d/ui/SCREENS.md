# SCREENS: every screen of the game site, and how the test reaches it (lane n41 SCREEN, 31 Dec 2026)

Machine list: `tools/n3d/ui/screens.cjs` (`{ PAGES, SIZES }`, contract in README.md). This file is the same list for people, with what was reached in the check run.
Check run: every run and step at 384x693 and at 1536x826, one still a step, every still looked at on contact sheets (runner and stills: `/dev/shm/out/n41/A/`, not in the repo).
Result: 389 of 389 steps reached on the phone size (573 s), 387 of 389 on the laptop size (795 s). The two missing ones are by design of the page (see the Energy table).

## How a step works
- `go(P, L)` runs the test's game clock without drawing until a condition on the page's own state is true (part name `P.n`, the text of the sign, the words of her bubble, a button), then a short moment more so the thing has popped in. Every wait has a cap in seconds of game time; over the cap it throws `Error('not reached: ...')` with where the page stands.
- The pretend child is put in BEFORE the start button is pressed (`begin(P, L, kid)` in screens.cjs). Then the page starts with the camera as its source. Why the first smoke test stood at STEP IN for 60 s: the start button was pressed first (the page fell into finger play and fired its start with `src: finger`), and the Wave player of `games/bench_page.js` throws inside the new Wave page (`__n.wv.robot` is not there; the engine swallows the error), so no body point ever arrived. Each game now gets the pretend child of its own lane: Wave 3 `wave3/kid3.js`, Freeze 3 `freeze3/kid3.js` + `qa/doll.js`, Rio `riohd/kid.js`, all others `test/person.js`. No picture of a real person is used anywhere.
- The first run of a page holds back her model file (`puppet/*.glb`), so the loading screen stands; the step `start` lets it go, waits for `window.ready` and puts in the test hooks (`L.hooks`).
- With the test clock (`?film=1`) the engine does not bring the start buttons back at the end (engine.js, `if (s.done && !FILM ...)`). screens.cjs does what that one line does (`#go` shown, "Play again", "No camera" hidden) on the event `done`. Freeze has its own switch `&ends=1`, which is used too.
- A tap that would open another page (a game on the door, All games) is caught by `window.__doorGo`, as `test/walk.cjs` does; the screen before the jump is what is judged.
- States need fresh tabs: recording question answered (`localStorage nova.rec.v1 = no`), name known (`sessionStorage nova.door.v1`), camera refused (the browser's camera call answers NotAllowedError), microphone (the pretend speech service `listen/fake.js`: ok, refuse, none), a missing file (the request is answered 404), reduced motion (`calm: true` of lib.cjs open).
- `lay`: what the moment SHOULD be by SKILL-nova-screens part A. No page declares `body[data-lay]` yet. QUESTION: the start screen before the tap has no camera half, so it is listed as `card`; the loading screen is listed as `talk` because part A names it there.

## Pages
| Page | Who | Lane | In PAGES | Note |
|---|---|---|---|---|
| play.html?c=home | Nova | free | yes | the door |
| t-wave3 | Nova | free | yes | the new Wave. The door does NOT open it: its Wave button opens t-wave |
| t-up, t-energy, t-magic | Nova | free | yes | t-magic is not linked from the door (four buttons: Up Groove, Wave, Freeze, Energy) |
| t-wave | Nova | free (old page) | yes | the page the door opens for "Wave" (home.json, door.games). Main screens only |
| t-freeze | Nova | n38 | yes | |
| rio-up, rio-star | Rio | n39, n35 | yes | rio-star is a show page with six buttons, it starts by itself |
| nn-wave, nn-up, nn-energy, nn-freeze | New Nova | n34 | yes | the same games with another body ("as" in the json); main run and no camera. They have no Log button (mods- log) |
| nova-real, nova-star | New Nova | n34, n36 | yes | show pages with buttons (Dance, Groove, Freeze, Parts, Old Nova / New Nova), they start by themselves |
| public/n3d/index.html | | | no | "Nova 3D test": an older test page of another engine (no play.html link in it, nothing links to it from the door). Not part of the game |
| home-talk, t-up-talk, t-freeze3, t-freeze-old, nova-real-old, safe2 and the live.html pages | | | no | not reachable from the door; test or older pages |
The door leads only to: t-up, t-wave, t-freeze, t-energy (door.js, `door.games` of home.json). Every game page leads back to home ("All games", the house button, "Play another game").

## The tables

### home (Nova, lane free)

| id | title | lay | how reached | phone 384x693 | laptop 1536x826 |
|---|---|---|---|---|---|
| loading | Loading: Nova's first picture and the words "Loading Nova…" | talk | run 1 "first visit, camera, name typed, a game picked", step 1: a pretend child stands in the picture; the test types the name and taps the buttons | yes | yes |
| start | Start screen of the door: Play with my camera, No camera (first visit: with the question about recording) | card | run 1 "first visit, camera, name typed, a game picked", step 2: a pretend child stands in the picture; the test types the name and taps the buttons | yes | yes |
| log-sheet | The Log sheet (the small Log button on the start screen) | card | run 1 "first visit, camera, name typed, a game picked", step 3: a pretend child stands in the picture; the test types the name and taps the buttons | yes | yes |
| start-plain | Start screen after "No" to the recording question | card | run 1 "first visit, camera, name typed, a game picked", step 4: a pretend child stands in the picture; the test types the name and taps the buttons | yes | yes |
| hello | Hello: "Hi! I'm Nova, your dance teacher! What's your name?" | talk | run 1 "first visit, camera, name typed, a game picked", step 5: a pretend child stands in the picture; the test types the name and taps the buttons | yes | yes |
| name | The name question: the box "What's your name?", "That's me!", "No name today" | talk | run 1 "first visit, camera, name typed, a game picked", step 6: a pretend child stands in the picture; the test types the name and taps the buttons | yes | yes |
| name-typing | A name is typed: "That's me!" lights up | talk | run 1 "first visit, camera, name typed, a game picked", step 7: a pretend child stands in the picture; the test types the name and taps the buttons | yes | yes |
| name-said | She says the name back (big word "Noa!") | talk | run 1 "first visit, camera, name typed, a game picked", step 8: a pretend child stands in the picture; the test types the name and taps the buttons | yes | yes |
| games-offer | She offers the games (her line, the four game buttons) | talk | run 1 "first visit, camera, name typed, a game picked", step 9: a pretend child stands in the picture; the test types the name and taps the buttons | yes | yes |
| games | Game choice: four buttons, she waits | talk | run 1 "first visit, camera, name typed, a game picked", step 10: a pretend child stands in the picture; the test types the name and taps the buttons | yes | yes |
| chat-open | Chat box open on the door (the Type button) | talk | run 1 "first visit, camera, name typed, a game picked", step 11: a pretend child stands in the picture; the test types the name and taps the buttons | yes | yes |
| chat-answer | Chat: he typed "hello nova", her answer | talk | run 1 "first visit, camera, name typed, a game picked", step 12: a pretend child stands in the picture; the test types the name and taps the buttons | yes | yes |
| picked | A game is picked (Wave): the button lights, her line, the next page opens | talk | run 1 "first visit, camera, name typed, a game picked", step 13: a pretend child stands in the picture; the test types the name and taps the buttons | yes | yes |
| name-again | No answer to the name question: she asks once more ("I'd love to know your name...") | talk | run 2 "nobody answers, then "No name today"", step 1: the camera shows an empty room | yes | yes |
| no-name | "No name today" tapped: her line without a name | talk | run 2 "nobody answers, then "No name today"", step 2: the camera shows an empty room | yes | yes |
| games-again | No game picked: she invites again | talk | run 2 "nobody answers, then "No name today"", step 3: the camera shows an empty room | yes | yes |
| back | Back from a game: the name chip, "you're back", the games at once | talk | run 3 "back from a game (name known)", step 1: the tab remembers the name and a game just played | yes | yes |
| nocam-hello | No camera: the card "Your camera is off" in his half, her hello | talk | run 4 "no camera (finger)", step 1: the button "No camera, use my finger" (no camera at all) | yes | yes |
| nocam-name | No camera: the name question | talk | run 4 "no camera (finger)", step 2: the button "No camera, use my finger" (no camera at all) | yes | yes |
| nocam-games | No camera: the game choice | talk | run 4 "no camera (finger)", step 3: the button "No camera, use my finger" (no camera at all) | yes | yes |
| cam-refused | Camera refused at the start button: the card "Your camera is off" in his half | talk | run 5 "camera refused", step 1: the camera button with a camera that says no | yes | yes |
| cam-blocked | "Turn my camera on" tapped, refused again: "The camera is blocked. Tap the lock..." | talk | run 5 "camera refused", step 2: the camera button with a camera that says no | yes | yes |
| nobody | Nobody in the camera picture: the badge "Looking for you", the name question | talk | run 6 "nobody in the picture", step 1: the camera shows an empty room | yes | yes |
| close | Sitting close to the camera: the name question (his face must stay free) | talk | run 7 "sitting close (laptop seat)", step 1: a pretend child who is too near to the camera | yes | yes |
| close-games | Sitting close: the game choice | talk | run 7 "sitting close (laptop seat)", step 2: a pretend child who is too near to the camera | yes | yes |
| mic-note | Start of play: the note "I can't hear you yet. Tap the mic, or use the buttons." | talk | run 8 "microphone on (pretend speech service)", step 1: a pretend speech service that hears him | yes | yes |
| mic-on | Mic tapped: the button says On, the badge says Listening | talk | run 8 "microphone on (pretend speech service)", step 2: a pretend speech service that hears him | yes | yes |
| mic-heard | His words stand on the screen while he speaks ("can you see me") | talk | run 8 "microphone on (pretend speech service)", step 3: a pretend speech service that hears him | yes | yes |
| mic-refused | Mic tapped and refused: the button is off again, the note "The microphone is blocked for this page" | talk | run 9 "microphone refused", step 1: a pretend speech service that says no | yes | yes |
| mic-none | No speech recognition in this browser: the button says "No mic" | talk | run 10 "browser without speech recognition", step 1: a browser that has no speech recognition | yes | yes |
| file-missing | A voice file is missing: the red banner | card | run 11 "a voice file is missing", step 1: one file of the page is answered with "not found" | yes | yes |
| calm-start | Reduced motion: the start screen | card | run 12 "reduced motion", step 1: the device asks for reduced motion | yes | yes |
| calm-hello | Reduced motion: her first words | talk | run 12 "reduced motion", step 2: the device asks for reduced motion | yes | yes |

### t-wave3 (Nova, lane free)

| id | title | lay | how reached | phone 384x693 | laptop 1536x826 |
|---|---|---|---|---|---|
| loading | Loading: Nova's first picture and the words "Loading Nova…" | talk | run 1 "camera, good player", step 1: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| start | Start screen: Play with my camera, No camera, All games (first visit: with the question about recording) | card | run 1 "camera, good player", step 2: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| log-sheet | The Log sheet (the small Log button on the start screen) | card | run 1 "camera, good player", step 3: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| start-plain | Start screen after "No" to the recording question | card | run 1 "camera, good player", step 4: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| hello | Hello: she waves, "HI NOA!", then the sign THE WAVE with her line | talk | run 1 "camera, good player", step 5: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| hello-parts | Hello: the three parts on her arm, each on its word (sign ELBOW) | copy | run 1 "camera, good player", step 6: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| wrist-show | Lesson, wrist: she shows it (sign WATCH, her line) | copy | run 1 "camera, good player", step 7: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| wrist-together | Lesson, wrist: TOGETHER, she copies his arm | copy | run 1 "camera, good player", step 8: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| elbow-show | Lesson, elbow: she shows it (sign WATCH, her line) | copy | run 1 "camera, good player", step 9: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| elbow-together | Lesson, elbow: TOGETHER, she copies his arm | copy | run 1 "camera, good player", step 10: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| shoulder-show | Lesson, shoulder: she shows it (sign WATCH, her line) | copy | run 1 "camera, good player", step 11: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| shoulder-together | Lesson, shoulder: TOGETHER, she copies his arm | copy | run 1 "camera, good player", step 12: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| all-show | Lesson, all three: she runs the wave (signs WRIST, ELBOW, SHOULDER on her) | copy | run 1 "camera, good player", step 13: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| all-together | Lesson, all three: TOGETHER | copy | run 1 "camera, good player", step 14: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| play-intro | The game begins: he stands beside her in her room (sign PLAY!, her line) | dance | run 1 "camera, good player", step 15: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| play-watch | The game: she sends the light (sign WATCH) | dance | run 1 "camera, good player", step 16: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| play-pass | The game: his turn (sign PASS IT) | dance | run 1 "camera, good player", step 17: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| play-caught | Success: his wave is counted (the light bursts, a star, her praise) | dance | run 1 "camera, good player", step 18: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| play-count | The last one together: the count 3, 2, 1 | dance | run 1 "camera, good player", step 19: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| play-wave | The last one together: WAVE! | dance | run 1 "camera, good player", step 20: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end-sign | The end: the big word "7 WAVES!" and her line "You made a wave!" | talk | run 1 "camera, good player", step 21: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end-ask | The end: "Again, or a new game?" | talk | run 1 "camera, good player", step 22: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end | End screen: Play again, Play another game, Send log | card | run 1 "camera, good player", step 23: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| nocam-hello | No camera: the card "Your camera is off" in his half, her hello | talk | run 2 "no camera (finger)", step 1: the button "No camera, use my finger" (no camera at all) | yes | yes |
| nocam-together | No camera: TOGETHER in the lesson (nothing is judged) | copy | run 2 "no camera (finger)", step 2: the button "No camera, use my finger" (no camera at all) | yes | yes |
| nocam-play | No camera: the game (PASS IT) | dance | run 2 "no camera (finger)", step 3: the button "No camera, use my finger" (no camera at all) | yes | yes |
| nocam-end | No camera: the end line | talk | run 2 "no camera (finger)", step 4: the button "No camera, use my finger" (no camera at all) | yes | yes |
| nocam-end-screen | No camera: the end screen | card | run 2 "no camera (finger)", step 5: the button "No camera, use my finger" (no camera at all) | yes | yes |
| place-far | Placing, too close: sign FARTHER AWAY, the dashed outline, her line | talk | run 3 "too close, then steps back", step 1: a pretend child who is too near to the camera | yes | yes |
| place-ok | Placing, he stepped back: the outline turns green, his arm glows, she says "There you are!" (spoken; too short for a bubble) | talk | run 3 "too close, then steps back", step 2: a pretend child who is too near to the camera | yes | yes |
| close-offer | Too close for 20 s: the white button "Play close" appears | talk | run 4 "too close, stays", step 1: a pretend child who is too near to the camera | yes | yes |
| close-play | "Play close" tapped: sign LIFT YOUR ARM | talk | run 4 "too close, stays", step 2: a pretend child who is too near to the camera | yes | yes |
| close-bye | Only a face for two minutes: she says goodbye kindly | talk | run 4 "too close, stays", step 3: a pretend child who is too near to the camera | yes | yes |
| nobody | Nobody in the picture: sign STEP IN, "I can't see you. Step into the picture!" | talk | run 5 "nobody there", step 1: the camera shows an empty room | yes | yes |
| nobody-end | Nobody came: the end screen | card | run 5 "nobody there", step 2: the camera shows an empty room | yes | yes |
| away-lesson | He walks out during TOGETHER: sign STEP IN, the part waits | copy | run 6 "walks away in the lesson and in the game", step 1: a pretend child who plays, then leaves the picture | yes | yes |
| away-back | He comes back: the lesson goes on | copy | run 6 "walks away in the lesson and in the game", step 2: a pretend child who plays, then leaves the picture | yes | yes |
| away-game | He walks out in the game: sign STEP IN beside her | dance | run 6 "walks away in the lesson and in the game", step 3: a pretend child who plays, then leaves the picture | yes | yes |
| nearly-help | No try in TOGETHER: her help line and the arrow at his joint | copy | run 7 "stands still (no try)", step 1: a pretend child who stands and does nothing | yes | yes |
| miss-game | The game, no wave from him: the light waits on his hand, she shows it once more | dance | run 7 "stands still (no try)", step 2: a pretend child who stands and does nothing | yes | yes |
| end-nothing | The end without a wave: no praise, "Again, or a new game?" | talk | run 7 "stands still (no try)", step 3: a pretend child who stands and does nothing | yes | yes |
| chat-open | Chat box open in the lesson (the Type button) | copy | run 8 "chat and the Next button in the lesson", step 1: a pretend child plays; the test opens the chat and taps buttons | yes | yes |
| chat-answer | Chat: he typed "What do I do?", her answer | copy | run 8 "chat and the Next button in the lesson", step 2: a pretend child plays; the test opens the chat and taps buttons | yes | yes |
| next-tap | Next tapped: the lesson jumps on at once | copy | run 8 "chat and the Next button in the lesson", step 3: a pretend child plays; the test opens the chat and taps buttons | yes | yes |
| cam-refused | Camera refused at the start button: the card "Your camera is off" in his half | talk | run 9 "camera refused", step 1: the camera button with a camera that says no | yes | yes |
| cam-blocked | "Turn my camera on" tapped, refused again: "The camera is blocked. Tap the lock..." | talk | run 9 "camera refused", step 2: the camera button with a camera that says no | yes | yes |
| mic-on | Mic tapped: the button says On, the badge says Listening | talk | run 10 "microphone on (pretend speech service)", step 1: a pretend speech service that hears him | yes | yes |
| mic-heard | His words stand on the screen while he speaks ("can you see me") | talk | run 10 "microphone on (pretend speech service)", step 2: a pretend speech service that hears him | yes | yes |
| mic-refused | Mic tapped and refused: the button is off again, the note "The microphone is blocked for this page" | talk | run 11 "microphone refused", step 1: a pretend speech service that says no | yes | yes |
| mic-none | No speech recognition in this browser: the button says "No mic" | talk | run 12 "browser without speech recognition", step 1: a browser that has no speech recognition | yes | yes |
| file-missing | A code file is missing: the red banner instead of "Loading Nova…" | card | run 13 "a code file is missing", step 1: one file of the page is answered with "not found" | yes | yes |
| calm-start | Reduced motion: the start screen | card | run 14 "reduced motion", step 1: the device asks for reduced motion | yes | yes |
| calm-hello | Reduced motion: her first words | talk | run 14 "reduced motion", step 2: the device asks for reduced motion | yes | yes |

### t-up (Nova, lane free)

| id | title | lay | how reached | phone 384x693 | laptop 1536x826 |
|---|---|---|---|---|---|
| loading | Loading: Nova's first picture and the words "Loading Nova…" | talk | run 1 "camera, good player", step 1: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| start | Start screen: Play with my camera, No camera, All games (first visit: with the question about recording) | card | run 1 "camera, good player", step 2: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| log-sheet | The Log sheet (the small Log button on the start screen) | card | run 1 "camera, good player", step 3: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| start-plain | Start screen after "No" to the recording question | card | run 1 "camera, good player", step 4: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name | The name question: "Hi, I'm Nova! What's your name?", the box, Say it, No name | talk | run 1 "camera, good player", step 5: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name-typing | A name is typed: OK lights up | talk | run 1 "camera, good player", step 6: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name-said | She says the name back (big word "Noa!") | talk | run 1 "camera, good player", step 7: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| today | Her line about today: "Today, the up groove. Watch!" | talk | run 1 "camera, good player", step 8: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| knees-show | Lesson, knees: she shows it (sign KNEES) | copy | run 1 "camera, good player", step 9: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| knees-you | Lesson, knees: his turn (sign YOU!) | copy | run 1 "camera, good player", step 10: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| hips-show | Lesson, hips: she shows it (sign HIPS) | copy | run 1 "camera, good player", step 11: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| hips-you | Lesson, hips: his turn (sign YOU!) | copy | run 1 "camera, good player", step 12: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| chest-show | Lesson, chest: she shows it (sign CHEST) | copy | run 1 "camera, good player", step 13: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| chest-you | Lesson, chest: his turn (sign YOU!) | copy | run 1 "camera, good player", step 14: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| shoulders-show | Lesson, shoulders: she shows it (sign SHOULDERS) | copy | run 1 "camera, good player", step 15: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| shoulders-you | Lesson, shoulders: his turn (sign YOU!) | copy | run 1 "camera, good player", step 16: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| head-show | Lesson, head: she shows it (sign HEAD) | copy | run 1 "camera, good player", step 17: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| head-you | Lesson, head: his turn (sign YOU!) | copy | run 1 "camera, good player", step 18: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| all-show | Lesson, all of it: she shows the whole groove (sign ALL OF IT) | copy | run 1 "camera, good player", step 19: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| all-you | Lesson, all of it: his turn | copy | run 1 "camera, good player", step 20: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| dance | The dance with the full song (sign DANCE!) | dance | run 1 "camera, good player", step 21: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| win-card | The end: the win card (a medal, "31 BEATS IN A ROW") | card | run 1 "camera, good player", step 22: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end-ask | The end: "Again, or a new game?" | talk | run 1 "camera, good player", step 23: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end | End screen: Play again, Play another game, Send log | card | run 1 "camera, good player", step 24: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| nocam-hello | No camera: the card "Your camera is off" in his half, her hello | talk | run 2 "no camera (finger)", step 1: the button "No camera, use my finger" (no camera at all) | yes | yes |
| nocam-together | No camera: the lesson, sign TOGETHER! (dance along, nothing judged) | copy | run 2 "no camera (finger)", step 2: the button "No camera, use my finger" (no camera at all) | yes | yes |
| nocam-dance | No camera: the dance, "No camera, so I can't see you. Dance along with me!" | dance | run 2 "no camera (finger)", step 3: the button "No camera, use my finger" (no camera at all) | yes | yes |
| name-wait | The name question after her line: the box waits (it nudges once) | talk | run 3 "no answer to the name question", step 1: nobody answers her question | yes | yes |
| no-name | "No name" tapped: "That's okay. Let's dance!" | talk | run 3 "no answer to the name question", step 2: nobody answers her question | yes | yes |
| hello-known | Name known: "Hi Noa!" as a big word, no question | talk | run 4 "name known from the door", step 1: the tab remembers the name "Noa" from the door | yes | yes |
| nobody-card | Nobody in the picture: the card "Put the phone down. Step back until I see your knees." | talk | run 5 "nobody there", step 1: the camera shows an empty room | yes | yes |
| place-offer | Placing, 15 s later: the button "Stay here" on the card | talk | run 5 "nobody there", step 2: the camera shows an empty room | yes | yes |
| nobody-along | Nobody for a minute: "I can't see you, so just dance along with me!" | copy | run 5 "nobody there", step 3: the camera shows an empty room | yes | yes |
| desk-lesson | Sitting close: the lesson with the top half (chest, his turn) | copy | run 6 "laptop seat (top half only)", step 1: a pretend child who is too near to the camera | yes | yes |
| desk-dance | Sitting close: the dance | dance | run 6 "laptop seat (top half only)", step 2: a pretend child who is too near to the camera | yes | yes |
| nearly | No try in his turn: once more together (sign TOGETHER!) | copy | run 7 "stands still (no try)", step 1: a pretend child who stands and does nothing | yes | yes |
| end-nothing | The end without a counted move: no praise, no card | talk | run 7 "stands still (no try)", step 2: a pretend child who stands and does nothing | yes | yes |
| chat-open | Chat box open in the lesson (the Type button) | copy | run 8 "walks away, chat, buttons", step 1: a pretend child who plays, then leaves the picture | yes | yes |
| chat-answer | Chat: he typed "What do I do?", her answer | copy | run 8 "walks away, chat, buttons", step 2: a pretend child who plays, then leaves the picture | yes | yes |
| again-tap | AGAIN tapped: she shows the part once more | copy | run 8 "walks away, chat, buttons", step 3: a pretend child who plays, then leaves the picture | yes | yes |
| away | He walks out of the picture in the lesson | copy | run 8 "walks away, chat, buttons", step 4: a pretend child who plays, then leaves the picture | yes | yes |
| cam-refused | Camera refused at the start button: the card "Your camera is off" in his half | talk | run 9 "camera refused", step 1: the camera button with a camera that says no | yes | yes |
| cam-blocked | "Turn my camera on" tapped, refused again: "The camera is blocked. Tap the lock..." | talk | run 9 "camera refused", step 2: the camera button with a camera that says no | yes | yes |
| mic-on | Mic tapped: the button says On, the badge says Listening | talk | run 10 "microphone on (pretend speech service)", step 1: a pretend speech service that hears him | yes | yes |
| mic-heard | His words stand on the screen while he speaks ("can you see me") | talk | run 10 "microphone on (pretend speech service)", step 2: a pretend speech service that hears him | yes | yes |
| mic-refused | Mic tapped and refused: the button is off again, the note "The microphone is blocked for this page" | talk | run 11 "microphone refused", step 1: a pretend speech service that says no | yes | yes |
| mic-none | No speech recognition in this browser: the button says "No mic" | talk | run 12 "browser without speech recognition", step 1: a browser that has no speech recognition | yes | yes |
| file-missing | A code file is missing: the red banner instead of "Loading Nova…" | card | run 13 "a code file is missing", step 1: one file of the page is answered with "not found" | yes | yes |

### t-energy (Nova, lane free)

| id | title | lay | how reached | phone 384x693 | laptop 1536x826 |
|---|---|---|---|---|---|
| loading | Loading: Nova's first picture and the words "Loading Nova…" | talk | run 1 "camera, good player", step 1: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| start | Start screen: Play with my camera, No camera, All games (first visit: with the question about recording) | card | run 1 "camera, good player", step 2: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| log-sheet | The Log sheet (the small Log button on the start screen) | card | run 1 "camera, good player", step 3: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| start-plain | Start screen after "No" to the recording question | card | run 1 "camera, good player", step 4: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name | The name question: "Hi, I'm Nova! What's your name?", the box, Say it, No name | talk | run 1 "camera, good player", step 5: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name-typing | A name is typed: OK lights up | talk | run 1 "camera, good player", step 6: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name-said | She says the name back (big word "Noa!") | talk | run 1 "camera, good player", step 7: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| today | Her line about today: "Today, energy. Watch my light!" | talk | run 1 "camera, good player", step 8: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| show-light | She shows her light: small move, small light (sign WATCH NOVA, the meter) | copy | run 1 "camera, good player", step 9: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| try | First try: sign ARMS UP... AND DOWN, his light | copy | run 1 "camera, good player", step 10: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| try-got | Success: "There's your light!" | talk | run 1 "camera, good player", step 11: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| arms-show | Round 1, arms: she shows it | copy | run 1 "camera, good player", step 12: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| arms-turn | Round 1, arms: his turn (sign YOUR TURN: ARMS) | dance | run 1 "camera, good player", step 13: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| star | Success: the big word YOUR STAR! | dance | run 1 "camera, good player", step 14: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| bounce-turn | Round 2, bounce: his turn (sign YOUR TURN: BOUNCE) | dance | run 1 "camera, good player", step 15: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| all-turn | Round 3, everything: his turn (sign YOUR TURN: EVERYTHING) | dance | run 1 "camera, good player", step 16: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| full-power | Success: the big word FULL POWER! | dance | run 1 "camera, good player", step 17: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| dance | The free dance (sign DANCE!) | dance | run 1 "camera, good player", step 18: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| win-card | The end: the win card (three stars, FULL POWER!) | card | run 1 "camera, good player", step 19: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end-ask | The end: "Again, or a new game?" | talk | run 1 "camera, good player", step 20: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end | End screen: Play again, Play another game, Send log | card | run 1 "camera, good player", step 21: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| nocam-hello | No camera: the card "Your camera is off" in his half, her hello | talk | run 2 "no camera (finger)", step 1: the button "No camera, use my finger" (no camera at all) | yes | yes |
| nocam-turn | No camera: his turn (finger play) | dance | run 2 "no camera (finger)", step 2: the button "No camera, use my finger" (no camera at all) | yes | yes |
| name-wait | The name question after her line: the box waits (it nudges once) | talk | run 3 "no answer to the name question", step 1: nobody answers her question | yes | yes |
| no-name | "No name" tapped: "That's okay. Let's dance!" | talk | run 3 "no answer to the name question", step 2: nobody answers her question | yes | yes |
| hello-known | Name known: "Hi Noa!" as a big word, no question | talk | run 4 "name known from the door", step 1: the tab remembers the name "Noa" from the door | yes | yes |
| place-card | Placing, too close: the card "Put the phone down. Step back until I see your knees." | talk | run 5 "too close (phone in the hand)", step 1: a pretend child who is too near to the camera | yes | yes |
| place-offer | Placing, 15 s later: the button "Stay here" on the card | talk | run 5 "too close (phone in the hand)", step 2: a pretend child who is too near to the camera | yes | no: the button "Stay here" (waited 40 s of game time; the page stands at show / sign "" / bubble "Now everything. Arms and bounce!", second 57.3) |
| place-stay | "Stay here" tapped: the game goes on with the top half of his body | talk | run 5 "too close (phone in the hand)", step 3: a pretend child who is too near to the camera | yes | no: the button "Stay here" is not on the screen |
| nobody-card | Nobody in the picture: the card "Put the phone down" | talk | run 6 "nobody there", step 1: the camera shows an empty room | yes | yes |
| nobody-end | Nobody came: "Next time, we fill it together!" | talk | run 6 "nobody there", step 2: the camera shows an empty room | yes | yes |
| nearly | No move in his turn: she invites (a big word, a hint) | dance | run 7 "stands still (no try)", step 1: a pretend child who stands and does nothing | yes | yes |
| end-nothing | The end without a star: no praise | talk | run 7 "stands still (no try)", step 2: a pretend child who stands and does nothing | yes | yes |
| chat-open | Chat box open in a round (the Type button) | dance | run 8 "walks away, chat, buttons", step 1: a pretend child who plays, then leaves the picture | yes | yes |
| chat-answer | Chat: he typed "What do I do?", her answer | dance | run 8 "walks away, chat, buttons", step 2: a pretend child who plays, then leaves the picture | yes | yes |
| away | He walks out in a round: the note "I can't see you. Step into the picture!" | dance | run 8 "walks away, chat, buttons", step 3: a pretend child who plays, then leaves the picture | yes | yes |
| away-card | He stays away: the card "Put the phone down" comes back in the middle of the game | talk | run 8 "walks away, chat, buttons", step 4: a pretend child who plays, then leaves the picture | yes | yes |
| cam-refused | Camera refused at the start button: the card "Your camera is off" in his half | talk | run 9 "camera refused", step 1: the camera button with a camera that says no | yes | yes |
| cam-blocked | "Turn my camera on" tapped, refused again: "The camera is blocked. Tap the lock..." | talk | run 9 "camera refused", step 2: the camera button with a camera that says no | yes | yes |
| mic-on | Mic tapped: the button says On, the badge says Listening | talk | run 10 "microphone on (pretend speech service)", step 1: a pretend speech service that hears him | yes | yes |
| mic-heard | His words stand on the screen while he speaks ("can you see me") | talk | run 10 "microphone on (pretend speech service)", step 2: a pretend speech service that hears him | yes | yes |
| mic-refused | Mic tapped and refused: the button is off again, the note "The microphone is blocked for this page" | talk | run 11 "microphone refused", step 1: a pretend speech service that says no | yes | yes |
| mic-none | No speech recognition in this browser: the button says "No mic" | talk | run 12 "browser without speech recognition", step 1: a browser that has no speech recognition | yes | yes |
| file-missing | A code file is missing: the red banner instead of "Loading Nova…" | card | run 13 "a code file is missing", step 1: one file of the page is answered with "not found" | yes | yes |

### t-magic (Nova, lane free)

| id | title | lay | how reached | phone 384x693 | laptop 1536x826 |
|---|---|---|---|---|---|
| loading | Loading: Nova's first picture and the words "Loading Nova…" | talk | run 1 "camera, good player", step 1: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| start | Start screen: Play with my camera, No camera | card | run 1 "camera, good player", step 2: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| hello | Hello: "Hi! I'm Nova. Come and dance with me!" | talk | run 1 "camera, good player", step 3: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| pick | The choice: "Who do you want to be?", the animal buttons round him | talk | run 1 "camera, good player", step 4: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| arms-up | An animal is tapped: "Now, arms up BIG!" | copy | run 1 "camera, good player", step 5: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| become | The magic moment: he is the animal (the big word TIGER!) | dance | run 1 "camera, good player", step 6: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| mirror | He is the animal in his half: Another animal, Dance with Nova, Back to me | dance | run 1 "camera, good player", step 7: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| room | He dances beside her in her room as the animal (his own picture small in a circle) | dance | run 1 "camera, good player", step 8: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| last | The warning before the end: the big word LAST ROAR! | dance | run 1 "camera, good player", step 9: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| back | He is himself again: "And it's you again! I loved that!" | talk | run 1 "camera, good player", step 10: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| card | The picture card: "You were a tiger!", Another animal, All games, Save picture | card | run 1 "camera, good player", step 11: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| again-pick | "Another animal" tapped: "Who do you want to be?" once more | talk | run 1 "camera, good player", step 12: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| back-to-me | The animal again, then "Back to me" tapped: he is himself within seconds | talk | run 1 "camera, good player", step 13: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| nocam-pick | No camera: the card "Your camera is off" with the animal buttons over it | talk | run 2 "no camera (finger)", step 1: the button "No camera, use my finger" (no camera at all) | yes | yes |
| nocam-room | No camera: the animal dances beside her all the same | dance | run 2 "no camera (finger)", step 2: the button "No camera, use my finger" (no camera at all) | yes | yes |
| nobody-pick | Nobody in the picture: the animal buttons over an empty room | talk | run 3 "nobody chooses, nobody there", step 1: the camera shows an empty room | yes | yes |
| nobody-room | Nobody chose: an animal is chosen for him and comes all the same | dance | run 3 "nobody chooses, nobody there", step 2: the camera shows an empty room | yes | yes |
| away | He walks out while he is the animal: it stays and dances by itself | dance | run 4 "walks away", step 1: a pretend child who plays, then leaves the picture | yes | yes |
| cam-refused | Camera refused at the start button: the card "Your camera is off" in his half | talk | run 5 "camera refused", step 1: the camera button with a camera that says no | yes | yes |
| cam-blocked | "Turn my camera on" tapped, refused again: "The camera is blocked. Tap the lock..." | talk | run 5 "camera refused", step 2: the camera button with a camera that says no | yes | yes |
| file-missing | The file of the animal is missing: the red banner, the page goes on | card | run 6 "an animal file is missing", step 1: one file of the page is answered with "not found" | yes | yes |

### t-wave (Nova, lane free (the page the door opens for "Wave"; the new Wave is t-wave3))

| id | title | lay | how reached | phone 384x693 | laptop 1536x826 |
|---|---|---|---|---|---|
| loading | Loading: Nova's first picture and the words "Loading Nova…" | talk | run 1 "camera, good player", step 1: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| start | Start screen: Play with my camera, No camera, All games (first visit: with the question about recording) | card | run 1 "camera, good player", step 2: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| start-plain | Start screen after "No" to the recording question | card | run 1 "camera, good player", step 3: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name | The name question: "Hi, I'm Nova! What's your name?", the box, Say it, No name | talk | run 1 "camera, good player", step 4: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name-typing | A name is typed: OK lights up | talk | run 1 "camera, good player", step 5: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name-said | She says the name back (big word "Noa!") | talk | run 1 "camera, good player", step 6: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| wrist-show | Lesson, wrist: she shows it (sign WRIST) | copy | run 1 "camera, good player", step 7: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| wrist-you | Lesson, wrist: his turn (sign YOU!) | copy | run 1 "camera, good player", step 8: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| elbow-show | Lesson, elbow: she shows it (sign ELBOW) | copy | run 1 "camera, good player", step 9: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| elbow-you | Lesson, elbow: his turn (sign YOU!) | copy | run 1 "camera, good player", step 10: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| shoulder-show | Lesson, shoulder: she shows it (sign SHOULDER) | copy | run 1 "camera, good player", step 11: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| shoulder-you | Lesson, shoulder: his turn (sign YOU!) | copy | run 1 "camera, good player", step 12: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| all-show | Lesson, all of it: she shows the whole groove (sign ALL OF IT) | copy | run 1 "camera, good player", step 13: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| all-you | Lesson, all of it: his turn | copy | run 1 "camera, good player", step 14: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| game | The catch game with music: he sends the wave to her | dance | run 1 "camera, good player", step 15: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| game-praise | Success in the game: her praise | dance | run 1 "camera, good player", step 16: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end-line | The end: the win card or her line, then "Again, or a new game?" | talk | run 1 "camera, good player", step 17: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end | End screen: Play again, Play another game | card | run 1 "camera, good player", step 18: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| nocam-hello | No camera: the card "Your camera is off" in his half, her hello | talk | run 2 "no camera (finger)", step 1: the button "No camera, use my finger" (no camera at all) | yes | yes |

### t-freeze (Nova, lane n38)

| id | title | lay | how reached | phone 384x693 | laptop 1536x826 |
|---|---|---|---|---|---|
| loading | Loading: Nova's first picture and the words "Loading Nova…" | talk | run 1 "camera, good player", step 1: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| start | Start screen: Play with my camera, No camera, All games (first visit: with the question about recording) | card | run 1 "camera, good player", step 2: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| start-plain | Start screen after "No" to the recording question | card | run 1 "camera, good player", step 3: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name | The name question: "Hi, I'm Nova! What's your name?", the box, Say it, No name | talk | run 1 "camera, good player", step 4: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name-typing | A name is typed: OK lights up | talk | run 1 "camera, good player", step 5: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name-said | She says the name back (big word "Noa!") | talk | run 1 "camera, good player", step 6: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| rules-dance | The rules: "When the music plays, we dance." (sign WATCH NOVA) | copy | run 1 "camera, good player", step 7: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| rules-freeze | The rules: "When it stops, we freeze!" (the figure card STAR) | copy | run 1 "camera, good player", step 8: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| try-dance | The try: music on, sign DANCE! | dance | run 1 "camera, good player", step 9: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| get-ready | Just before the stop: sign GET READY… | dance | run 1 "camera, good player", step 10: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| freeze | The stop: the big word FREEZE!, the room turns to ice | dance | run 1 "camera, good player", step 11: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| hold | The hold: sign LIKE ME! / HOLD IT, his outline | dance | run 1 "camera, good player", step 12: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| held | Success: the big word JUST LIKE ME! | dance | run 1 "camera, good player", step 13: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| real-game | Her line "You got it! Now the real game." | talk | run 1 "camera, good player", step 14: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| round-dance | Round 1: the dance, the row of stars on top | dance | run 1 "camera, good player", step 15: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| round-freeze | Round 1: FREEZE! | dance | run 1 "camera, good player", step 16: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| round-hold | Round 1: HOLD IT | dance | run 1 "camera, good player", step 17: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| trick | The trick round: the big word TRICK HELD! | dance | run 1 "camera, good player", step 18: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| win-card | The end: the win card (GOLD!) | card | run 1 "camera, good player", step 19: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end-ask | The end: "Again, or a new game?" with Play again and Play another game | talk | run 1 "camera, good player", step 20: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end | End screen: Play again, Play another game, Send log | card | run 1 "camera, good player", step 21: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| nocam-hello | No camera: the card "Your camera is off" in his half, her hello | talk | run 2 "no camera (finger)", step 1: the button "No camera, use my finger" (no camera at all) | yes | yes |
| nocam-freeze | No camera: FREEZE! (finger play) | dance | run 2 "no camera (finger)", step 2: the button "No camera, use my finger" (no camera at all) | yes | yes |
| try-moved | The try was not held: "That's how it goes. Now the real game!" | talk | run 3 "never stops dancing", step 1: a pretend child who dances through every freeze | yes | yes |
| moved | A miss in a round: he moved in the freeze (the big word LOCK YOUR ARMS!, no star) | dance | run 3 "never stops dancing", step 2: a pretend child who dances through every freeze | yes | yes |
| nearly | Nearly: the big word SO CLOSE! | dance | run 3 "never stops dancing", step 3: a pretend child who dances through every freeze | yes | yes |
| end-nothing | The end without a star: "You danced with me all the way!" | talk | run 3 "never stops dancing", step 4: a pretend child who dances through every freeze | yes | yes |
| place-card | Placing, too close: the card "Stand up and step back until I see your knees." | talk | run 4 "sitting close", step 1: a pretend child who is too near to the camera | yes | yes |
| place-offer | Placing, 15 s later: the button "Stay here" on the card | talk | run 4 "sitting close", step 2: a pretend child who is too near to the camera | yes | yes |
| place-stay | "Stay here" tapped: head, shoulders and arms only | talk | run 4 "sitting close", step 3: a pretend child who is too near to the camera | yes | yes |
| nobody-card | Nobody in the picture: the placing card | talk | run 5 "nobody there", step 1: the camera shows an empty room | yes | yes |

### rio-up (Rio, lane n39)

| id | title | lay | how reached | phone 384x693 | laptop 1536x826 |
|---|---|---|---|---|---|
| loading | Loading: Rio's first picture and the words "Loading Nova…" | talk | run 1 "camera, good player", step 1: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| start | Start screen: Play with my camera, No camera | card | run 1 "camera, good player", step 2: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| hello | Hello: Rio waves, sign THE UP GROOVE | talk | run 1 "camera, good player", step 3: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| knees-watch | Lesson, knees: he shows it (sign WATCH KNEES) | copy | run 1 "camera, good player", step 4: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| knees-together | Lesson, knees: TOGETHER! | copy | run 1 "camera, good player", step 5: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| hips-watch | Lesson, hips: he shows it (sign WATCH HIPS) | copy | run 1 "camera, good player", step 6: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| hips-together | Lesson, hips: TOGETHER! | copy | run 1 "camera, good player", step 7: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| chest-watch | Lesson, chest: he shows it (sign WATCH CHEST) | copy | run 1 "camera, good player", step 8: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| chest-together | Lesson, chest: TOGETHER! | copy | run 1 "camera, good player", step 9: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| shoulders-watch | Lesson, shoulders: he shows it (sign WATCH SHOULDERS) | copy | run 1 "camera, good player", step 10: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| shoulders-together | Lesson, shoulders: TOGETHER! | copy | run 1 "camera, good player", step 11: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| head-watch | Lesson, head: he shows it (sign WATCH HEAD) | copy | run 1 "camera, good player", step 12: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| head-together | Lesson, head: TOGETHER! | copy | run 1 "camera, good player", step 13: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| all-show | Lesson: ALL OF IT | copy | run 1 "camera, good player", step 14: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| dance | The dance with the song (sign DANCE!) | dance | run 1 "camera, good player", step 15: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| layer | Success in the dance: a new layer of the song (sign + DRUMS) | dance | run 1 "camera, good player", step 16: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end-sign | The end: YOU MADE THE SONG! | talk | run 1 "camera, good player", step 17: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end | End screen: Play again | card | run 1 "camera, good player", step 18: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| place-back | Placing, too close: sign STEP BACK | talk | run 2 "too close", step 1: a pretend child who is too near to the camera | yes | yes |
| nobody | Nobody in the picture: sign STEP IN | talk | run 3 "nobody there", step 1: the camera shows an empty room | yes | yes |
| nocam-hello | No camera: the card "Your camera is off" in his half, Rio's hello | talk | run 4 "no camera (finger)", step 1: the button "No camera, use my finger" (no camera at all) | yes | yes |
| nocam-together | No camera: the lesson (dance along) | copy | run 4 "no camera (finger)", step 2: the button "No camera, use my finger" (no camera at all) | yes | yes |

### rio-star (Rio, lane n35)

| id | title | lay | how reached | phone 384x693 | laptop 1536x826 |
|---|---|---|---|---|---|
| loading | Loading: Rio's first picture and the words "Loading Nova…" | talk | run 1 "the buttons of the show page", step 1: the page starts by itself; the test taps its buttons | yes | yes |
| face | Rio's face (the page starts by itself, button Face lit) | talk | run 1 "the buttons of the show page", step 2: the page starts by itself; the test taps its buttons | yes | yes |
| talk | Button Talk: he speaks | talk | run 1 "the buttons of the show page", step 3: the page starts by itself; the test taps its buttons | yes | yes |
| smile | Button Smile | talk | run 1 "the buttons of the show page", step 4: the page starts by itself; the test taps its buttons | yes | yes |
| wow | Button Wow | talk | run 1 "the buttons of the show page", step 5: the page starts by itself; the test taps its buttons | yes | yes |
| body | Button Whole body | dance | run 1 "the buttons of the show page", step 6: the page starts by itself; the test taps its buttons | yes | yes |
| dance | Button Dance: he dances, whole body | dance | run 1 "the buttons of the show page", step 7: the page starts by itself; the test taps its buttons | yes | yes |

### nn-wave (New Nova, lane n34)

| id | title | lay | how reached | phone 384x693 | laptop 1536x826 |
|---|---|---|---|---|---|
| loading | Loading: New Nova's first picture and the words "Loading Nova…" | talk | run 1 "camera, good player", step 1: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| start | Start screen: Play with my camera, No camera, All games | card | run 1 "camera, good player", step 2: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| hello | Hello: she waves, "HI NOA!", then the sign THE WAVE with her line | talk | run 1 "camera, good player", step 3: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| hello-parts | Hello: the three parts on her arm, each on its word (sign ELBOW) | copy | run 1 "camera, good player", step 4: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| wrist-show | Lesson, wrist: she shows it (sign WATCH, her line) | copy | run 1 "camera, good player", step 5: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| wrist-together | Lesson, wrist: TOGETHER, she copies his arm | copy | run 1 "camera, good player", step 6: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| elbow-show | Lesson, elbow: she shows it (sign WATCH, her line) | copy | run 1 "camera, good player", step 7: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| elbow-together | Lesson, elbow: TOGETHER, she copies his arm | copy | run 1 "camera, good player", step 8: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| shoulder-show | Lesson, shoulder: she shows it (sign WATCH, her line) | copy | run 1 "camera, good player", step 9: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| shoulder-together | Lesson, shoulder: TOGETHER, she copies his arm | copy | run 1 "camera, good player", step 10: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| all-show | Lesson, all three: she runs the wave (signs WRIST, ELBOW, SHOULDER on her) | copy | run 1 "camera, good player", step 11: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| all-together | Lesson, all three: TOGETHER | copy | run 1 "camera, good player", step 12: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| play-intro | The game begins: he stands beside her in her room (sign PLAY!, her line) | dance | run 1 "camera, good player", step 13: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| play-watch | The game: she sends the light (sign WATCH) | dance | run 1 "camera, good player", step 14: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| play-pass | The game: his turn (sign PASS IT) | dance | run 1 "camera, good player", step 15: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| play-caught | Success: his wave is counted (the light bursts, a star, her praise) | dance | run 1 "camera, good player", step 16: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| play-count | The last one together: the count 3, 2, 1 | dance | run 1 "camera, good player", step 17: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| play-wave | The last one together: WAVE! | dance | run 1 "camera, good player", step 18: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end-sign | The end: the big word "7 WAVES!" and her line "You made a wave!" | talk | run 1 "camera, good player", step 19: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end-ask | The end: "Again, or a new game?" | talk | run 1 "camera, good player", step 20: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end | End screen: Play again, Play another game, Send log | card | run 1 "camera, good player", step 21: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| nocam-hello | No camera: the card "Your camera is off" in his half, her hello | talk | run 2 "no camera (finger)", step 1: the button "No camera, use my finger" (no camera at all) | yes | yes |
| nocam-together | No camera: TOGETHER in the lesson (nothing is judged) | copy | run 2 "no camera (finger)", step 2: the button "No camera, use my finger" (no camera at all) | yes | yes |
| nocam-play | No camera: the game (PASS IT) | dance | run 2 "no camera (finger)", step 3: the button "No camera, use my finger" (no camera at all) | yes | yes |

### nn-up (New Nova, lane n34)

| id | title | lay | how reached | phone 384x693 | laptop 1536x826 |
|---|---|---|---|---|---|
| loading | Loading: New Nova's first picture and the words "Loading Nova…" | talk | run 1 "camera, good player", step 1: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| start | Start screen: Play with my camera, No camera, All games | card | run 1 "camera, good player", step 2: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name | The name question: "Hi, I'm Nova! What's your name?", the box, Say it, No name | talk | run 1 "camera, good player", step 3: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name-typing | A name is typed: OK lights up | talk | run 1 "camera, good player", step 4: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name-said | She says the name back (big word "Noa!") | talk | run 1 "camera, good player", step 5: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| today | Her line about today: "Today, the up groove. Watch!" | talk | run 1 "camera, good player", step 6: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| knees-show | Lesson, knees: she shows it (sign KNEES) | copy | run 1 "camera, good player", step 7: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| knees-you | Lesson, knees: his turn (sign YOU!) | copy | run 1 "camera, good player", step 8: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| hips-show | Lesson, hips: she shows it (sign HIPS) | copy | run 1 "camera, good player", step 9: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| hips-you | Lesson, hips: his turn (sign YOU!) | copy | run 1 "camera, good player", step 10: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| chest-show | Lesson, chest: she shows it (sign CHEST) | copy | run 1 "camera, good player", step 11: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| chest-you | Lesson, chest: his turn (sign YOU!) | copy | run 1 "camera, good player", step 12: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| shoulders-show | Lesson, shoulders: she shows it (sign SHOULDERS) | copy | run 1 "camera, good player", step 13: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| shoulders-you | Lesson, shoulders: his turn (sign YOU!) | copy | run 1 "camera, good player", step 14: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| head-show | Lesson, head: she shows it (sign HEAD) | copy | run 1 "camera, good player", step 15: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| head-you | Lesson, head: his turn (sign YOU!) | copy | run 1 "camera, good player", step 16: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| all-show | Lesson, all of it: she shows the whole groove (sign ALL OF IT) | copy | run 1 "camera, good player", step 17: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| all-you | Lesson, all of it: his turn | copy | run 1 "camera, good player", step 18: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| dance | The dance with the full song (sign DANCE!) | dance | run 1 "camera, good player", step 19: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| win-card | The end: the win card (a medal, "31 BEATS IN A ROW") | card | run 1 "camera, good player", step 20: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end-ask | The end: "Again, or a new game?" | talk | run 1 "camera, good player", step 21: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end | End screen: Play again, Play another game, Send log | card | run 1 "camera, good player", step 22: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| nocam-hello | No camera: the card "Your camera is off" in his half, her hello | talk | run 2 "no camera (finger)", step 1: the button "No camera, use my finger" (no camera at all) | yes | yes |
| nocam-together | No camera: the lesson, sign TOGETHER! (dance along, nothing judged) | copy | run 2 "no camera (finger)", step 2: the button "No camera, use my finger" (no camera at all) | yes | yes |

### nn-energy (New Nova, lane n34)

| id | title | lay | how reached | phone 384x693 | laptop 1536x826 |
|---|---|---|---|---|---|
| loading | Loading: New Nova's first picture and the words "Loading Nova…" | talk | run 1 "camera, good player", step 1: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| start | Start screen: Play with my camera, No camera, All games | card | run 1 "camera, good player", step 2: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name | The name question: "Hi, I'm Nova! What's your name?", the box, Say it, No name | talk | run 1 "camera, good player", step 3: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name-typing | A name is typed: OK lights up | talk | run 1 "camera, good player", step 4: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name-said | She says the name back (big word "Noa!") | talk | run 1 "camera, good player", step 5: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| today | Her line about today: "Today, energy. Watch my light!" | talk | run 1 "camera, good player", step 6: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| show-light | She shows her light: small move, small light (sign WATCH NOVA, the meter) | copy | run 1 "camera, good player", step 7: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| try | First try: sign ARMS UP... AND DOWN, his light | copy | run 1 "camera, good player", step 8: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| try-got | Success: "There's your light!" | talk | run 1 "camera, good player", step 9: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| arms-show | Round 1, arms: she shows it | copy | run 1 "camera, good player", step 10: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| arms-turn | Round 1, arms: his turn (sign YOUR TURN: ARMS) | dance | run 1 "camera, good player", step 11: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| star | Success: the big word YOUR STAR! | dance | run 1 "camera, good player", step 12: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| bounce-turn | Round 2, bounce: his turn (sign YOUR TURN: BOUNCE) | dance | run 1 "camera, good player", step 13: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| all-turn | Round 3, everything: his turn (sign YOUR TURN: EVERYTHING) | dance | run 1 "camera, good player", step 14: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| full-power | Success: the big word FULL POWER! | dance | run 1 "camera, good player", step 15: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| dance | The free dance (sign DANCE!) | dance | run 1 "camera, good player", step 16: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| win-card | The end: the win card (three stars, FULL POWER!) | card | run 1 "camera, good player", step 17: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end-ask | The end: "Again, or a new game?" | talk | run 1 "camera, good player", step 18: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end | End screen: Play again, Play another game, Send log | card | run 1 "camera, good player", step 19: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| nocam-hello | No camera: the card "Your camera is off" in his half, her hello | talk | run 2 "no camera (finger)", step 1: the button "No camera, use my finger" (no camera at all) | yes | yes |
| nocam-turn | No camera: his turn (finger play) | dance | run 2 "no camera (finger)", step 2: the button "No camera, use my finger" (no camera at all) | yes | yes |

### nn-freeze (New Nova, lane n34)

| id | title | lay | how reached | phone 384x693 | laptop 1536x826 |
|---|---|---|---|---|---|
| loading | Loading: New Nova's first picture and the words "Loading Nova…" | talk | run 1 "camera, good player", step 1: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| start | Start screen: Play with my camera, No camera, All games | card | run 1 "camera, good player", step 2: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name | The name question: "Hi, I'm Nova! What's your name?", the box, Say it, No name | talk | run 1 "camera, good player", step 3: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name-typing | A name is typed: OK lights up | talk | run 1 "camera, good player", step 4: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| name-said | She says the name back (big word "Noa!") | talk | run 1 "camera, good player", step 5: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| rules-dance | The rules: "When the music plays, we dance." (sign WATCH NOVA) | copy | run 1 "camera, good player", step 6: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| rules-freeze | The rules: "When it stops, we freeze!" (the figure card STAR) | copy | run 1 "camera, good player", step 7: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| try-dance | The try: music on, sign DANCE! | dance | run 1 "camera, good player", step 8: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| get-ready | Just before the stop: sign GET READY… | dance | run 1 "camera, good player", step 9: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| freeze | The stop: the big word FREEZE!, the room turns to ice | dance | run 1 "camera, good player", step 10: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| hold | The hold: sign LIKE ME! / HOLD IT, his outline | dance | run 1 "camera, good player", step 11: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| held | Success: the big word JUST LIKE ME! | dance | run 1 "camera, good player", step 12: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| real-game | Her line "You got it! Now the real game." | talk | run 1 "camera, good player", step 13: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| round-dance | Round 1: the dance, the row of stars on top | dance | run 1 "camera, good player", step 14: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| round-freeze | Round 1: FREEZE! | dance | run 1 "camera, good player", step 15: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| round-hold | Round 1: HOLD IT | dance | run 1 "camera, good player", step 16: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| trick | The trick round: the big word TRICK HELD! | dance | run 1 "camera, good player", step 17: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| win-card | The end: the win card (GOLD!) | card | run 1 "camera, good player", step 18: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end-ask | The end: "Again, or a new game?" with Play again and Play another game | talk | run 1 "camera, good player", step 19: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| end | End screen: Play again, Play another game, Send log | card | run 1 "camera, good player", step 20: a pretend child who plays well, put in front of the camera before the start button | yes | yes |
| nocam-hello | No camera: the card "Your camera is off" in his half, her hello | talk | run 2 "no camera (finger)", step 1: the button "No camera, use my finger" (no camera at all) | yes | yes |
| nocam-freeze | No camera: FREEZE! (finger play) | dance | run 2 "no camera (finger)", step 2: the button "No camera, use my finger" (no camera at all) | yes | yes |

### nova-real (New Nova, lane n34)

| id | title | lay | how reached | phone 384x693 | laptop 1536x826 |
|---|---|---|---|---|---|
| loading | Loading: Nova's first picture and the words "Loading Nova…" | talk | run 1 "the buttons of the show page", step 1: the page starts by itself; the test taps its buttons | yes | yes |
| hello | New Nova, movement test: the page starts by itself; her hello "Hi again! So good to see you!" (button Say hi) | talk | run 1 "the buttons of the show page", step 2: the page starts by itself; the test taps its buttons | yes | yes |
| dance | Button Dance | dance | run 1 "the buttons of the show page", step 3: the page starts by itself; the test taps its buttons | yes | yes |
| groove | Button Groove | dance | run 1 "the buttons of the show page", step 4: the page starts by itself; the test taps its buttons | yes | yes |
| freeze | Button Freeze | dance | run 1 "the buttons of the show page", step 5: the page starts by itself; the test taps its buttons | yes | yes |
| wave | Button Wrist wave | copy | run 1 "the buttons of the show page", step 6: the page starts by itself; the test taps its buttons | yes | yes |
| talk | Button Talk: she speaks | talk | run 1 "the buttons of the show page", step 7: the page starts by itself; the test taps its buttons | yes | yes |
| parts | Button Parts | copy | run 1 "the buttons of the show page", step 8: the page starts by itself; the test taps its buttons | yes | yes |
| old-loading | Switch "Old Nova" tapped: the bubble "Loading today's Nova…" | talk | run 1 "the buttons of the show page", step 9: the page starts by itself; the test taps its buttons | yes | yes |
| old | Old Nova stands in the same room (the switch is on Old Nova) | dance | run 1 "the buttons of the show page", step 10: the page starts by itself; the test taps its buttons | yes | yes |

### nova-star (New Nova, lane n36)

| id | title | lay | how reached | phone 384x693 | laptop 1536x826 |
|---|---|---|---|---|---|
| loading | Loading: Nova's first picture and the words "Loading Nova…" | talk | run 1 "the buttons of the show page", step 1: the page starts by itself; the test taps its buttons | yes | yes |
| hello | New Nova, living face: the page starts by itself; her hello "Hi again! So good to see you!" (button Say hi) | talk | run 1 "the buttons of the show page", step 2: the page starts by itself; the test taps its buttons | yes | yes |
| dance | Button Dance | dance | run 1 "the buttons of the show page", step 3: the page starts by itself; the test taps its buttons | yes | yes |
| groove | Button Groove | dance | run 1 "the buttons of the show page", step 4: the page starts by itself; the test taps its buttons | yes | yes |
| freeze | Button Freeze | dance | run 1 "the buttons of the show page", step 5: the page starts by itself; the test taps its buttons | yes | yes |
| wave | Button Wrist wave | copy | run 1 "the buttons of the show page", step 6: the page starts by itself; the test taps its buttons | yes | yes |
| talk | Button Talk: she speaks | talk | run 1 "the buttons of the show page", step 7: the page starts by itself; the test taps its buttons | yes | yes |
| parts | Button Parts | copy | run 1 "the buttons of the show page", step 8: the page starts by itself; the test taps its buttons | yes | yes |
| old-loading | Switch "Old Nova" tapped: the bubble "Loading today's Nova…" | talk | run 1 "the buttons of the show page", step 9: the page starts by itself; the test taps its buttons | yes | yes |
| old | Old Nova stands in the same room (the switch is on Old Nova) | dance | run 1 "the buttons of the show page", step 10: the page starts by itself; the test taps its buttons | yes | yes |

## Screens that exist in code but the test cannot reach, and why
- **Grown-ups card of mods/guard.js** (camera gate, break screen "Break time!", "more time"): `guard` is in the `mods` list of no page a family reaches (only safe2 and t-up-talk). The four t- pages carry a `"guard": {...}` block of settings, but the add-on is not loaded. Rule H7 has no screen today.
- **Live-voice consent "Grown-up check" (`#bok`, mods/brain.js) and everything of live voice** (badge `#bb`, "Tap so I can hear you" `#bwake`, "Open the microphone again" `#bmic`, captions `#bcap`, his words `#bkid`): home.json has no `brain`; the game pages have `"brain": {"carry": true}`, which is on only when the tab comes from a door with live voice, and never with the test clock (`!API.FILM`). The lane tool `tools/n3d/brain/carry.cjs` reaches them with a stand-in voice service; that needs its own server and was not put into screens.cjs.
- **"Loading" texts after the tap** ("Opening the camera…", "Almost ready…", "Slow internet. Nova is coming…"): they stand only while the real camera opens; the pretend camera opens at once.
- **Hidden tab / locked phone** (READY? GO! when he comes back): headless tabs cannot be hidden from the test.
- **The owner's test line** (mods/qa.js, `#nqend`): only with a code on the device (`?qa=`), not for families.
- **Recording on** (red REC dot on `#nlog`, "Send video"): needs "Yes, record" and a working MediaRecorder; not tried, to keep the runs free of recordings.
- **Energy and Freeze "plays by herself with the top half"** (`start.self` 40 s / 24 s): only in portrait and after the offer was ignored; the runs tap "Stay here" instead. Wave 3 goodbye after two minutes of only a face IS reached (`close-bye`).
- **Up Groove "pick a part" card and the older lessons** (`?lesson=1`), Wave 3 "TO THE MIDDLE" and "LIFT ONE ARM" signs, Rio "Play close" (`#rnear`): not reached, no pretend child stands that way; can be added with a kid spec when a fixer needs them.
- **Too close on the Up Groove (phone)**: a child who is near is taken as "desk play" at once (no card); the placing card comes only when nobody is seen (`nobody-card`). So rule H4 has no own screen in t-up.
- **Mic note in a game**: the note "The microphone is blocked..." is hidden by the one-message rule (start.js `one()`) while a sign or her bubble stands; the step `mic-refused` is reached by the page's state (`LISTEN.note === 'blocked'`), the still shows only the Mic button off.

## DOM ids of the fixed things
| Thing | Door (home) | Games with the start add-on (t-up, t-energy, t-freeze, t-wave, nn-*) | Wave 3 (t-wave3, nn-wave) | Magic (t-magic) | Rio (rio-up) | Show pages (rio-star, nova-real, nova-star) |
|---|---|---|---|---|---|---|
| Her picture | `#c` (canvas), poster `#poster` | same | same, plus `#w3c` (lights over both halves) | same | same, plus `#rc` | same |
| Camera pane | `#you` > `#yc` | `#you` > `#yc`, cue lights `#yc2` (energy, freeze), `#tryc`, `#isoc` | `#you` > `#yc`; in the game he stands in her room (body class `w3duo`, no pane) | `#you` > `#yc`; circle with his picture `#mgp` | `#you` > `#yc` | none |
| Camera-off card | `#yoff` (span + button "Turn my camera on") | same | same | same | same | none |
| Home | none on the door; name chip `#dchip` top left | `#dhome` | `#dhome` | none | none | none |
| State badge | `#cst` in the row `#cbar` | same | same | none | none | none; a "Test" label stands top left (`#rt` row) |
| Mic | `#lmic` (note `#lnote`, first note `#cmic`, his words `#lsay`, door `#dheard`) | same; name panel has its own `#smic` | same | none | none | none |
| Chat | `#copen` ("Type"), box `#cbox`, `#cin`, `#csend`, `#cx`, quick buttons `#cq`, lines `#clog` | same | same | none | none | none |
| Sign | `#big` (name) | `#big` (big word), `#isign` (lesson part), `#uturn` (YOUR TURN, DANCE!, HOLD IT), `#uher` (WATCH NOVA), `#usign` (notes), freeze figure card `#fzcard` | `#w3s` | `#big` | `#rme` (his half of the words), `#ryou` (TOGETHER!, STEP BACK) | none |
| Bubble | `#say`; text-only line `#dtxt` | `#say` | `#say` | `#say` | none seen (voice only) | `#say` |
| Next / Again | game buttons `#dgames button[data-g]`; name `#din`, `#dok`, `#dskip` | `#uui button` (AGAIN) and `#uui button.n` (NEXT); old Wave `#ui button` | `#ui button.n` (Next), `#w3near` (Play close) | `#mgagain`, `#mgnext`, `#mgback`; animals `#mgu button` | `#rui button` (Next) | button rows `#rb` (real), `#sb` (rio-star), switch `#ab` |
| Stars / meter | none | freeze row of stars `#fzn`, `#fzs`; energy meter `#en`, `#ent`, `#enr`; lesson ladder drawn in `#isoc` | drawn in `#w3c` | none | drawn in `#rc` | none |
| Name question | `#dname` (`#din`, `#dok`, `#dskip`) | `#sname` (`#sin`, `#sok`, `#smic`, `#sno`) | none (name from the door: sign HI NOA!) | none | none | none |
| Placing | none | card `#scard` (+ its button "Stay here"), arrow `#sarr` | sign `#w3s`, outline in `#w3c`, `#w3near` | none | sign `#ryou`, `#rnear` | none |
| Win card | none | `#kcard` (body class `kc`) | sign `#w3s` ("7 WAVES!") | picture card: `#mgmore`, `#mgok`, `#mgpic` | sign `#rme` | none |
| Start and end | `#go` > `#cam`, `#nocam` | `#go` > `#cam`, `#nocam`, `.dgo` (All games / Play another game), `.dhi` ("Ready, Noa?") | same | `#go` > `#cam`, `#nocam`, end `#mggo` | `#go` > `#cam`, `#nocam` | none (start by itself) |
| Credit line | `#cr` | `#cr` | `#cr` | `#cr` | `#cr` | `#cr` |
| Log / test line | `#nlog`, sheet `#nsheet` (`#nsx` closes), question `#nrq`, end row `#nend` | same (not on nn-*) | same (not on nn-wave) | none | none (log is in mods, no button seen) | "Test" label |
| Red banner | `#nb-boot` (loading), `#dred`, `[role=alert]` | `#nb-boot`, `#xerr`, `#isoerr`, `[role=alert]` | `#nb-boot` | `#nb-boot`-like bar at the top, `[role=alert]` | `#ruerr` | `[role=alert]` |

## Faults seen in the stills while checking (for the audit and the fixers; not judged here)
- **rio-up, rio-star `loading`**: the loading picture is OLD NOVA, not Rio (H1). **nova-star `loading`**: old Nova too; play.html swaps the poster only for `nn-` and `nova-real`.
- **t-wave3, t-up, t-energy, t-freeze `end`** (phone): "Send log", "That was fun, Noa!", "Play again", "Play another game" lie over the child's body in his pane; "Send log" touches the line above it. **t-wave3 `nocam-end-screen`**: the same buttons lie ON the card "Your camera is off / Turn my camera on" (words on words).
- **t-magic `file-missing`**: two red banners on top of each other ("Magic: frog.bin 404" covers "A file is missing: frog.bin (404)"); both show a file name. **home, t-wave3, t-up, t-energy `file-missing`**: the banners name files and code words ("lines.json (404)", "Failed to fetch dynamically imported module: wave3.js") (H2).
- **t-magic `again-pick`** at 1536x826: his half is black while she asks "Who do you want to be?" (fine on the phone).
- **t-magic `card`** at 1536x826: the picture card lies across the line between the two halves.
- **t-energy `away`**: the note "I can't see you. Step into the picture!" is cut off behind the home button and the badge, top left of her pane (and it has 7 words, 39 letters).
- **Every game page**: the chat button says "Type", the start and end screens show "Log" and "Send log", the first start screen asks "Record this game so we can fix it?" (H8 test words for families).
- **t-up, t-energy, t-freeze `mic-refused`, t-wave3 too**: no word about the refused microphone is visible (hidden by her bubble or a sign); only the button stays "Mic".
- **home `hello`, `name` (phone)**: the note "I can't hear you yet. Tap the mic, or use the buttons." lies over the head of the child in his pane.
- **t-up lesson (`*-show`)**: his half is dimmed almost black while she shows; **t-up, rio-up**: the pretend child of the usual phone distance is small in a tall pane (most of his pane is wall and floor).
- **nova-real, nova-star `old-loading`**: a bubble "Loading today's Nova…" over her head; `parts`: the buttons change to a second set (Wrist, Elbow, ..., Back) without a title.
- **t-energy at 1536x826, `place-offer`, `place-stay`**: not reached by design; on a wide screen the card "Move back a little" goes away by itself and the game plays with the top half.
