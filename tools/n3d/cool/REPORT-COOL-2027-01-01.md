# REPORT COOL: small games and little touches for New Nova (1 Jan 2027, lane n54-cool)

**Result in one line: three small games and eight touches are built and tested, and NOT ONE GAME IS PUBLISHED. After the four allowed rounds with outside judges the games stand at 6.2, 5.7 and 6.4 of 10. The rule was: publish at 7, drop under 6.5. All three are under 6.5, so all three are dropped from further polishing and nothing went to main.**
Cost: 0. No real child has played. No real phone was used. Nobody has listened to the sound by ear. Refael has not seen it.
Reading taken: his words of 1 Jan 11:34 Bangkok; decided alone.

## Where it is
- Branch `lane/n54-cool` of refael-ai-flow (pushed, 77 new files, no existing file changed). NOT merged to main, so the pages are not on the live site.
- To look at it on a computer: check out the branch, serve `public/`, open `/n3d/play.html?c=cool-1` (Boom Hit), `cool-2` (Robot Parts), `cool-3` (Trick Mirror), `cool-lab` (the touches alone).
- Films with sound (384x693, a drawn pretend child) were sent by message: Boom Hit 70 s, Robot Parts 74 s, Trick Mirror 64 s. They are the films the last judge saw, so the two small fixes made after that round are not in them.
- Plan with the ranking of 10 games and 12 touches and the sources: `claude/PLAN-COOL.md`. Notes for the next builder: `tools/n3d/cool/README.md`. Every score of every judge: `tools/n3d/cool/SCORES.md`.

## What was built
| Page | Game | The real idea | What the camera reads (his own shoulder width = sw) |
|---|---|---|---|
| cool-1 | **Boom Hit** | the hit and the dead stop; on the beat; hold like a photo | a hand against its own shoulder goes faster than 2.2 sw a second, then two slow camera pictures in a row; the arm falling back to the body is not a hit; on the song's beat within .3 s; hold = both hands still 1.4 s |
| cool-2 | **Robot Parts** | isolation with a stop; robot dance | the lit hand travels over .36 sw while the other hand and the shoulders travel under .3 sw, then it stops .3 s; dance = a hit of one hand while the other is still |
| cool-3 | **Trick Mirror** | arm shapes, reading a partner, not moving before the beep | each hand is up, out, down or corner against its shoulder, both held .35 s, judged as a mirror; a fake has no beep |
Each game: hello, he acts inside the first seconds, three named stars, a short ending on the ending rules (reward at once, one true line, his own number to beat, the secret handshake as the last move, bye), saved on the device through `live/memory.js`.
Shared engines used and not re-built: the tracker's points, the cue kit's lights through the door of `mods/cues.js`, the one voice door, memory. The games did NOT use lane n53's new cue system: it was not on main when this lane ended (only its readers for Wave 3 and Freeze 3 were being written).

**Touches** (`live/mods/cool.js`, each behind its own switch, test page cool-lab):
| Switch | What | Fires in the test | Own work a picture, processor slowed 4 times |
|---|---|---|---|
| trails | his hands leave ribbons of gold light in his picture | seen in the films | .04 ms |
| thump | a sharp stop of his hand = a soft drum and a ring on the hand | 22 times in 30 s for the lab child, 0 for a still child and an empty room | under .01 ms |
| room | his strongest hits pulse the room gold, the friends bounce | 20 times, 0 for nothing | under .01 ms |
| echo | he jumps: she hops; both hands high: hers go up; he comes close: she leans in and whispers | jump 8, hands 4; 0 for nothing. "Comes close" was NOT tested (the pretend child cannot come closer) | .01 ms |
| shake | a secret handshake that is one move longer at each visit | runs; see "weak" below | near 0 |
| card | his best pose as a figure of light, a drawing and not a photo, saved only by his tap | made for a child who played, not for a still child | near 0 |
| fav | she knows his favourite small game after three plays | code only, not seen in a test | near 0 |
| season | snow now, gold paper in the first week of the year | on | near 0 |
All eight together: .09 ms a picture of their own work, against about 1.9 ms for all add-ons of the page. None costs speed, none was cut. The 3D drawing itself is not in these numbers (the test machine has no graphics card), and no real phone measured it.

## Tested
| What | Result |
|---|---|
| Pretend children, whole games, 384x693: good, wild, very active, goes into the fakes, shy, small and far, still, empty room, finger | 23 of 23 pass on the last version |
| Laws in that test | a still child and an empty room: 0 counted, 0 stars, no praise line; the game always ends; one mouth; no red banner; nothing sent |
| Other sizes | the good child passes at 1536x826 and at 360x780. Only the good child was run there, and the layout was not looked at |
| Games that do not work for a child are shorter, not longer | empty room 31 to 35 s, still child 32 to 55 s, wild child 34 to 67 s (a full game is about 70 s) |
| Finger | every game can be played; at most two stars and half the count, so a finger never beats a body |
| The existing games' full test | NOT run: no existing file was changed (checked: 0 modified files against main) |
Honest limits of the pretend children: they are clean stick figures with a little shake on a plain wall. Real light, real wriggling, clothes, a second person, a phone in the hand: not tested. The "wild" child never stops at all, which real children do; the "very active" one freezes on her call by rule.

## Judges (a fresh helper each round, who built nothing and did not know what had changed)
Four people: a very active boy of 7, a girl of 9, a mother, a street dance teacher. Five questions each: fun in the first 5 seconds, do I know what to do, play again, teaches a real thing, fair. Mean of all twenty scores:
| Round | Boom Hit | Robot Parts | Trick Mirror |
|---|---|---|---|
| 1 | 4.85 | 4.95 | 4.8 |
| 2 | 5.7 | 5.7 | 5.7 |
| 3 | 6.3 | 5.9 | 6.3 |
| 4 (last) | 6.2 | 5.7 | 6.4 |
Nobody gave an 8 in any round. Two judges differ by about .3 on the same thing, so rounds 3 and 4 are the same level: the climb stopped. Two small faults the last judge found were fixed afterwards and are NOT scored (words drawn over the child's face; a right arm move in Robot Parts that got no beep while the arm before was still coming down).
The judges saw pictures 10 a second and read the sound as text. They could not hear and could not see how sharp a stop looks.

**The worst things that stayed (last judge):**
1. The boy of 7: in Boom Hit a child whose arms fly gets one "freeze" and then 20 seconds of nothing. In Robot Parts he is gone by second 15. The robot game is too slow for him (4.6 from him).
2. The dance teacher, all four rounds: Boom Hit teaches a fast move into a stop, which is a dime stop, not a pop. A camera cannot see a muscle squeeze. Trick Mirror "plays best and teaches least": it is arm signals, nothing of popping is checked in it.
3. She stops him too often to explain, with his picture dimmed (four times in Boom Hit, seven seconds in one piece in Robot Parts).
4. Nothing tells a child WHY a move did not count, at the moment it happens.
5. The handshake is "a ritual nobody taught": a small label, and it only works when the child happens to join.
6. She is silent for 15 to 22 seconds in the middle of each game.

**What the judges liked, so it is not lost:** she copies him from the second second in Trick Mirror (the strongest opening, 7 to 7.5 from everybody); "And freeze!" then "Yes! That was the stop!" for the active child ("real coaching at the right second"); the ring and tick on his hand at a stop; the hold bar and PHOTO!; a child who goes into a fake is treated kindly and fairly; nobody gets praise for nothing.

## My own reading of why it stopped at 6
- The idea that scored best is the one with no rule: she does what he does. The plan's research said the same (the most played movement game of 2025 has no rules and no score). The next try should start from there: he leads for most of the game, and the teaching is what SHE adds to his moves, not a lesson he must stop for.
- A real pop cannot be judged by a phone camera. Games about the pop will always be told "that is not a pop" by a dancer. Games about what the camera CAN see (the stop, the hold, the isolation, the beat) should be named for those things.
- The better road for the real thing: Refael's own filmed moves on her body (tools/n3d/motion/clip.sh). She would then SHOW a true hit, robot and tut instead of my hand-made arm poses, which the teacher called a reach and a flag signal.

## Lines (56, all in the free voice, folder `live/voice-cool/`, list `tools/n3d/cool/lines.json`)
Made with the recipe the other lanes use for Nova (a made-up speaker, Chatterbox-turbo, each take read back by Whisper, Rhubarb mouth shapes). Whisper heard a few of them a little differently than written (for example "slide your finger" as "side your finger", "Ooh" as "Oh", "my shapes" as "my shape"). Nobody has listened by ear.
Would deserve a recording if a game is kept (21 lines): c_hi, c_back, c_bye, c_shake, b_you, b_got, b_show, b_beat, b_freeze, b_yes, b_hold, r_today, r_arm, r_other, r_fast, r_dance, m_lead, m_swap, m_trick, m_ha, m_caught.

## One key to switch a touch on in an existing game (not done: only my own pages have them)
Add `"cool"` to the page's `"mods"` and `"cool": {"echo": 1}` (or `trails`, `thump`, `room`, `season`). Trails and the ring need the You box of `mods/cues.js` (Freeze, Energy). `shake`, `card` and `fav` need one call from the game. Details: `tools/n3d/cool/README.md`.
My advice: `trails`, `thump`, `room` and `season` are safe to try on Freeze and Energy. `echo` speaks two lines in the free voice, which is not the voice of the recorded games: try it on the New Nova pages first. `shake` is not ready (see the judges). All of this needs the files on main first, which is his decision.

## Things that went differently than asked
- **A helper was refused.** The first helper I tried to start (to set up the free voice) was stopped by the safety check of this session. I did not go around it: I set the voice up myself with plain downloads from the places the other lanes used, and nothing was refused after that.
- **Nothing was published and Lovable was not touched**, because no game reached 7.
- **The three games are dropped by the rule, not deleted.** They stay on the branch. Deleting them or merging them is his call.
- The sticker for each small game is saved on the device (`cool-boom`, `cool-robot`, `cool-mirror`); the app's sticker book (lane APP) does not read it yet.
- No message was sent "each time a game is live": no game went live.

## Waiting for Refael
1. Look at the three films. Is one of the three worth a second day? My order: Trick Mirror first (rebuilt around "he leads"), Boom Hit second, Robot Parts last.
2. Should the touches file go to main by itself (new files, switched on nowhere), so the game lanes can try trails, power sound, room and season?
3. Thirty seconds of his own hit, robot arm and tut on film, for her body.
