# Nova and friends: strict review, round 3 (31 Dec 2026)

Build tested: `n42-app 2026-12-31 b7`, local http://127.0.0.1:8765/app/ and live https://refael-ai-flow.lovable.app/app/ (app.js, app.css, memory.js, sw.js byte-identical on both; live HTML pages still get the host's script and badge added).
Verdict: NOT commercially ready. 17 of 20 scores are under 8. Overall lowest is 5 (round 1: 3, round 2: 5). No app-owned fault of round 2 is left open at a level that blocks; what holds the lowest scores now is owner and game work.
Screenshots: /dev/shm/app/review/s3/. Scripts: t1, t5, t8, t10, r2, r3, r3b, r6, r7, r8 in /dev/shm/app/review/. Nothing was sent to the live service (every non-GET on live was blocked and logged). No product file edited. Stand-in stopped.

## 1. Scores (round 2 in brackets)

| Person | CLEAR | TRUST | PRETTY | FAST | SAFE | Lowest |
|---|---|---|---|---|---|---|
| Mother who would pay | 7 (6) | 6 (5) | 7 (6) | 8 (8) | 7 (6) | 6 |
| Child of 7 | 6 (6) | 7 (7) | 7 (7) | 7 (7) | 7 (6) | 6 |
| App store reviewer | 6 (6) | 6 (5) | 6 (6) | 8 (8) | 5 (5) | 5 |
| Privacy reviewer | 7 (7) | 7 (6) | 7 (6) | 8 (8) | 7 (6) | 7 |

Overall lowest: 5 (store SAFE).

Shell speed: local first paint 60 to 144 ms, home 109 to 161 ms, taps under 110 ms (Play tap to games 53 ms in the page); live home about 1.5 s; offline reload 69 ms.

## 2. Reasons for every score under 8

Sizes: A = 384x693 x2.81 touch, D = 1366x768.

**Mother CLEAR 7**: the camera is still asked twice (her yes, then the game's own text menu, A, a-14-start.png). "New Nova" and "Privacy (draft)" remain. Leaving to her mail app for the sign-up link closes the grown-up side, so she does the sum a second time (t8 output: "gate asked again after the email link"); correct for safety, a little friction.

**Mother TRUST 6**: legal pages are drafts with "[to be filled in by the owner]", no contact. Live: "Edit with Lovable" badge on the child's home (A, a-100-live-home.png). The red banner of round 2 is gone.

**Mother PRETTY 7**: home is alive and sharp (a-01-home-first.png). Still no voice; game cards are icons, the small face on every card is the same face five times and does not show the game (a-05-games-nova.png, d-05-games-nova.png); sticker rings still touch in the first column (a-41-book-filled.png); builder badge on live.

**Mother SAFE 7**: live badge is an ungated link out. The gate is a times sum, right for a small child, not for a 10 year old (the app says so). Everything else from rounds 1 and 2 is closed: hidden page and 5 idle minutes both close the grown-up side (r8 output).

**Child CLEAR 6**: unchanged. First game: text wall "Get a grown-up" (a-10-camera-ask.png). Every game: three text-only buttons (a-14-start.png), then "Next" in text. Cards do not show what the game is.

**Child TRUST 7**: the friend reacts to a tap but never speaks or greets. No star row now after a short play (a-17-after-back.png), which is kinder; nothing at all is celebrated there either.

**Child PRETTY 7**: silent friend, icon cards.

**Child FAST 7**: same path: Play, pick, (first time two grown-up screens), the game's own menu, a talk.

**Child SAFE 7**: only the live badge link out is left.

**Store CLEAR 6**: double camera question and text menus for a pre-reader.

**Store TRUST 6**: no error on the first screen any more. Still: the host's kit is in every page (muted by the app, not removed); legal drafts with blanks; TEST key in live assetlinks.json; "New Nova"; "(draft)"; version line "Version 2026-12-31 b7".

**Store PRETTY 6**: a site builder's badge on a children's screen on the live address; icon cards; no voice.

**Store SAFE 5**: ungated outbound link on child screens (badge), unchanged; host analytics kit shipped in the pages of a children's app. Both are owner items. Check current policy for both.

**Privacy CLEAR 7**: blanks remain (contact, where the servers are, retention time).

**Privacy TRUST 7**: every sentence I could test now matches (section 5). Held under 8 by: the no-tracking state is a workaround that must be re-checked after every host change (the draft says so); the frame muting is a race, not proven for a game opened in a hidden tab; "A game asks a grown-up before the camera opens" still reads oddly, since inside the app the game's camera menu faces the child.

**Privacy PRETTY 7**: clean data and account screens; draft pages plain with visible blanks.

**Privacy SAFE 7**: live in the app: 0 send attempts (shell, privacy page, game frame with taps). Open: host script still delivered; a game page opened outside the app is still tracked (1 send attempt, blocked by me); host cookie `__dpl`; two libraries from jsDelivr; strength of parental consent not settled (lawyer).

## 3. Round-2 faults: state now

| # | Round-2 fault | State |
|---|---|---|
| 1 | N1 red banner about the host script on live | Fixed (a-100-live-home.png, 0 banners) |
| 2 | Badge, host script in pages, direct game pages tracked | Not fixed (owner) |
| 3 | Legal drafts | Not fixed (owner) |
| 4 | N2 grown-up side never times out | Fixed: closes when hidden, after 5 idle minutes (open at 4.5, shut at 5.5), and on reload |
| 5 | Camera asked twice, text menu | Not fixed (needs the game teams) |
| 6 | No banner when the game page cannot be reached | Fixed (banner at 33 s; also when its files stall) |
| 7 | "New Nova", "(draft)", version line | Not fixed |
| 8 | Icon cards, sticker rings, lights at D, no voice | Partly: lights fixed at D; face badge added but it is the same on every card; rings still touch; no voice |
| 9 | N3 three grey stars | Fixed |
| 10 | Download sentence | Fixed (sentence now says the longer log is not in the file) |
| 11 | Frame muting is a race | Not fixed (stated in the draft) |
| 12 | Focus to the same h1 | Fixed (This week, Children, Play time, What is stored) |
| 13 | TEST key, package id | Not fixed (owner) |
| 14 | Local test link drops `api` | Not fixed (1 request toward live, blocked by me) |

Re-checked and still good: film forced off and Log hidden, typing hidden, owner upload key removed in a game, delete leaves only a fresh `nova.app.v1`, break for the whole device, back button closes a game, gate rests 30 s, 60 s, 2 min, keyboard and Escape, merge without error, password 8, second device, account delete, outsider refused (stand-in). Nothing was made worse.

## 4. Faults now, in order of how much a fix would raise the lowest scores

1. **OWNER.** Badge link out on child screens and host script in every page. Paid plan switch, or a host that adds nothing.
2. **OWNER.** Legal pages: contact, servers, retention, lawyer check, consent strength.
3. **GAME with APP.** Game start: second camera question and text-only menu. The game should take the grown-up's answer from the app and start at once.
4. **APP.** "New Nova" (a real name), "(draft)" in link labels, version line out of the parents' view.
5. **APP (needs recorded lines, so OWNER money).** No voice; the friend does not greet.
6. **APP.** Game cards: a picture of the move instead of the same face five times. Sticker rings a little further apart.
7. **APP with GAME.** Replace the frame muting race by a flag the game page reads itself.
8. **OWNER.** TEST key in live assetlinks.json; final package id.
9. **APP (test tool).** Keep `api` in the return address on localhost.

**Belongs to the game teams:** text-only start menu; credits line over the picture; raw mirrored camera fills half the screen; libraries from jsDelivr; film, log and owner-upload code in pages a child can open outside the app; game pages outside the app are tracked by the host.

No new app fault found in b7.

## 5. Claims check

| Claim | Found in b7 | Verdict |
|---|---|---|
| No account needed | Confirmed | True |
| Without an account nothing is sent | Local: 35 requests, same origin, 0 non-GET. Live in the app: 0 send attempts | True as tested; frame part not guaranteed |
| App has no tracking code; host script named in the draft | Matches | True |
| Camera picture not saved, not sent; film tool off | Confirmed again (key yes outside, "no" in game, 0 pieces, 0 uploads) | True as tested |
| Microphone shut, no live voice, no typing box | Confirmed | True |
| Download and delete | Delete complete; the draft now says the longer log is not in the file | True |
| Gate: rest grows, closes on leaving, when hidden, when idle | Confirmed | True |
| No game during the break | Confirmed for a second child | True |
| Account: nothing before the yes; delete removes account; rows private | Confirmed on the stand-in | True on stand-in; live not provable |
| Missing file = red banner | Game page unreachable and stalled files: banner. Games list not re-run this round | True as tested |
| Installable, opens offline | Shell reloads offline | True for the web app; package not tested |
| No dark patterns | None found | True |

## 6. Not tested

A game played to its end (2 and 3 stars, sticker moment); real camera and body; sound by ear; a real phone, install prompt, Android package; iPhone Safari (content rule and frame muting are Chrome-tested only); a real screen reader; real 200% text; the live account; a game opened while the tab is hidden; whether the host's replay ever switches on; sizes B and C beyond the first walk.

## 7. One line each

- Mother: pay? Not yet. Change: real legal pages with a contact, and the builder badge off the live address.
- Child: play again? Yes for some days. To stay: one tap into a game and a friend who talks.
- Store reviewer: approve? No. Change: no outbound badge and no host kit in the pages.
- Privacy reviewer: sign off? Not yet, one step away. Change: a host that adds nothing, and the blanks filled after a lawyer's read.

## 8. What stands between this and 8 for each person

**Mother (now 7, 6, 7, 8, 7)**
- APP: a real name for "New Nova"; drop "(draft)" from labels once the pages are final; game cards that show the game; a greeting.
- GAME: start from the grown-up's camera answer, no second question.
- OWNER: legal pages checked and filled; badge off; recorded voice lines.

**Child (now 6, 7, 7, 7, 7)**
- APP: picture cards; a friend that greets and celebrates on the after card; a picture-only "get a grown-up" screen.
- GAME: no text menu at the start (one big picture button, or none); spoken or picture cues instead of "Next" in text; a faster first moment.
- OWNER: voice lines; badge off (the last way out of the app for a child).

**Store reviewer (now 6, 6, 6, 8, 5)**
- APP: remove test words and the version line; real names.
- GAME: pre-reader start; no credits line over the game; no test tools in shipped pages.
- OWNER: badge and host script off or another host; final privacy policy and terms; real signing key and package id; data safety form answered from the final host set-up.

**Privacy reviewer (now 7, 7, 7, 8, 7)**
- APP: a quiet flag read by the game page instead of the muting race.
- GAME: serve three.js and MediaPipe from the own address; take film, log-send and owner-upload code out of the pages families get.
- OWNER: a host that adds no script and no cookie; contact, server place and retention in the policy; lawyer's answer on parental consent.
