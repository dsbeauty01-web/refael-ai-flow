# Real speech tests of the live talk (28 Dec 2026)
The stand-in (`../mock-el.cjs`) cannot prove that she hears. This does: Chromium opens the real page address, a speech recording is the microphone, the real agent answers.
**It costs ElevenLabs credits: about 400 a minute, plus the model. The agent allows 20 talks a day.**

1. Speech, free: `say.py` (Kokoro ONNX, model files from the kokoro-onnx releases) makes the phrases; `mkwav.py out.wav -30 name@6 stop@11.2 wave@21` puts them at those seconds, at that loudness (dB); `far.py` makes a voice 2 m away with room echo.
2. Real: `node real.cjs <out> <wav> size=1280x720 secs=27 local=<checkout>/public js=sA.js`. `local=` serves the files of this checkout under the real address (the allowlist is not touched); without it the published page is tested. `norender=1` = no drawing (a computer without a graphics card draws too slowly to measure time).
3. Free, against the stand-in: `mock=<checkout>` (set PLAYWRIGHT_DISABLE_FORCED_CHROMIUM_PROXIED_LOOPBACK=1).

Scenarios (js=): A hidden for a moment at the microphone question · B the same and the camera never comes back · C the phone stops the sound clock while she talks · D a silent microphone · E the socket drops · F the microphone ends · G the sound wakes only by a tap · H the sound bar.

## What was wrong on 28 Dec 2026 (conversation conv_1501...: hello said, 76 s, no user sound, no user message, no model use)
Proven faults of ours, on the old files:
1. A tapped "Hi Nova" went out as a silent background note, so she never answered it (js=sO.js, real agent). His picture shows two of them, badge "Listening", no line from her.
2. A line that could not be sent was dropped without a word, and a connection that died WITHOUT closing was never noticed.
3. The sound clock could fall asleep (B, C) and stop the microphone.
Which one silenced his microphone and his "Hi": not proven. A typed "Hi" IS answered on the old files, also with the sound asleep, so fault 3 does not explain it; and with fault 3 during the hello the badge says "Talking", his said "Listening". A connection that died without closing fits all of it (nothing arrived, abnormal close 1006). An earlier version of this file named fault 3 as the cause: that was too sure.
Now: every line (typed, tapped, spoken) is watched: 5 s without an answer = a plain message and one more try, then a button. A dead line is found in 6 to 9 s and opened again once, and his waiting line is sent again. Measured on the real service: something comes in at least every 1.3 s, a ping every 2.4 s at most.
Scenarios: O the old files with chip and typed text · P the new files, plus 3 s away · Q the line dies without closing · R she never answers.

## She answers inside the game (n7, 28 Dec 2026)
`node game-proof.cjs <out> <wav dir> local=<checkout>/public` : door -> "Call me Rafi." -> "Wave." -> the game -> "Can you hear me?" -> her answer -> one test fact -> her reaction -> closed. Two talks, about 350 to 450 credits.
`<wav dir>`: `name.wav`, `wave.wav`, `hear.wav` (`say.py` makes them for free). The speech goes in through the page's own microphone road (getUserMedia is given a stream made from the files); Chromium's fake-microphone file is not used because it starts again on every page.
Free dry run against the stand-in: `base=http://127.0.0.1:<port>/site q='&brainws=ws://127.0.0.1:<mock port>/v1/convai/conversation?agent_id=mock'`.

## A whole visit with a real voice (n13, 29 Dec 2026)
`node visit.cjs <out> <voices> game=wave cut=waitwait:kid` : live door -> name -> a line over hers -> a game, three questions while its music plays (the music also leaks into the microphone at -46 dB) -> "Play another game" -> the live door again. Three talks, about 480 to 570 credits. `mock=1` first (free). `<voices>`: tools/n3d/qa/voices.py. The game's end is set off by the script; no camera, so nothing is moved or praised.
`direct=1` = only the game (one talk), `ontop=1` = every question in the same instant as a game line, `live=1` = the published page.
Result of 7 runs (15 talks, 2,786 credits): in Wave and Freeze 19 of 19 questions answered .9 to 1.7 s after his last word (middle 1.2 s), never two voices. On the door 1.1 to 2.5 s, once 4.0 s (a one-word name).
"Wait, wait!" over her line: a clear child-like voice stops her in about 1 s and is answered (4 of 4, two voices); very quiet (-34 dB, 0 of 1) or in a breathy whisper voice (0 of 3, one of them in a silence) it is not heard. That was the voice of the first report. Agent settings were not changed (turn_eagerness eager, spelling_patience off, background_voice_detection false, soft timeout -1): there is none for how loud or clear speech must be.
Two faults heard and fixed: she explained herself aloud ("I already said it all above, so nothing more from me" after a tool; "The child asked what to do, so I answer that in six words or fewer" when a game line went out in the same instant as his first word). Not heard again in the 2 talks after the last fix; two talks are not a proof.
