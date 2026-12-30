# Live API: the camera picture changed by a service on the internet (30 Dec 2026)
**Adults only. Never with a child in the picture.** Children use the on-device moments (README.md).

Page: `public/n3d/magic-test.html` (this branch only, not linked anywhere, not published). Service: Decart, model `lucy-2.6`, SDK 0.3.0 (MIT) kept in the repo, pinned.
**15 seconds cost about $0.30** ($0.02 a second, docs.platform.decart.ai/getting-started/pricing.md). Hard stop after 15 s by the page, after 20 s by the service itself, 10 runs a day at most ($3).

## Test it together, 5 minutes, about $0.60 to $0.90
Before: Refael says "publish the test page". He makes a Decart account at platform.decart.ai himself, buys the smallest credit and copies his key. The key is never sent to Claude or typed anywhere else.
1. (1 min) Open the page on the laptop. Press "Practise ($0)": a drawn robot runs 15 s and stops. This shows the page works.
2. (1 min) Only adults in the room and in the picture. Tick both boxes, paste the key, choose the tiger, stand so that head to knees are in the picture.
3. (15 s, $0.30) Start. Raise both arms, turn, one fast move, clap once. It stops by itself.
4. (15 s, $0.30) Again as the dragon, with fast dancing.
5. (1 min) Read the box at the bottom: first picture after … s, delay … ms. Under 200 ms feels like a mirror; over 400 ms feels like a film of you. Look at the hands. Compare the credit on the Decart page before and after: does 15 s really cost $0.30?
6. Close the page (the key is gone). Delete the key on the Decart page.
Not known until then: the delay from Thailand and Israel (Decart publishes no number and no list of places), how it looks with fast full-body dancing, how long it takes to start.
Making the short pass from a browser may be refused by the service (not tried: needs a real key). Then the page stops and nothing is spent; the pass has to come from a small server function instead.

## Terms (read through a summarising tool: check the pages before any contract)
- Decart: "You must be at least 18 years of age to access or use the API." Nothing found that allows children as the person in the picture: **not cleared**. It "may use Inputs and Outputs to train and improve" its AI; inputs "are not considered confidential". docs.platform.decart.ai/resources/api-terms
- fal (the same model through fal.ai): users under 18 are **not allowed**, and we would have to make sure of it. fal.ai/legal/terms-of-service
Before any child: a written yes from Decart about under-18s, no training, a deletion time, a lawyer's look, and a parent's clear consent.

## The others
| | Your own picture live? | Character from a picture | 15 s | |
|---|---|---|---|---|
| **Decart lucy-2.6** | yes | yes | **$0.30** | 1280x720, 30 a second; pick |
| fal, same model | yes | yes | $0.30 | 18+ only |
| Decart Restyle 2 | yes, style only | not confirmed | $0.15 | |
| Reactor Vidu S2-Editing | yes | yes | rate not found | 952x544; second choice |
| Google Genie 4 | no, it makes a world | - | about $1.50 (second-hand) | wrong tool for this |
| PixVerse R1 | no, a world | - | no public price | partners only |
| Own graphics card (StreamDiffusionV2, Daydream Scope, Krea) | yes | partly | rent by the hour | Krea: about 11 pictures a second on one B200; licences of the weights not all confirmed |
Not read (the page fetch was not allowed): Decart's platform privacy policy, Google's Genie docs. Not looked at: Viggle LIVE, Runway realtime, Krea's own API.
