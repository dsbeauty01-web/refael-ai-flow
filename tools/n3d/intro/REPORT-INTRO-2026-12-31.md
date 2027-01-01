# REPORT INTRO, 31 Dec 2026: the wait before hello is now a small show

Job INTRO, lane/n48-intro, repo refael-ai-flow. Builds on the MAGIC job (lane n40). Cost: 0.
Owner's words: "The intro: make it more interesting, put text over it that helps the user, make some animal animation that makes sense with it. The concept is approved."

## Short
- Built and live on the three demo pages: two animals get the room ready while the game loads, one helping tip at a time stands in the ring, five stars fill with the real loading, and she comes in by one of three entrances you can pick with `?in=1`, `2` or `3`.
- **The goal of 8 was not reached.** After five rounds the outside reviewer gives 8 on 14 of 16 scores and 7 on two (game animator: entrance wow, and speed). Average 6.4, 7.0, 7.6, 7.9, 7.9.
- Because it did not pass, it is **not switched on in the real games**. One key does it when you say so (below).
- Nothing was spent. No paid tool was used.

## Links
Pick the entrance you like:
- New Nova: https://refael-ai-flow.lovable.app/n3d/play.html?c=magic-demo-nn&in=1 (also `in=2`, `in=3`)
- Nova: https://refael-ai-flow.lovable.app/n3d/play.html?c=magic-demo&in=1 (also `in=2`, `in=3`)
- Rio: https://refael-ai-flow.lovable.app/n3d/play.html?c=magic-demo-rio&in=1 (also `in=2`, `in=3`)
- Add `&visit=back` to see a second visit. Add `&pair=0` to `8` for another pair of animals. `&intro=0` shows the old arrival.

Films (384x692, with sound, 34 to 39 s each: slow internet with entrance 1, quick load with entrance 2, second visit with entrance 3):
- https://refael-ai-flow.lovable.app/n3d/live/arrive/film/intro-nn.mp4
- https://refael-ai-flow.lovable.app/n3d/live/arrive/film/intro-nova.mp4
- https://refael-ai-flow.lovable.app/n3d/live/arrive/film/intro-rio.mp4

I looked at every film myself, frame sheets of every entrance. I cannot hear; the sound was checked by level only (it is there from the first tap on).

## What a child gets now
| Part | What happens |
|---|---|
| The wait | From the first picture two animals work: one peeks into the ring, sweeps, tests a lamp, stretches or carries her scarf. Pom the rabbit and Mog the green friend are drawn in code (no download). Frog, monkey, tiger and dragon are small cut-outs of our own pictures in live/magic (7 KB each). Another pair and other acts every visit. |
| A tap | The animal jumps, spins or wiggles and squeaks. A heart flies up and is kept above the tip. Every fifth tap both animals party and the ring bursts. A white finger shows which animal to tap until the first tap, and comes back after 6 s without one. |
| The tips | One at a time in the ring, 3 or 4 words, 24 px, each with a small moving picture: "2 big steps back", "Show your whole body", "Turn the sound up", "Make room to dance". Rio: "Back up 2 steps", "Whole body in view", "Sound way up", "Clear the floor". A page says which set is true for it: `"tips": "body"`, `"finger"` or `"talk"`. |
| Progress | Five stars under the tip fill bit by bit with the real bytes of the body file. The ring's arc shows the same, and a yellow comet runs round the ring so it never looks dead. |
| Slow | After 10 s one animal holds a sign "Still coming" and the other starts a new act. Again every 10 s. |
| Entrance 1 | The ring opens as a door of light, she is seen inside the light and steps towards us. Rio: a glow at the left edge, he slides in leaning, his collar glints. |
| Entrance 2 | A glow on the floor, she pops up face first, spins once and lands. |
| Entrance 3 | The two animals run a curtain shut, tug it, pull it open. She is caught with her arms up and laughs (open mouth, a bounce, two "ha!" beside her shoulders). |
| Hello | She speaks at the landing: 0 to 9 ms after it (asked: within 0.5 s). |
| Second visit | An animal holds "You came back!" with a heart, fewer tips, a shorter entrance. She says her recorded "Hi again! So good to see you!" and one true thing from saved play. live/memory.js was only read. |
| Quick internet | The show plays at least 2.5 s before she comes, so the entrance is never skipped. |

Every sound is made in code: tap squeak, shimmer, steps, boing, curtain swish, drum roll, giggle, slide, collar ting, landing. No sound file was added. No browser plays sound before the first tap.

## Scores of the outside reviewer
A helper that did not build it, a new one every round, watched the three films as four people. He could not hear and judged the picture only.

| Round | | fun while waiting | know what to do | entrance wow | speed |
|---|---|---|---|---|---|
| 1 | child of 6 | 7 | 5 | 7 | 7 |
| | active child of 8 | 6 | 6 | 6 | 7 |
| | mother | 7 | 7 | 7 | 6 |
| | game animator | 6 | 6 | 5 | 7 |
| 2 | child of 6 | 8 | 7 | 7 | 7 |
| | active child of 8 | 7 | 7 | 7 | 7 |
| | mother | 8 | 7 | 7 | 6 |
| | game animator | 7 | 7 | 6 | 7 |
| 3 | child of 6 | 8 | 8 | 8 | 8 |
| | active child of 8 | 7 | 8 | 8 | 7 |
| | mother | 8 | 8 | 8 | 7 |
| | game animator | 8 | 7 | 7 | 7 |
| 4 | child of 6 | 8 | 8 | 8 | 8 |
| | active child of 8 | 7 | 8 | 8 | 8 |
| | mother | 8 | 8 | 8 | 8 |
| | game animator | 8 | 8 | 7 | 8 |
| 5 | child of 6 | 8 | 8 | 8 | 8 |
| | active child of 8 | 8 | 8 | 8 | 8 |
| | mother | 8 | 8 | 8 | 8 |
| | game animator | 8 | 8 | **7** | **7** |

Goal 8 on all 16: **not reached** (14 of 16). Five rounds were allowed and five were run. Full reviews: tools/n3d/intro/review/round1.md to round5.md.

The worst thing named in each round, and what happened to it:
| Round | Worst thing | After |
|---|---|---|
| 1 | Entrance 1 was not an entrance; Rio stood in place, vanished, then slid in | rebuilt |
| 2 | The ring looked stuck for 8 s on slow internet | my film had slowed the connection in a way that hid the percent; also the arc is partly outside a phone screen. Stars added, real bytes counted |
| 3 | The arc's growing end is off the screen | five stars in the middle |
| 4 | New Nova does not step in entrance 1 | she now uses her step move; the reviewer still sees only a small shuffle |
| 5 | A tap heart hung over Rio's face as he came in | fixed after the review (hearts are removed when the entrance starts). **Not judged again.** |

The reviewer's pick of the best entrance in round 5: entrance 3 (curtain) for all three. Entrance 1 is third for all three and clearly behind for New Nova.

## Measured
Test machine without a graphics card, so the 3D body is slow here. Not measured on your phone.

Slowed connection (1.6 Mbit, 150 ms delay), entrance 1, before = main as it was when I started:
| Page | First picture before | after | Hello before | after |
|---|---|---|---|---|
| Nova demo | 1.14 s | 1.12 s | 26.4 s | 23.6 s |
| New Nova demo | 1.25 s | 1.29 s | 27.9 s | 25.3 s |
| Rio demo | 1.08 s | 1.11 s | 30.5 s | 24.7 s |

The first picture is the same. The hello is not later. The differences of seconds between before and after are this machine's own swing, not a gain of mine. What this work really adds is fixed: from "her body is ready" to her first word it was 1.1 s and is now 1.3 to 1.5 s for entrances 1 and 2 and 1.9 to 2.5 s for the curtain. The wind-up of the entrance starts while the last parts still load, so most of the longer entrance costs no time. On a quick connection the show holds her back until 2.5 s on purpose.
New files a page with the intro loads: intro.js 49 KB (before compression) and, when the pair is not Pom and Mog, two cut-outs of 7 KB.

| Thing | Asked | Measured |
|---|---|---|
| Tap answered | under 0.1 s | later taps 0.6 to 51 ms. The very first tap 32 to 107 ms in the final films (two of nine over 0.1 s: it also wakes the sound, and the page is busy loading on this machine) |
| First word after landing | within 0.5 s | 0 to 9 ms |
| Entrance length | 2 to 3 s | wind-up at least 0.5 s, then 1.3 to 1.5 s, landing 0.5 s (curtain: 0.7 s, 1.9 s, 0.5 s). Second visit about 10 % shorter |
| Show on a quick load | at least 2.5 s, at most 4 when loaded | 2.5 to 2.6 s where the body was ready early (Rio here). I could not test a load quicker than that on this machine |
| Tip text | at most 4 words, at least 20 points | 3 or 4 words, 24 px. Signs 22 px |

## Published and tested
- Normal pushes to main after rounds 1, 3, 5 and the last fixes. Each time I waited until Lovable showed my commit as latest, deployed, and compared the live files with the pushed ones (same). Final: commit 256fa8d.
- Live pages opened at 384x693 and 1536x826: New Nova entrance 1, Rio entrance 3, Nova entrance 2, and t-up (no intro). All reached the hello, no error, no missing file.
- Pages without the key are unchanged: t-up, home, the old demo with `&intro=0`, and the simple version were run before the first push.
- The games' pretend players: t-up 8 of 8, t-wave 8 of 8, t-freeze 8 of 8, t-energy 8 of 8, home 2 of 2 pass.
- Three cases fail, and they fail the same way on main as it was before I started, so they are not from this work: two "start t-up · a conversation" cases (dots on his face) and "iso t-wave · the short lesson" (a button over the player). They belong to other lanes.
- Not run: the newer "empty room, real tracker" cases. They need files from the internet that this machine could not fetch in time; I stopped them after 6 minutes.
- No live page broke. Nothing had to be put back.

## Switching it on in a real game (not done, it did not pass)
One key inside the page's "arrive": `"intro": 1`. Optional: `"tips": "body"` (camera games, the default), `"finger"` or `"talk"`, and `"in": 1`, `2` or `3` (left out = 1, 2, 3 in turn by visit).
Example for t-up: `"arrive": {"intro": 1}`. For a Rio page: `"arrive": {"who": "rio", "intro": 1}`.

## What is not good
1. Goal not reached: game animator 7 on entrance wow and 7 on speed.
2. New Nova's entrance 1 is the weakest: she comes out of the light but hardly steps. A real walk needs a walk move for her body, which another lane owns.
3. Rio has no cap, so he cannot catch one. He pops his collar: a glint and a "ting". A true catch needs a cap on his model (lanes n44, n45).
4. The first tap can take over 0.1 s on a slow device, because the same tap wakes the sound while the page is loading.
5. The reviewer saw the picture stand still for 0.6 to 1.0 s in two scenes of the round 5 films. He could not say if it was the page or the recorder. The round 4 films and the final films were not checked for it by a reviewer.
6. Weak phones (2 processor cores or fewer, 2 GB or less, "save data") and "reduce motion" get the animals and the tips, but the plain fade of the MAGIC job as entrance. Not filmed in this job.
7. The demo pages use the "body" tips although the demo itself has no camera. That is so you can see them; a real game sets its own.
8. The reviewer could not hear. Nobody has listened to the new sounds yet.
9. The two styles of animal stay: Pom and Mog are flat drawings, the four others are painted. A pair is always of one style.
10. Not mine, seen in the films: for a moment at the start of a page the old "Loading Nova…" pill or another character's credit line can show, also on Rio's page (lane n46). After the hello the room's own rabbit and green friend stand cut by the screen edge, and the camera jumps to the close-up.
11. The sticker shelf of the MAGIC job is hidden while the intro runs (the reviewer could not read its badges). It still comes on the ending card.

## Needs you
| What | Time |
|---|---|
| Look at the three films and pick THE entrance for each character | 3 minutes |
| Listen once with sound on, on your phone | 2 minutes |
| Say if it may go on in the real games although the score is 7.9 and not 8 | one word |
| One real child of 6 to 9: do they tap the animals, do they step back | 10 minutes |

## Files
| File | Job |
|---|---|
| public/n3d/live/arrive/intro.js | new: the animals, the tips, the stars, the hearts, the three entrances, the sounds |
| public/n3d/live/arrive/boot.js | extended: reads the key, loads intro.js, counts the body file's bytes, hands the entrance over |
| public/n3d/live/mods/arrive.js | extended: puts the entrance on her real body, her step move, her laugh |
| public/n3d/live/magic/cut-frog.webp, cut-monkey.webp, cut-tiger.webp, cut-dragon.webp | new: cut-outs of our own pictures |
| public/n3d/live/magic-demo.json, magic-demo-nn.json, magic-demo-rio.json | the key `"intro": 1, "tips": "body"` |
| public/n3d/live/arrive/film/intro-nn.mp4, intro-nova.mp4, intro-rio.mp4 | the films |
| tools/n3d/intro/film.cjs, films.sh, live.cjs, review/ | film tool with sound, the three films, the check of the published pages, the five reviews |

Not touched: live/mods/bye.js, live/memory.js, character models and faces, files of lanes n41 and n46, play.html.

## [CLI-FILL] values (my choice, not measured on children)
Show at least 2.5 s and sign after 10 s are from the task. Mine: tip stays 3 to 3.6 s; wind-up 0.5 s (curtain 0.7 s); entrance 1.3 to 2.1 s; landing 0.5 s; second visit 10 to 14 % shorter; finger back after 6 s; party every fifth tap; animals 22 % of the screen height; tip text 24 px, sign 22 px; stars 2 to 4 for the body file.
