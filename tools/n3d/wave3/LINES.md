# The new lines of WAVE 3

RECORDED on 31 Dec 2026 (lane n37), 341 ElevenLabs credits: one take of all 16 lines (250.5) and a second one of three lines that were too flat (tog, last, play: 90.5). The counter of the account stood at 277,604 before and 278,238 after (634 more; the speech tool charged this job 341, what the rest is for is not known: other jobs use the same account). Her LIVE voice, made the same way as the l_ files (voice of her live agent, eleven_flash_v2_5, one line a paragraph), so that the game has one voice from the first word to the last. Cut and evened by `voice-pack.py`.

| File name | Exact words | Characters | Where | State |
|---|---|---|---|---|
| hi.mp3 | Hi! | 3 | hello, when the live voice is off (the live voice says "Hi Rafi!" itself) | recorded |
| today.mp3 | Today we learn the arm wave. It looks so pretty, and it's fun to dance! | 71 | hello, she waves while she says it | recorded |
| parts.mp3 | It has three parts: wrist, elbow, shoulder. | 43 | hello, each joint moves exactly on its word | recorded |
| place.mp3 | Put the phone a few steps away, so I can see you. | 49 | place | recorded |
| wrist.mp3 | Let's focus on the wrist. Let me show you. | 42 | wrist | recorded |
| tog.mp3 | Now together! | 13 | wrist, elbow, shoulder, all three | recorded |
| elbow.mp3 | Now the elbow. Watch! | 21 | elbow | recorded |
| shoulder.mp3 | And the shoulder. Up to your ear! | 33 | shoulder | recorded |
| all.mp3 | Now all three, one by one. | 26 | all three | recorded |
| play.mp3 | Now let's play! Come stand next to me. | 38 | the game begins | recorded |
| how.mp3 | I send the light. You wave it back! | 35 | the game, what to do | recorded |
| last.mp3 | Last one. Big, together! | 24 | the last wave | recorded |
| h_hand.mp3 | Start with your hand. | 21 | help | recorded |
| h_elbow.mp3 | Lift your elbow. | 16 | help | recorded |
| h_shoulder.mp3 | Lift your shoulder. | 19 | help | recorded |
| h_arm.mp3 | Show me your arm. | 17 | help | recorded |

**Total: 16 lines, 471 characters. Still without a voice: 0 characters.**

Price through the ElevenLabs connector with eleven_flash_v2_5: about half a credit a character, 250 for one take of everything.

A new take: cut it with `voice-pack.py BATCH.mp3 BATCH.json FOLDER [line ...]` (or save files under the names above in one folder), then run `python3 tools/n3d/wave3/lines.py put FOLDER`. Lengths and word times are written by the script. No code changes.

## Recordings she already has and that are used here (0 credits)

| Used as | Words | File |
|---|---|---|
| there | There you are! | voice-wave2/l_n_there.mp3 |
| here | Okay, we play right here! | voice-wave2/l_n_here.mp3 |
| nobody | I can't see you. Step into the picture! | voice-wave2/l_u_sNobody.mp3 |
| try | Try one with me! | voice-wave2/l_v_try.mp3 |
| got | I caught it! | voice-wave2/l_c_got.mp3 |
| back | Send it back! | voice-wave2/l_c_send.mp3 |
| mine | My turn! | voice-wave2/l_c_mine.mp3 |
| f1 | There it is! | voice-wave2/l_f_1.mp3 |
| f2 | I saw that one! | voice-wave2/l_f_2.mp3 |
| f3 | Just like that! | voice-wave2/l_f_3.mp3 |
| f4 | Ha! You did it! | voice-wave2/l_f_4.mp3 |
| f5 | That one counts! | voice-wave2/l_f_5.mp3 |
| end_w | You made a wave! | voice-wave2/l_v_end.mp3 |
| end_t | You kept trying! I love that. | voice-try/l_t_endMany.mp3 |
| again | Again, or a new game? | voice-wave2/l_s_again.mp3 |
