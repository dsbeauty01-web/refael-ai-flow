# Nova's live brain (voice, personality, memory) — 2026-12-27

She talks with the child in real time, reacts to what the child just did, and remembers the child next time.
Today it costs $0: the voice service is played by a local stand-in. The real voice waits for Refael's OK.

## Files
| File | What it is |
|---|---|
| `public/n3d/live/mods/brain.js` | the add-on: socket to ElevenLabs Agents, microphone, gap-free sound, lips from letter timings, barge-in, badge, game facts, tools, caps, memory, fallback |
| `public/n3d/live/talk2.json` | page `live.html?c=talk2`: the new girl, `"mods": ["brain"]`. No agent id yet, so it shows the red banner and uses recorded lines |
| `PROMPT-nova.md` | her system prompt |
| `agent.json` | voice, turn-taking, first message, 3 client tools, variables, 10 tests with pass conditions, and why each value |
| `build-agent.mjs` | makes the final requests and checks prompt, agent, page and mock agree. Sends nothing |
| `mock-el.cjs` | the stand-in voice service (same messages, sound and letter timings made by code) |
| `public/n3d/live/t-up-talk.json` | page `play.html?c=t-up-talk` = `t-up` + the brain. No address in it yet, so it is `t-up` plus one line for grown-ups |
| `test.cjs` | the Playwright proof: 13 short runs, 58 checks, stills at 390x844. A run that the shared test computer breaks is tried again (up to 3 times) and every try is logged |
| `same.cjs` | proof that `t-up-talk` without an address is `t-up` plus one line (same pictures, same lines, nothing opened, nothing kept) |
| `door.cjs` | the proof of the live door conversation on `home-talk` against the stand-in: off as shipped, name / interruption / pick by voice, silence, typed name and tapped game |
| `GO-LIVE.md` | the steps to switch the real voice on, what it costs, the 10-minute test |
| `QA.md` | the checker's verdict (27 Dec 2026, evening) |

## The door conversation (added 27 Dec 2026, night; mock only)
`play.html?c=home-talk` = the door page with the brain as its live voice (`"brain": {"page": "door"}`), shipped with an empty address = OFF. Live: the agent asks the name, waits, reacts, offers the games, waits, and calls `set_name {name}` / `pick_game {game}`; the page checks each call (a name must have been said; a pick needs the child to have said something after the name; unknown games are refused) and then fires the same `name` / `pick` events the buttons fire. A typed name or a tapped game goes to her as a `[DOOR]` note. Every finished sentence of the child is fired as `heard {text, final}` and shown as text; her own words as `told {text}`. Typed chat text goes in as the child's turn (`user_message`). Silence: her nudges invite again (1, 2, 3), then live voice ends and the recorded door carries on waiting. She never picks. Proof: `door.cjs` (4 runs, 30 checks). **Adults only, see GO-LIVE.md.**

## Run it ($0)
```
NODE_PATH=/opt/npm-tools/node_modules PORT=8992 MOCK=18992 node tools/n3d/brain/test.cjs   # all; or some of: talk barge visit second caps cap down mic game auto tupno tupyes tupcap
NODE_PATH=/opt/npm-tools/node_modules PORT=8992 node tools/n3d/brain/same.cjs              # t-up against t-up-talk
node tools/n3d/brain/test.cjs --merge                                                   # joins single runs into test-log.txt + test-result.json
node tools/n3d/brain/build-agent.mjs --host=<site host>                                 # or --signed
node tools/n3d/brain/mock-el.cjs 18982   # then open live.html?c=talk2&brainws=ws://127.0.0.1:18982/v1/convai/conversation?agent_id=mock
```
`brainws` works only on localhost. `&brainlog=1` prints her log (`[VOICE]`, `[SCRIPT]`, `[MEM]`). Debug handle: `window.__brain`.

## Switch on the real voice (after Refael's OK)
1. `build-agent.mjs`, create the 3 client tools and the agent from the output, attach the tools, set the guardrails by hand (list in `agent.json`).
2. Run the 10 tests on the agent. All green, then one 5-minute talk by Refael.
3. In the page json: `"brain": {"agentId": "<id>"}` (first test, with the site host on the agent's allowlist) or `"brain": {"signedUrl": "/our/address"}` (for selling; the key stays on our server).

Page settings (`"brain": {...}`): `agentId` · `signedUrl` · `consent` (grown-up check, default on) · `cue` (she may react aloud to game facts, default on) · `caps` {session 300, silence 15, nudges 3, bye 280, hidden 20} · `gap` 6 s between in-game reactions · `shotTalk` / `shotWide` · `fallback` {hi, back, bye, lift, win, step}: recorded lines for when live voice is off.

## How it behaves
- **One boss.** ElevenLabs owns turn-taking. The page never cuts her; it only obeys the service's `interruption` (then sound fades in 30 ms and the mouth is released).
- **Facts, not scripts.** Every game event becomes a plain fact sent as a `contextual_update` (never interrupts, starts no reply). A fact worth a line (first clean lift, 4 or 8 clean in a row, streak 3/5/10, step done, win, a seen move) also waits in ONE queue and goes out as `[GAME] <fact>` only when she is silent, the child is not speaking and 6 s passed since her last line. A miss never makes her speak. Older than 5 s = dropped.
- **Lips.** Each chunk's letters are placed at that chunk's own start on the audio clock, and the mouth is re-read from the audio clock on every picture. No letters in a chunk = mouth from loudness.
- **One voice.** The recorded lines are a different voice (Kokoro). While live voice is on they are kept silent and their words go to her as `[SAY]`. Live voice off = recorded lines as always.
- **Memory.** `localStorage["nova.brain.v1"]`: first name, visits, best moments (max 5, only real game facts), last game, favourite move. Nothing else. A name is saved only if the child's own words contained it. It is written only once live voice was really on in that visit. "Forget me on this device" wipes it, the grown-up's yes and the phone number of the day.
- **On a game page** (`t-up-talk`). No address = the add-on stays out completely: one line for grown-ups on the start screen, nothing else (`same.cjs`). With an address: the guard add-on's grown-up gate (the sum) is the one gate, and the page json must also say `"guard": {"voice": true}` or live voice refuses in red. The game's recorded lines are kept silent and go to her as `[SAY]`; a line she could not say in time is shown as words. Live voice ends by itself at the time cap, after 3 unanswered nudges, when the page is hidden or a break starts (no goodbye over the game; the recorded lines take over), and with one goodbye when the game is finished. No Bye button there.
- **Where the voice may go.** Only to an `elevenlabs.io` address (or this computer in tests). A signed-address server that answers anything else is refused. An address ending in `/voice/start` is asked with POST and a random phone number of the day (the ready lane's `voice-gate`); "too many today" and "switched off" give a calm line, not a red one.
- **Safety.** Grown-up check before the microphone. 15 s silence = nudge, 3 nudges = goodbye, 5 min hard cap (on a timer, not on drawn pictures). Page hidden = microphone stops at once, visit closes after 20 s. Any failure = red banner + recorded lines.

## The protocol, checked on 2026-12-27
`wss://api.elevenlabs.io/v1/convai/conversation?agent_id=…` (sub-protocol `convai`) or a signed URL from `GET /v1/convai/conversation/get-signed-url` (key in `xi-api-key`, valid 15 min). Page sends: `conversation_initiation_client_data` {dynamic_variables}, `{user_audio_chunk}`, `pong`, `contextual_update`, `user_message`, `user_activity`, `client_tool_result`. Service sends: `conversation_initiation_metadata` (sound formats), `audio` {audio_base_64, event_id, alignment {chars, char_start_times_ms, char_durations_ms}}, `interruption` {event_id}, `ping`, `user_transcript`, `agent_response`, `client_tool_call`, `vad_score`. Sound older than the last `interruption` id is dropped. A missing dynamic variable is an error, so the page always sends all eight. Allowlist: up to 10 exact host names; one method per agent.
Sources: [WebSocket guide](https://elevenlabs.io/docs/eleven-agents/libraries/web-sockets.md) · [API reference](https://elevenlabs.io/docs/eleven-agents/api-reference/eleven-agents/websocket) · [client events](https://elevenlabs.io/docs/eleven-agents/customization/events/client-events.md) · [client-to-server events](https://elevenlabs.io/docs/eleven-agents/customization/events/client-to-server-events.md) · [authentication](https://elevenlabs.io/docs/eleven-agents/customization/authentication.md) · [dynamic variables](https://elevenlabs.io/docs/eleven-agents/customization/personalization/dynamic-variables.md) · [client tools](https://elevenlabs.io/docs/eleven-agents/customization/tools/client-tools.md) · npm `@elevenlabs/types` 0.34.0, `@elevenlabs/client` 1.45.0, `@elevenlabs/elevenlabs-js` 2.86.0.

## What live talk costs
- [Agents pricing](https://elevenlabs.io/pricing/agents): **$0.08 a minute** on every plan; plans include minutes (Free 15, Starter $6 = 75, Creator $22 = 275, Pro $99 = 1,238). Over the plan's parallel-call limit: $0.16 a minute.
- In credits (my division of each plan's credits by its minutes; ElevenLabs prints no such number): **about 440 credits a minute on Creator** (121,000 / 275), 400 on Starter, about 485 on Pro.
- One 5-minute visit: about 2,200 credits = $0.40, **plus the LLM**, billed apart at its provider's price ([help page](https://elevenlabs.io/docs/help-center/product/eleven-agents/how-much-does-eleven-agents-cost)). Time counts from connect to close; silence over 10 s costs 5 %.
- Creator = about 55 five-minute visits a month. One 5-minute owner talk fits in the Free plan's 15 minutes. What the 10 written tests cost was not checked.

## Not tested, say it plainly
- No real ElevenLabs call was made: her real voice, the real delay (ElevenLabs measured p50 about 1.4 s), the real barge-in detection time, and whether the model obeys the prompt are all untested.
- Not tried on a real phone (iPhone audio mode with the microphone open, Bluetooth delay, echo of her own voice).
- With a beat-timed game (up groove, wave) the game's recorded lines become `[SAY]` notes; whether a live voice with about 1.4 s delay fits the beat is untested, and the engine starts the show before the voice is ready (see ENGINE-NEEDS in the lane report).
- The grown-up check is a plain yes button, not verified parental consent.
