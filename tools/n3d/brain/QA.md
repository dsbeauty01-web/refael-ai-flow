# QA: Nova's live brain (checker pass, 27 Dec 2026, evening)

Checked by a second agent that did not build it. Everything ran against the local stand-in (`mock-el.cjs`). No ElevenLabs call, $0.

## Verdict
**Ready for the first paid test on the talk page (`talk2`). Not ready to sell on a game page.**
The page side works and is safe: 58 of 58 checks pass in 13 short runs (no run needed a second try), and `t-up-talk` without an address is `t-up` plus one line (14 of 14, 0 pixels differ). What nobody knows yet is everything the real service decides: her real voice, the real delay, whether the model obeys the prompt. On a beat game that delay is the open risk.

## What I measured myself (stills read at 390x844)
| Asked | Result | Proof |
|---|---|---|
| Mouth moves through the whole sentence | Yes. Open in 8 of 8 eighths of a 5.26 s sentence sent in 9 chunks; shut after it; 0 gaps | run `talk`; stills 02, 03 |
| Timings offset per chunk | Yes. Own check outside the browser: 51 of 51 mouth cues land at the same time as for the unchunked sentence; last cue at 5.08 s. With the offsets ignored the last cue would be at 0.59 s | `lettersToCues`, node |
| Interruption stops sound and mouth within 300 ms | Yes. Sound silent 150 ms and mouth shut 218 ms after the child starts (109 ms of that is the stand-in service). Page alone: cut 1 ms, silent 41 ms, mouth shut 109 ms after the event | run `barge`; still 04 |
| The same when the event has no id | Yes, after a fix (below) | run `tupcap` |
| Memory written, read back, "forget me" | Yes. Second visit sends name, visit 2, best moments; she says "Yo, Maya! You came back! Last time ..."; the button wipes it | runs `visit`, `second`; still 09 |
| Game events = contextual updates, plain facts | Yes ("4 clean knee lifts in a row."). A miss never makes her speak | run `visit` |
| Badge states | All four seen: Watching, Listening, Thinking, Talking | stills 03, 04, 05, 07 |
| Fallback banner when the service is down | Yes, red, with the reason; recorded lines carry on | run `down`, `second`; stills 10, 11 |
| One voice at a time | Yes. Loudspeaker stays under 0.004 when a recorded line starts during live voice; her own line waits for a recorded one to end | runs `visit`, `game`, `tupyes` |
| Time caps and nudges | Yes. Nudge, nudge, kind goodbye; hard cap ends the visit even when the service is dead | runs `caps`, `cap` |
| Declined grown-up gate = microphone never opened | Yes, on both gates: 0 microphone calls, 0 sockets, nothing of the brain kept on the phone | runs `down`, `tupno`; stills 12, 14, 15 |

## Code read for unsafe things
- Keys in the page: none. The agent id is public only in allowlist mode (by ElevenLabs' design); signed addresses hide it.
- Reconnects: there are none. A drop means red banner and recorded lines. No loop can run up a bill.
- Sound leaks: the microphone track is stopped on every way out (checked `ended` after hidden page and after the cap); sound nodes are freed; sound sent while the page is hidden: 0 chunks.

## Defects found and fixed
1. **A game page with the brain but no address was not the game page.** Red banner, badge, Bye button, a visit written to memory, and a 5-minute timer that would have thrown the start screen over a running 15-minute game. Now the add-on stays out completely (one line for grown-ups).
2. **Two grown-up gates in a row** (the brain's plain yes button, then the guard's sum). Now the guard's gate is the one gate; and if the page's grown-up screen still says "the microphone is off", live voice refuses to start.
3. **Hidden page or break: the guard let the microphone go but the talk stayed open** (deaf Nova, open paid line). Now the talk ends at once.
4. **On a game page the time cap and the quiet goodbye talked over the game and opened the start screen.** Now live voice ends quietly after her current line and the recorded lines take over.
5. **After the game finished the line stayed open** until the cap. Now: one goodbye, then closed.
6. **Memory was written before a grown-up said yes** (visit count, best moments). Now only once live voice is really on.
7. **"Forget me" kept the grown-up's yes.** Now it wipes that too.
8. **The signed-address server could send the microphone anywhere.** Now only an `elevenlabs.io` address is accepted; the request has a time limit and fits the ready lane's `voice-gate` (tested: POST with a random number of the day; "enough for today" gives a calm line).
9. **Barge-in trusted one field** (`event_id`). The official client (1.45.0) reads it too, but one docs page shows only `reason`. Without an id, all sound heard so far now counts as old.
10. **The page json could make a visit longer than 5 minutes.** Now it can only make it shorter.
11. **A game line kept silent that she could not say in time vanished.** Now its words go on the screen.
12. **Prompt** (v2): "Ooh" was used 8 times (prompt, agent tests, stand-in) and is not on the owner's list (now "Ohh") · "Wanna do another?" after every move fought "do not ask" and was a trailing question · wrap-up questions banned by name with what to do instead · praise for what the child "is" banned with its replacement · `[SAY]` can no longer carry a banned word · examples now cover nothing-seen and goodbye, every one counted · the last section restates persona and all guardrails. `build-agent.mjs` checks these (18 of 18).

## Still weak (plainly)
- **No real call was ever made.** Voice, delay (ElevenLabs is measured near 1.4 s), turn-taking with a real child, and prompt obedience are untested. The 10 written agent tests have not run.
- **Game page with live voice and the beat.** The game's lines reach her as notes, so they come late, and a late one is shown as words instead of spoken (1 of 2 in the stand-in run). The recorded hello and her live hello can both want to play. This needs the engine (below) and a real listen. Keep `t-up-talk` off until then.
- The site's safety header blocks the voice socket until `connect-src` is extended (GO-LIVE step D1). Under that header the microphone falls back to the browser's older sound path; that path was not tested.
- When the `voice-gate` says "enough for today", the guard add-on (another lane's file) also shows a red "file is missing" banner.
- The letters-to-mouth table is a guess; with the real voice the mouth may look off on some words.
- No real phone: iPhone sound mode with the microphone open, Bluetooth delay, echo.
- On `talk2` (no guard add-on) the grown-up check is a plain yes button.
- Memory sits in the browser: brothers and sisters on one phone share one name.
- Fields marked QUESTION in `agent.json` (model name, ignore terms, timeouts) were not tried against the live API.

## ENGINE-NEEDS (not done: engine.js is not mine to edit)
1. Let an add-on hold the show at `start` until it is ready (today the show begins while the voice connects).
2. Ask add-ons BEFORE a recorded line starts to sound (today the brain stops the sound right after it starts).
3. A mark on beat-timed lines, so those stay recorded and only free talk is live.
