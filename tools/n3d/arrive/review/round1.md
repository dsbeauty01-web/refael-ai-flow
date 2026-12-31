# Round 1 review: arrival and ending

Outside review. Material: all 23 sheets and their json files in /dev/shm/magic/out/mx2, a few single stills from the same folder, and one frame per second cut from the two films (in /dev/shm/magic/review/frames/). No source code was read. Sheet positions are given as (row, column).

Scale: 10 = could ship to paying families today, 8 = good with small faults, 5 = works but nobody would remember it, 3 = annoying or confusing.

## 1. Scores

### Arrival

| Person | magic | clear | short | warm | wants to come back | honest |
|---|---|---|---|---|---|---|
| Child of 6, cannot read | 7 | 5 | 6 | 6 | 6 | 8 |
| Child of 9, bored fast | 6 | 7 | 6 | 6 | 6 | 8 |
| Mother | 7 | 6 | 6 | 7 | 6 | 6 |
| Game designer | 6 | 5 | 6 | 6 | 6 | 7 |
| **Average** | **6.5** | **5.75** | **6.0** | **6.25** | **6.0** | **7.25** |

### Ending

| Person | magic | clear | short | warm | wants to come back | honest |
|---|---|---|---|---|---|---|
| Child of 6, cannot read | 6 | 4 | 5 | 6 | 6 | 8 |
| Child of 9, bored fast | 5 | 7 | 4 | 6 | 5 | 7 |
| Mother | 6 | 6 | 6 | 7 | 6 | 6 |
| Game designer | 5 | 5 | 5 | 6 | 5 | 7 |
| **Average** | **5.5** | **5.5** | **5.0** | **6.25** | **5.5** | **7.0** |

Lowest score overall: 4, twice, both in the ending. "Clear" for the child of 6 (the card is made of words: Wrist, Elbow, In a row, Next time, Again) and "short" for the child of 9 (the json shows the "Again" button only at 18.0 s in every case, with the same fixed order of steps every time).

No score reached 8 except "honest" for the two children, who never see the faults a grown-up sees.

All "warm" scores are capped because there is no voice in this build and stills show no movement. A face that smiles under a silent white bubble is not yet somebody who likes me.

## 2. The four people

**Child of 6.** The door with the shadow inside is the best part, I wanted to know who was there. Then she was just there, she did not walk out of the door. She moved her mouth and there was a white box with letters, I do not know what she said. In the real game there were three buttons with letters and then a big white page with very many letters, so I gave the phone to mum. At the end the lights were nice and I liked the round stickers, but the box covered her body and I saw only her head. I did not know what the little present means and I did not know the yellow button means play again.

**Child of 9.** The star falling down is cool the first time, the ring one is just a loading circle with a tiny doll that gets big. She says "Hi! I'm Nova. Come and dance with me!" and holds one hand out for a long time, and I can not tap anything to go faster. The end takes 18 seconds before I get a button, and it is the same order every time. When I came back she really did the secret move, THE STAR, that was good and I believed her. But then she said the exact same sentence again, "Next time I show you my secret move", so now I think she says it every time. "Wrist" and "Elbow" with one star each is not something I would show a friend.

**Mother.** The room is pretty and calm, and I like that she says only what was counted, and that a child who did nothing gets "Thanks for playing with me" and not a fake win. I also like "Last time we played together" after my child ran off in the middle: no guilt. But on the real game page the first thing over her head is "Record this game so we can fix it?", then a wall called "Grown-up check" that names ElevenLabs and ends with "Please do not use this with children". That alone would make me delete it. When the file was missing my child saw red error bars with "nova.glb (404)". The "For grown-ups" link is tiny and I was never shown what is behind it, and the present icon looks like the surprise boxes I do not want.

**Game designer.** Entrance a has a real idea (anticipation, silhouette, reveal) but the reveal is a white wipe, the character never crosses the threshold, and all three entrances finish with the same wipe and the same standing pose, so the difference lasts under a second in real time. Entrance b is a progress ring plus a scale pop. The first invitation is a sentence in a bubble; on the real page the call to action is three text buttons on top of her body. The ending is a fixed 18 s cinematic with one card that does everything: it hides the character on phones, sits beside her at a third of the size on laptop, and sparkle particles are drawn in front of her face. The promise is the right mechanic and it is kept truthfully, but the wording never changes and the icon is a gift box. Developer controls (Log, Send log) are on the child's end screen.

## 3. Faults, most harmful first

1. **Grown-up wall and developer prompts in front of the child at arrival.** Case game-up-leave (1,2) and (1,3): "Record this game so we can fix it?" sits where her speech bubble belongs, her greeting is seen faded behind it in (1,4). (1,7) and (2,7): after "Play with my camera" a full screen of text, "Grown-up check", ending "Please do not use this with children". It comes again on the return visit although it says "Say yes once". Also game-energy-end (1,1) and game-up-still (1,1). Fix: no record prompt and no Log on a family build; the voice choice lives in a parent area, set once, never between the child and the game.

2. **Text a child of 6 cannot use, everywhere a decision is needed.** game-up-leave (1,6) and (2,5): "Play with my camera / No camera, use my finger / All games" are words only and cover her body. Every ending, last frames, for example phone-first-a (3,6): "Again" is a word in a small pill. "Tap for sound" is a small dark pill of words in all arrival frames. Card tiles are labelled Wrist, Elbow, Shoulder, Levels, In a row. Fix: one big picture button (camera picture, finger picture), a big round replay arrow, a speaker icon that pulses, and tiles that show the body part lighting up on a little figure in place of the word.

3. **The card hides her on phones.** All phone endings from the card step on, for example phone-first-a (2,6) to (3,4), tall-first-b (2,6) to (3,4): she is a head above a white box, her goodbye wave is cut by the card edge (3,2), and at the exit she shrinks to a tiny head sinking behind it (3,4), slowcpu-first-b (3,6). The goodbye, the warmest moment, is half covered. Fix: smaller card (one row of tiles plus stickers), or lift her and frame her head and both arms above it, or slide the card away for the goodbye and bring it back with the button.

4. **Light blobs lie on her face.** Sparkle particles are drawn in front of the character. phone-first-a (3,1) and (3,2) on nose and mouth; phone-first-c (3,2); tall-first-b (2,6) and (2,7) on eye and forehead; phone-back-a (2,5) and (2,7), also the still phone-back-a-bye11.jpg (blob on the forehead); phone-long-b (2,5); phone-nn-first (3,1) on the eye; slowcpu-first-b (3,1) three blobs, (3,4); game-energy-end (1,5); blobs also drift over the card in game-energy-end (1,4). Fix: draw the particles behind her, or keep them out of a zone around head and card.

5. **Slow loading: nothing invites the child and the only help is a sentence.** load30-b (1,3) to (1,5): "Still coming. The internet is slow." for about 20 s, the ring arc looks stuck at the same small length from 5 s to 25 s, no character, no voice, nothing to do; the json shows one tap that led to nothing visible. load10-c (1,4) same sentence; in (1,5) at 11 s it is gone again although she is still not there. Fix: a real presence while waiting (her voice from behind the door, a hand waving through the gap, the pets coming in one by one, taps that make sparkles she answers), a picture cue in place of the sentence, and a ring that keeps moving truthfully.

6. **Load failure shows red technical bars to the child.** loadfail-b (1,1) to (1,3): "A file is missing: nova.glb (404)" and "Nova could not load: fetch for "" responded with 404:" in red at the top, from 0.4 s. The kind message "Nova can't come right now. Ask a grown-up to try again." is good and honest but is text only, and the json records a script error on this path ("Cannot read properties of undefined (reading 'pick')"). Fix: keep the red bar for test builds or behind the grown-up tap; for the child show a drawn sleeping Nova with one big retry arrow; repair the error.

7. **The promise never changes and its icon is a gift box.** phone-back-a (2,1) to (2,3): she keeps the promise truthfully (THE STAR). Then (2,7): the very same sentence "Next time I show you my secret move." and the same line "Next time: my secret move" on the card; same in phone-long-b, phone-rio-back, laptop-back-c. The second time it does not make anybody curious and reads as a formula. The gift box icon on the card and in the sticker row (all endings, for example phone-first-a (3,1)) looks like the surprise box the makers ruled out. Fix: name or hint each promise differently (a shadow of the pose, "a spinning one", "Rio's favourite"), rotate the kind of promise, and use an icon of the move itself, never a wrapped present.

8. **The ending is a fixed 18 s film with no way out.** All json files: peak 0.0, true line 1.6, card 4.2, sticker 6.6, promise 10.0, bye 13.2, exit 15.8, sleep 17.0, buttons 18.0. Between sticker (6.6) and promise (10.0) nothing new happens on a first visit: phone-first-b film seconds 22 to 27 are near identical. The card also stands empty for about a second (film second 21). Fix: show the replay button from the card step, let a tap move to the next step, cut the first-visit ending to about 12 s.

9. **Entrances: all three end the same way, and nobody steps through the door.** slow-motion-a (1,3) to (1,5): the silhouette is replaced by a white disc wipe and she stands in the ring; she never walks out. slow-motion-c (1,5) to (1,7): the star lands, the same wipe, she stands; she is never seen on the star. slow-motion-b (1,1) to (1,3): a progress ring, then a tiny whole doll in the middle that scales up; this is the weakest and reads as "loading finished". All then go to the same pose, same sentence, same open hand. Fix: a has her step over the threshold and the door close behind her; c has her ride or hop off the star, which stays as a prop; b has her reach or lean out of the ring. Give each its own first pose.

10. **Laptop: card and bubble are tiny, the card is unrelated to her.** laptop-first-a (4,1) to (6,1), laptop-back-c (3,4) to (5,4): the card floats to the right at roughly a third of a phone card's weight, its tile labels and "Again / For grown-ups" are very small, the bubble is a thin strip at the top, "Tap for sound" is a speck at bottom left. On the plus side nothing covers her here. Fix: scale card, bubble and buttons with the window; anchor the card near her so she can gesture to it.

11. **Developer controls on the child's end screen.** game-energy-end (2,4) and (2,5), still game-energy-end-end.jpg: a "Log" pill sits on the card's right edge, "Send log" and "All games" under it, the player figure's legs show behind the buttons. Same in game-up-still. Five controls where a child needs one. Fix: remove Log and Send log from family builds; one replay arrow, one home picture.

12. **Reduce motion still gets the bright flash.** calm-first (2,2): full white glow and sparkle burst at the high point. The json has no exit step, she is simply gone in (3,3). Fix: in calm mode a soft glow without the burst, and a slow fade for her leaving.

13. **Badges and small print collide with the card.** "NEW" badge touches the headline: phone-back-a (2,6), still phone-back-a-bye11.jpg; two badges under the headline in phone-rio-back (2,5). The credit line "Ella Rig (CC) Blender Foundation, studio.blender.org, moves: mocap.cs.cmu.edu" is on the child's screen in every frame and peeks out cut off under the card (still phone-first-a-bye5_2.jpg, bottom left). On real game pages it wraps into the "Tap for sound" area: game-up-leave (1,1). Fix: move badges inside the tile corner; move credits to the grown-up page.

14. **Her head goes under the bubble at entrance b on the phone.** Film phone-first-b, second 6 (frames/first-b-1fps.jpg, row 1, picture 7): she is at the top of the screen and the fading bubble lies over her face. Fix: start the bubble after she has settled, or keep her below the bubble zone.

15. **Return greeting is four silent text bubbles before anything happens.** phone-back-a (1,4) to (2,1), film seconds 6 to 14: "Hi again! So good to see you!", "Last time you got the elbow wave.", "I promised you a secret move. Here it is!". True and kind, but about 8 s of reading for a child who cannot read, with no voice yet. Fix: record these lines first; show last time's sticker flying to her hand in place of the sentence.

16. **Sticker row meaning is unclear and has a collecting pull.** Eight dashed empty circles in every card, for example phone-first-a (2,6). Stickers also appear unexplained on the ring at a return arrival: phone-back-a (1,1), laptop-back-c (1,1). A heart sticker is given only for coming back (phone-back-a (2,6)). No rule is broken, but empty slots and a return sticker are close to the edge the makers drew for themselves. Fix: show only earned stickers plus at most one "next" outline; let her hold up the new sticker herself.

17. **The high point changes the picture abruptly.** phone-first-a (2,4), laptop-first-a (3,3): the peak shows another camera, warmer light, floor and pets fully visible, then jumps back to the close lilac view. In stills it looks like a cut to a different film. Fix: blend light and camera in and out. (Movement could not be judged.)

18. **Pets are cut by the screen edge on phones.** All phone arrivals, for example phone-first-a (1,5): only rabbit ears at the left edge and a slice of the green monster at the right. Fix: bring them inside the frame or leave them out of the close view.

19. **The same closing sentence every time.** "Whoa, I loved that. Come back and dance with me!" in every won ending. Correctly not used when the player did nothing. Fix: three or four variants tied to what happened.

### Handled well (keep)

- game-up-still: no fake celebration, "Thanks for playing with me!", a heart tile "You came to play", goodbye "Bye! See you next time!" and not "I loved that". Kind and true.
- game-up-leave return: "Last time we played together." No guilt, no mention of leaving.
- phone-long-b after 9 days: "I kept your stickers safe." No reproach.
- phone-rio-back: "Last time I counted 14 lifts." then "I counted 18 lifts on the beat!" Real numbers, right character everywhere, also in the silhouette.
- phone-nn-first: New Nova is the right character in every frame including the high point. No wrong character was found in any sheet.
- The promise is really kept (THE STAR is a distinct pose, film phone-back-a seconds 14 to 16).
- "Demo: pretend play" is stated on the demo card (but in very small letters).
- No countdown, no streak, no timer in any frame.

## 4. Could not judge from stills

- Sound and voice: almost all lines are silent bubbles. Warmth of voice, music, the two reused recordings, and whether mouth movement fits.
- Movement quality of all three entrances, of THE STAR, of the wave goodbye and the exit; whether the wipe feels like a flash of magic or like a cut.
- Whether "Tap for sound" works and what the child hears after tapping.
- Whether a tap during the 18 s ending skips anything (all runs had 0 taps).
- What is behind "For grown-ups": the plain summary was not in any sheet.
- What happens on screen at the moment a child leaves in the middle (only the return was shown).
- What she does and says during a game in which the player does nothing (only its ending was shown).
- Real loading time on a real phone (the filming machine had no graphics card; first word came at 4.3 to 6.4 s there, 10.8 s with slowed processor).
- The lighter version's ending (slowcpu-simple shows only the arrival, without any entrance).
- Whether the progress ring in load30-b truly stands still or moves too slowly to see in six stills.
- Readability of the laptop card at real size (judged from a reduced sheet).
