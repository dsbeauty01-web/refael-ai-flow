# Every line of the arrival and the ending (MAGIC, lane n40)

Made by `tools/n3d/arrive/lines.py` from `public/n3d/live/arrive/lines.json`. Do not edit by hand.

A stand-in is silent: the words stand in the bubble for the time a voice would need and the mouth moves. To drop a recording in: save it as `public/n3d/live/arrive/voice/<nova|rio>/<id>.mp3`, and in lines.json add it under `"rec": {"<nova|rio>": {"<id>": {"t": the exact words, "d": seconds, "m": mouth cues}}}` (`tools/n3d/arrive/voice_rio.py` does all of it for the free voice of Rio and shows how cues are made).
One credit = one character (ElevenLabs counts characters; the exact price depends on the plan and the model, so only characters are given here). Lines with a number ("I counted 14 lifts") need one recording per number, or a voice that says the number live.

## Nova (old and New Nova share her voice)

- lines in all: 440 · already recorded and reused: 3 · stand-ins: 437
- stand-ins without a number: 29 lines, **970 characters**
- stand-ins with a number (every number its own recording): 408 lines, 11548 characters
- everything: **12518 characters**

| Id | Words | Characters | Sound today |
|---|---|---|---|
| a_first | Hi! I'm Nova. Come and dance with me! | 37 | recorded, reused: live/voice/hello2.mp3 |
| a_almost | I'm almost ready. Wait till you see this! | 41 | STAND-IN (silent bubble) |
| a_back | Hi again! So good to see you! | 29 | recorded, reused: live/voice-fe/n_back.mp3 |
| a_long | I kept your stickers safe. | 26 | STAND-IN (silent bubble) |
| a_kept_move | I promised you a secret move. Here it is! | 41 | STAND-IN (silent bubble) |
| a_kept_spot | Your sticker spot is waiting. Today we fill it! | 47 | STAND-IN (silent bubble) |
| b_new | That is new since last time! | 28 | STAND-IN (silent bubble) |
| b_next_move | Next time I show you my secret move. | 36 | STAND-IN (silent bubble) |
| b_next_move2 | Next time I show you a new secret move. | 39 | STAND-IN (silent bubble) |
| b_next_spot | One sticker spot is still empty. Next time! | 43 | STAND-IN (silent bubble) |
| b_next_pal | Pom wants to dance with you again. | 34 | STAND-IN (silent bubble) |
| b_bye | Bye! See you next time! | 23 | STAND-IN (silent bubble) |
| b_bye_win | Whoa, I loved that. Come back and dance with me! | 48 | recorded, reused: live/voice/end.mp3 |
| b_cap | That was a lot of dancing. Time for a rest. Bye! | 48 | STAND-IN (silent bubble) |
| b_true_wave_part_wrist | You got the wrist wave! | 23 | STAND-IN (silent bubble) |
| b_true_wave_part_elbow | You got the elbow wave! | 23 | STAND-IN (silent bubble) |
| b_true_wave_part_shoulder | You got the shoulder wave! | 26 | STAND-IN (silent bubble) |
| a_last_wave_part_wrist | Last time you got the wrist wave. | 33 | STAND-IN (silent bubble) |
| a_last_wave_part_elbow | Last time you got the elbow wave. | 33 | STAND-IN (silent bubble) |
| a_last_wave_part_shoulder | Last time you got the shoulder wave. | 36 | STAND-IN (silent bubble) |
| b_true_wave_all | You got the whole arm wave! | 27 | STAND-IN (silent bubble) |
| a_last_wave_all | Last time you got the whole arm wave. | 37 | STAND-IN (silent bubble) |
| b_true_wave_sent | You sent the wave back to me! | 29 | STAND-IN (silent bubble) |
| a_last_wave_sent | Last time you sent the wave back to me. | 39 | STAND-IN (silent bubble) |
| b_true_up_lifts_<n> | I counted 2 lifts on the beat! (and every number: 98 lines) | 3030 | STAND-IN (silent bubble) |
| a_last_up_lifts_<n> | Last time I counted 2 lifts. (and every number: 98 lines) | 2834 | STAND-IN (silent bubble) |
| b_true_up_row_<n> | 4 lifts in a row! (and every number: 96 lines) | 1722 | STAND-IN (silent bubble) |
| a_last_up_row_<n> | Last time you did 4 lifts in a row. (and every number: 96 lines) | 3450 | STAND-IN (silent bubble) |
| b_true_energy_lv_<n> | You filled 2 energy levels! (and every number: 2 lines) | 54 | STAND-IN (silent bubble) |
| a_last_energy_lv_<n> | Last time you filled 2 energy levels. (and every number: 2 lines) | 74 | STAND-IN (silent bubble) |
| b_true_energy_one | You filled an energy level! | 27 | STAND-IN (silent bubble) |
| a_last_energy_one | Last time you filled an energy level. | 37 | STAND-IN (silent bubble) |
| b_true_energy_all | You filled the whole room with energy! | 38 | STAND-IN (silent bubble) |
| a_last_energy_all | Last time you filled the whole room with energy. | 48 | STAND-IN (silent bubble) |
| b_true_freeze_n_<n> | You held 2 freezes! (and every number: 8 lines) | 152 | STAND-IN (silent bubble) |
| a_last_freeze_n_<n> | Last time you held 2 freezes. (and every number: 8 lines) | 232 | STAND-IN (silent bubble) |
| b_true_freeze_one | You held your freeze! | 21 | STAND-IN (silent bubble) |
| a_last_freeze_one | Last time you held your freeze. | 31 | STAND-IN (silent bubble) |
| b_true_played | Thanks for playing with me! | 27 | STAND-IN (silent bubble) |
| a_last_played | Last time we played together. | 29 | STAND-IN (silent bubble) |

## Rio

- lines in all: 441 · already recorded and reused: 33 · stand-ins: 408
- stand-ins without a number: 0 lines, **0 characters**
- stand-ins with a number (every number its own recording): 408 lines, 11548 characters
- everything: **11548 characters**

| Id | Words | Characters | Sound today |
|---|---|---|---|
| a_first | Hi, I'm Rio! | 12 | recorded, reused: live/rio/voice/hi.mp3 |
| a_first2 | Come and dance with me! | 23 | recorded in the free voice: live/arrive/voice/rio/a_first2.mp3 |
| a_almost | I'm almost ready. Wait till you see this! | 41 | recorded in the free voice: live/arrive/voice/rio/a_almost.mp3 |
| a_back | Hey, you're back! | 17 | recorded, reused: live/rio/voice/back.mp3 |
| a_long | I kept your stickers safe. | 26 | recorded in the free voice: live/arrive/voice/rio/a_long.mp3 |
| a_kept_move | I promised you a secret move. Here it is! | 41 | recorded in the free voice: live/arrive/voice/rio/a_kept_move.mp3 |
| a_kept_spot | Your sticker spot is waiting. Today we fill it! | 47 | recorded in the free voice: live/arrive/voice/rio/a_kept_spot.mp3 |
| b_new | That is new since last time! | 28 | recorded in the free voice: live/arrive/voice/rio/b_new.mp3 |
| b_next_move | Next time I show you my secret move. | 36 | recorded in the free voice: live/arrive/voice/rio/b_next_move.mp3 |
| b_next_move2 | Next time I show you a new secret move. | 39 | recorded in the free voice: live/arrive/voice/rio/b_next_move2.mp3 |
| b_next_spot | One sticker spot is still empty. Next time! | 43 | recorded in the free voice: live/arrive/voice/rio/b_next_spot.mp3 |
| b_next_pal | Pom wants to dance with you again. | 34 | recorded in the free voice: live/arrive/voice/rio/b_next_pal.mp3 |
| b_bye | Bye! See you next time! | 23 | recorded in the free voice: live/arrive/voice/rio/b_bye.mp3 |
| b_bye_win | Bye! See you next time! | 23 | recorded in the free voice: live/arrive/voice/rio/b_bye_win.mp3 |
| b_cap | That was a lot of dancing. Time for a rest. Bye! | 48 | recorded in the free voice: live/arrive/voice/rio/b_cap.mp3 |
| b_true_wave_part_wrist | You got the wrist wave! | 23 | recorded in the free voice: live/arrive/voice/rio/b_true_wave_part_wrist.mp3 |
| b_true_wave_part_elbow | You got the elbow wave! | 23 | recorded in the free voice: live/arrive/voice/rio/b_true_wave_part_elbow.mp3 |
| b_true_wave_part_shoulder | You got the shoulder wave! | 26 | recorded in the free voice: live/arrive/voice/rio/b_true_wave_part_shoulder.mp3 |
| a_last_wave_part_wrist | Last time you got the wrist wave. | 33 | recorded in the free voice: live/arrive/voice/rio/a_last_wave_part_wrist.mp3 |
| a_last_wave_part_elbow | Last time you got the elbow wave. | 33 | recorded in the free voice: live/arrive/voice/rio/a_last_wave_part_elbow.mp3 |
| a_last_wave_part_shoulder | Last time you got the shoulder wave. | 36 | recorded in the free voice: live/arrive/voice/rio/a_last_wave_part_shoulder.mp3 |
| b_true_wave_all | You got the whole arm wave! | 27 | recorded in the free voice: live/arrive/voice/rio/b_true_wave_all.mp3 |
| a_last_wave_all | Last time you got the whole arm wave. | 37 | recorded in the free voice: live/arrive/voice/rio/a_last_wave_all.mp3 |
| b_true_wave_sent | You sent the wave back to me! | 29 | recorded in the free voice: live/arrive/voice/rio/b_true_wave_sent.mp3 |
| a_last_wave_sent | Last time you sent the wave back to me. | 39 | recorded in the free voice: live/arrive/voice/rio/a_last_wave_sent.mp3 |
| b_true_up_lifts_<n> | I counted 2 lifts on the beat! (and every number: 98 lines) | 3030 | STAND-IN (silent bubble) |
| a_last_up_lifts_<n> | Last time I counted 2 lifts. (and every number: 98 lines) | 2834 | STAND-IN (silent bubble) |
| b_true_up_row_<n> | 4 lifts in a row! (and every number: 96 lines) | 1722 | STAND-IN (silent bubble) |
| a_last_up_row_<n> | Last time you did 4 lifts in a row. (and every number: 96 lines) | 3450 | STAND-IN (silent bubble) |
| b_true_energy_lv_<n> | You filled 2 energy levels! (and every number: 2 lines) | 54 | STAND-IN (silent bubble) |
| a_last_energy_lv_<n> | Last time you filled 2 energy levels. (and every number: 2 lines) | 74 | STAND-IN (silent bubble) |
| b_true_energy_one | You filled an energy level! | 27 | recorded in the free voice: live/arrive/voice/rio/b_true_energy_one.mp3 |
| a_last_energy_one | Last time you filled an energy level. | 37 | recorded in the free voice: live/arrive/voice/rio/a_last_energy_one.mp3 |
| b_true_energy_all | You filled the whole room with energy! | 38 | recorded in the free voice: live/arrive/voice/rio/b_true_energy_all.mp3 |
| a_last_energy_all | Last time you filled the whole room with energy. | 48 | recorded in the free voice: live/arrive/voice/rio/a_last_energy_all.mp3 |
| b_true_freeze_n_<n> | You held 2 freezes! (and every number: 8 lines) | 152 | STAND-IN (silent bubble) |
| a_last_freeze_n_<n> | Last time you held 2 freezes. (and every number: 8 lines) | 232 | STAND-IN (silent bubble) |
| b_true_freeze_one | You held your freeze! | 21 | recorded in the free voice: live/arrive/voice/rio/b_true_freeze_one.mp3 |
| a_last_freeze_one | Last time you held your freeze. | 31 | recorded in the free voice: live/arrive/voice/rio/a_last_freeze_one.mp3 |
| b_true_played | Thanks for playing with me! | 27 | recorded in the free voice: live/arrive/voice/rio/b_true_played.mp3 |
| a_last_played | Last time we played together. | 29 | recorded in the free voice: live/arrive/voice/rio/a_last_played.mp3 |

## Not her voice (plain words on the screen, no recording needed)

- "Still coming. Tap the sparks while we wait!"
- "Nova can't come right now. Ask a grown-up to try again." (Rio pages: "Rio can't come right now...")
- "Tap for sound" · "Again" · "All games" · "For grown-ups" · "Next time: my secret move" · the names of the secret moves: THE STAR, THE DISCO, THE SKY REACH, THE CROSS, THE ROLL
