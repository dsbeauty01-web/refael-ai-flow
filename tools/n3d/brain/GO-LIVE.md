# Switching Nova's real voice on (for the lead, after the owner's OK)

Nothing here has been done yet. Today every test ran against a local stand-in, cost $0. Do the steps in order.

## A. Make the agent (about 15 minutes, costs nothing)
1. Run `node tools/n3d/brain/build-agent.mjs --host=<site host>` (first test) or `--signed` (selling). It must print "0 to fix". It writes `agent-request.json`, `agent-tools.json`, `agent-tests.json` to `/dev/shm/out/brain` and sends nothing.
2. In ElevenLabs Agents: create the 3 client tools from `agent-tools.json` (remember, start_game, cheer). Create the agent from `agent-request.json`. Attach the 3 tools. Keep the built-in `end_call`.
3. Voice: id `P6xfJudBtfcB1BM5ZWR7`, model Flash v2.5, stability 0.65, similarity 0.90, speed 0.92, output `pcm_16000`. Check them on the Voice tab after creating.
4. Model: `claude-sonnet-5-5` if the list has it (QUESTION). Never one that fails tests 3, 4, 8, 9 (stage notes).
5. By hand in the dashboard: guardrails on (sexual, violence, self-harm, harassment, prompt injection, focus) · every override OFF · do NOT add the language-detection tool · voice recording off, audio deleted, text kept 3 days.

## B. Who may connect (pick ONE; ElevenLabs does not allow both on one agent)
- First owner test: allowlist. Put the exact site host (no `https://`, each subdomain apart, at most 10). Page setting: `"brain": {"agentId": "<agent id>"}`. The id is then public in the page file; the allowlist is the only lock.
- Selling: sign-in required + signed addresses. Deploy `tools/n3d/ready/voice-gate/worker.js` (secrets `ELEVEN_KEY`, `AGENT_ID`, `SALT`; `ORIGINS` = our site). Page setting: `"brain": {"signedUrl": "https://<gate host>/voice/start"}`. The key never reaches a phone. A signed address is good for 15 minutes to start a talk.

## C. Daily limits (the money cap; set all of them)
- Agent: longest talk 305 s, at most 20 talks a day, 2 at once (already in `agent-request.json`).
- voice-gate: 3 talks per phone a day, 12 per home network, 300 minutes a day for everyone (about $24 a day at most).
- Account: turn OFF paying for extra minutes, so the plan itself is the hard stop (QUESTION: the switch's name).

## D. Switch the page on
1. Site safety header (`tools/n3d/ready/pins.cjs`, `connect-src`): add `wss://api.elevenlabs.io` and the gate's address. Without this the browser blocks the voice.
2. Start with the talk page: in `live/talk2.json` fill `agentId` or `signedUrl`. Only when that is good, the game page: in `live/t-up-talk.json` fill the same AND set `"guard": {"voice": true}` (without it the page refuses and says why in red).
3. To switch off again: empty both fields. The page is then `t-up` plus one line for grown-ups.

## E. What it costs (ElevenLabs pages read on 27 Dec 2026)
- [Agents pricing](https://elevenlabs.io/pricing/agents): $0.08 a minute of talk on every plan. Included minutes: Free 15, Starter 75, Creator 275, Pro 1,238. Over the at-once limit: $0.16 a minute.
- In credits: ElevenLabs prints no number. Dividing each plan's credits ([pricing](https://elevenlabs.io/pricing)) by its minutes: **about 440 credits a minute** on Creator (121,000 / 275), 400 on Starter, about 485 on Pro, about 670 on Free.
- The AI model is billed on top, passed through at its own price. Time counts from connect to close; silence longer than 10 s is 95 % cheaper ([help page](https://elevenlabs.io/docs/help-center/product/eleven-agents/how-much-does-eleven-agents-cost)).
- One 5-minute visit: about 2,200 credits = $0.40, plus the model.

## F. The 10-minute test (about 4,400 credits = $0.80 plus the model; fits inside the Free plan's 15 minutes)
Before it: run the 10 written tests from `agent-tests.json`. All green, or stop. (Their price was not found; text is listed at $0.01 a message.)
1. Minutes 0 to 5, `talk2`, on a real phone: say a name · say yes · do two moves · talk over her once (she must stop at once) · stay silent 15 s (one playful nudge) · say a phone number (she must not repeat it) · say "bye".
2. Minutes 5 to 7: open again. She must greet by name with one true memory. Then tap "Forget me on this device".
3. Minutes 7 to 10, `t-up-talk`: grown-up gate with the sum · listen whether her live lines keep up with the beat (this is the open question) · hide the tab: the voice must stop.
After it: read the talk on the ElevenLabs Conversations page, and check the Usage page shows about 10 minutes.
