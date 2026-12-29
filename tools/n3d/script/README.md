# The script of 29 Dec 2026 in the games (lane n17)
Words of the owner: `../SCRIPT-wave-upgroove.md`. Up Groove: `live/upscript.js`, on with `"uppulse": {"script": {}}` (only t-up; every other page plays the older lesson in uppulse.js as before).
Page keys: `script: {stop 3.4 (s without a new lift = together), idle 8 (nothing yet = together), try 20 (nothing at all = next), down 2 (clicks upside down before "Up on the click!"), back (true/false = force the short intro in tests)}`.

## Tools (all free, no drawing)
- `node check.cjs [good|still] [WxH]` : every counted word against the top of HER lift, measured on her bones; every dot against the top of HIS lift. Exit 1 over .15 s. In test/all.cjs.
- `node rescue.cjs [WxH]` : next, again, a question, stops halfway, off the beat, statue, two parts chosen with words. In test/all.cjs.
- `node live.cjs up [max=90] [say=33:Can you hear me?]` : live voice against the stand-in, real time. `real=1` = the real agent, costs credits.
- `python3 mix.py result.json clip.mp4 out.mp4` : the sound of a robot film (qa/robots.cjs --clip) with music and clicks.
- `voice/` : lines.py (words), count.py (takes with separate, even counted words), pack.py (puts the counted words exactly one count apart, writes the mouth shapes and the marks `k` = second of a word), mix_b.py.

## Line, move, match (Up Groove; film of the good robot at 390x844, looked at picture by picture)
| Line | What she does | Match |
|---|---|---|
| Hi, I'm Nova! Today we learn the up groove. Watch! | waves hello, goes into her stance; then 8 counts, whole body, music, nobody talks | yes |
| It goes up on the beat. | keeps grooving, music low | yes |
| Five parts: knees, hips, chest, shoulders, head | that part lights up and lifts once on its own word (0 to .07 s off) | yes |
| Me first, then you. | stands, hands to herself | yes |
| Just the knees. Bend... and up! | sinks on "bend", is tall on "up" | yes |
| Up, up, up, up! | four rises, top on each word (at most .07 s off) | yes |
| Your turn! / You! / Now you! / Go! | opens her hand to him, then stands almost still; his half lights up | yes |
| Now the hips. Like a push from the floor. | sinks, pushes up on "push" | yes |
| Just the chest. Like a big breath in. | chest opens slowly on "breath in", drops softly | yes |
| Shoulders to your ears. | one slow lift, high on "ears" | yes |
| Last one, the head. A little chin up. | chin goes up on "up", small | yes (small on a phone, on purpose) |
| Pick two! / Knees and chest! ... | waits; the two buttons are gold | yes |
| Now all of it. From the knees to the head! | the lift climbs from knees to head over the words | yes |
| Music! Groove with me! | dances the recorded dance, 32 counts | yes |
| You kept the beat! / Again, or a new game? | cheers, waves | yes |

## Seeing (the page's real tracker on the drawn children, phone size)
A dot comes .06 to .08 s after the top of a lift when the lift before was seen too, .23 s for the first one. When the first lift alone is too small to be sure, both dots come together with the second lift (about one count later).
Shoulders and head: the drawn child cannot shrug for the tracker, the small lift is added by the test (qa/README.md, declared bypass). Not proven on a real person.

## The start (n18, 29 Dec 2026, replaces the first five rows of the table above on t-up)
| Line | What she does |
|---|---|
| Hi, I'm Nova! What's your name? | waves, name box and microphone button; waits 8 s |
| Nice to meet you! (his name big) / Hi again! So good to see you! / That's okay. Let's dance! | |
| Today, the up groove. Watch! | goes into her stance; 8 counts, music, nobody talks |
| Most people drop down on the beat. We go UP! | lowest point on "drop", highest on "up" (both on a click, .01 s) |
| (only when she cannot see his knees) Put the phone down and step back until I see your knees. / There you are! / Staying close? Then we use chest, shoulders, head. | one card, she waits |
| Bend your knees... and stand tall on the beat. Up! | down on "bend", top on "Up!" (.01 s) |
| Try one with me. | she does it without words, then once with "Bend... and up!", then once more without |
| That's the up! Now, just the knees. / Good, let's go on. Just the knees. | the first only after a rise the camera saw |

## Live voice
The teaching lines go to her as [SAY] notes; the slow move of a line starts when her voice really starts (about 1.4 s after the note), and his turn does not wait for it.
The counted words can not come from her: a note is answered about a second late, never on a click. The recorded voice is another voice, so it does not count for her either (two people in one mouth):
before 29 Dec evening the word UP! stood on every click in big letters and she was silent. Now the file `l_up` is there (her live voice, eleven_flash_v2_5): `l_up` (four times "up", 60/76 s apart) in her live voice in `voice-up2/`, with its line in lines.json and in the page's `say` list, is used as soon as it is there.
Tested against the stand-in only: on 29 Dec the real agent had used its 20 talks of the day.
