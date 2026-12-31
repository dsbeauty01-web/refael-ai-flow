# Nova and friends: strict review, round 2 (31 Dec 2026)

Build tested: `n42-app 2026-12-31 b6`, local http://127.0.0.1:8765/app/ and live https://refael-ai-flow.lovable.app/app/ (app files byte-identical on both; live HTML pages still get the host's script and badge added).
Verdict: NOT commercially ready. 17 of 20 scores are under 8 (only mother FAST, store FAST and privacy FAST reach 8). Overall lowest is 5 (round 1: 3).
Screenshots: /dev/shm/app/review/s2/. Scripts: t1, t5, t8, t10 (updated), r2, r3, r3b, r6, r7 in /dev/shm/app/review/. Nothing was sent to the live service (every non-GET on live was blocked and logged). No product file edited. Stand-in stopped.

## 1. Scores (round 1 in brackets)

| Person | CLEAR | TRUST | PRETTY | FAST | SAFE | Lowest |
|---|---|---|---|---|---|---|
| Mother who would pay | 6 (6) | 5 (4) | 6 (6) | 8 (8) | 6 (4) | 5 |
| Child of 7 | 6 (5) | 7 (6) | 7 (6) | 7 (7) | 6 (4) | 6 |
| App store reviewer | 6 (6) | 5 (3) | 6 (6) | 8 (8) | 5 (3) | 5 |
| Privacy reviewer | 7 (6) | 6 (3) | 6 (6) | 8 (8) | 6 (3) | 6 |

Overall lowest: 5 (mother TRUST, store TRUST, store SAFE).

Shell speed: local first paint 72 to 104 ms, home 125 to 166 ms, taps 27 to 131 ms (Play tap to games 50 ms measured in the page); live first paint 320 ms, home 1503 ms; offline reload 63 ms.

## 2. Reasons for every score under 8

Sizes: A = 384x693 x2.81 touch, D = 1366x768.

**Mother CLEAR 6**
- Live, A: a red banner on the home screen at every start: "For a grown-up: a file did not load (events.1aaeb38f4bee2c20.js). Check the internet and open the app again." It lies over the Grown-ups button and cannot be closed (a-100-live-home.png). New in b6, see fault N1.
- The camera is still asked twice: her yes (a-11-camera-grown.png), then the game's own text menu (a-14-start.png).
- "New Nova", "Privacy (draft)" remain.

**Mother TRUST 5**
- The same red banner on live is the first thing she sees.
- Legal pages are still drafts with "[to be filled in by the owner]" and no contact.
- "Edit with Lovable" badge still on the child's home on live (a-100-live-home.png).
- Better: no Log button, no error in the account flow, gate asks every time.

**Mother PRETTY 6**
- Local A is now a 7: the friend breathes, the ring glows, a tap makes a wiggle with two tones, pictures are sharp, lights sit above the buttons (a-01-home-first.png, a-40-home-2kids.png).
- Pulled down by: the red banner on live; game cards still abstract icons; sticker rings still touch each other (a-41-book-filled.png); at D the lights are cut by the top edge (d-01-home-first.png); no voice.

**Mother SAFE 6**
- Live: a child can still tap the badge and leave to an outside site in a new tab.
- The grown-up side has no time-out. If she leaves the phone on a grown-up page, or the app goes to the background there, it is still open when the child picks it up; a reload keeps it open too (r3 and r3b output). In round 1 it at least ran out after 10 minutes.
- Fixed and verified: recording, typing, break, gate guessing.

**Child CLEAR 6**
- First game is still a text wall "Get a grown-up" (a-10-camera-ask.png), then three text-only buttons inside the game (a-14-start.png), then "Next" in text.
- Game icons still do not show the game.
- Better: one home button only, nothing covered in 5 games (a-15-play9.png, a-111-rio-up-play12.png).

**Child TRUST 7**
- After a short play the card shows three grey stars, which reads as zero (a-17-after-back.png).
- When the game page itself cannot be reached there is still only a silent face, 33 seconds and no banner (a-83-game-blocked-33s.png).

**Child PRETTY 7**: alive now, but silent (no voice), and the game cards are icons.

**Child FAST 7**: unchanged path: Play, pick, (first time two grown-up screens), second menu, talk.

**Child SAFE 6**: live badge link out. Everything else I could reach in round 1 is closed.

**Store CLEAR 6**: double camera question; text menus for a pre-reader; red banner on the live first screen.

**Store TRUST 5**
- A visible error on the first screen of the live address is a broken state.
- The host's kit is still delivered in every page; it is muted by the app, not removed (owner).
- Draft legal pages with blanks; TEST key in live assetlinks.json; "New Nova"; version line; "(draft)".

**Store PRETTY 6**: local would be 7; the live banner and the builder badge on a children's screen pull it down.

**Store SAFE 5**
- Ungated outbound link on the child side (badge), unchanged. Check current policy.
- Host analytics kit present in the pages of a children's app, even if muted. Check current policy.
- Gate is now reasonable for small children (times sum, growing rest), but the grown-up side does not time out.

**Privacy CLEAR 7**: the draft now names the host script, the film tool, the typing box, the log contents and the camera answer. Blanks remain (contact, servers, retention).

**Privacy TRUST 6**
- Verified on live: 0 send attempts from the app shell, the privacy page and a game frame (20 s with taps). Good.
- But the frame part is a race (the app patches the frame's send functions on the next animation frame); not proven for a tab that loads a game while hidden. The draft says so honestly.
- "It is part of Download everything": only the games' storage keys are in the file; the log database is named in a note, not included.
- "A game asks a grown-up before the camera opens": inside the app the game's own camera menu faces the child.

**Privacy PRETTY 6**: the account flow is clean now (a-96-synced.png shows no banner); the live red banner and blanks remain.

**Privacy SAFE 6**
- Verified fixed: recording forced off (key yes before, "no" in game, restored after; 0 film pieces); owner upload key removed during a game (0 upload tries, was 10); delete leaves only a fresh `nova.app.v1`; no typed text kept.
- Open: host script still shipped (muted); game pages opened outside the app are still tracked (1 send attempt seen, blocked by me); host cookie `__dpl`; jsDelivr; grown-up side without time-out; consent strength and lawyer check.

## 3. Round-1 faults: state now

| # | Fault | State |
|---|---|---|
| 1 | Host tracking on live | Partly. In the app: 0 send attempts (shell, privacy page, game frame). Script still delivered, hosting unchanged, direct game pages still tracked. The fix made the live home worse to look at (N1) |
| 2 | Log and film reachable by a child | Fixed |
| 3 | Gate | Mostly fixed: closes on leaving, tries counted across reopen and reload, rest 30 s, 60 s, 2 min seen, right answer refused during a rest. New gap N2 |
| 4 | Badge link out | Not fixed (owner) |
| 5 | Typing box | Fixed |
| 6 | Delete leaves keys | Fixed |
| 7 | Owner test upload inside the app | Fixed |
| 8 | Merge error banner | Fixed |
| 9 | Dead first picture on `#g/...` | Fixed |
| 10 | Break skipped by other child | Fixed |
| 11 | Camera asked twice, text menu | Not fixed |
| 12 | Home button covers game things | Fixed (5 games checked at A, 1 at D) |
| 13 | Silent face when a game fails | Partly: banner comes when the page loads but its files stall (a-85-game-assets-blocked.png); none when the game page itself fails (a-83-game-blocked-33s.png) |
| 14 | Back button in a game | Fixed |
| 15 | Legal drafts | Partly: sentences corrected, blanks remain |
| 16 | Test words | Partly: "Test feature" gone, password 8 enforced, tabs wrap, plain dates. "New Nova", "(draft)", version line remain |
| 17 | Lifeless home | Partly: motion, tones, sharp pictures, chips. No voice, icons, sticker rings, desktop lights |
| 18 | Download not everything | Partly: storage keys of the games included, log database only described |
| 19 | Keyboard and screen reader | Mostly fixed: titles change, number keys, Enter, Escape work, focus moves (always to the same "Grown-ups" heading) |
| 20 | TEST key, package id | Not fixed (owner) |
| 21 | Local test link drops `api` | Not fixed (1 request toward live again, blocked by me) |

Nothing was made worse except the side effect N1.

## 4. Faults now, in order of how much a fix would raise the lowest scores

1. **N1, APP, live only, new.** Red banner about `events.*.js` on every start. The app's own content rule refuses the host script, and the app's own "missing file" listener then reports it. Fix: in the error listener ignore addresses with `/__l5e/` (one line).
2. **OWNER.** Badge link out on child screens; host script still in every page; game pages outside the app still tracked. Fix: paid plan switch or a host that adds nothing.
3. **OWNER.** Legal drafts: blanks, contact, lawyer.
4. **N2, APP, new.** Grown-up side never times out. Fix: close it when the page is hidden and after 5 idle minutes.
5. **APP with GAME.** Camera asked twice; text menu at game start (round-1 fault 11).
6. **APP.** No banner when the game page itself cannot be reached (the check returns early for a frame it cannot read). Fix: run the 30-second check before the early return.
7. **APP.** "New Nova", "(draft)" labels, version line.
8. **APP.** Game cards without pictures; sticker rings touch; lights cut at D; no voice.
9. **N3, APP, new, small.** Three grey stars after a short play. Fix: no star row under one minute.
10. **APP.** Download: put the games' log text in the file or change the sentence.
11. **APP.** Frame muting is a race. Fix (with GAME): the game page reads a "quiet" flag itself, or serve games from a clean host.
12. **APP, small.** Focus goes to the same h1 on every tab; send it to the tab's own heading.
13. **OWNER.** TEST key in live assetlinks.json, package id.
14. **APP (test tool).** Keep `api` in the return address on localhost.

**Belongs to the game teams:** text-only start menu; credits line over the picture; raw mirrored camera fills half the screen; libraries from jsDelivr; film, log and owner-upload code present in pages a child can open outside the app.

## 5. Claims check

| Claim | Found in b6 | Verdict |
|---|---|---|
| No account needed | All worked with none | True |
| Without an account nothing is sent | Local: 35 requests, all same origin, 0 non-GET. Live in the app: 0 send attempts in shell, privacy page, game frame | True as tested; frame part not guaranteed |
| "The app itself has no tracking or analytics code" and the host note | Matches what I saw; host cookie `__dpl` set, draft says "may set technical cookies" | True |
| Camera picture not saved, not sent | Film forced off in the app, no pieces written, no upload tries | True as tested |
| Film tool "switched off and its buttons not shown" | Confirmed | True |
| Microphone shut, no live voice | Frame rule, no socket | True |
| Typing box not shown; nothing typed by a child collected | Confirmed hidden, no input reachable | True |
| Grown-up can see, download, delete everything | Delete: complete. Download: game log database not in the file | Partly |
| Gate: 3 wrong, rest grows, closes on leaving | Confirmed; but no time-out while left open | True, with a gap |
| No game during the break | Confirmed for the second child too | True |
| Account: nothing before sign-in and yes; delete removes account | Confirmed on the stand-in | True on stand-in; live not provable |
| Row rules | Outsider refused on stand-in | True on stand-in |
| Missing file = red banner | True for the games list and stalled game files; false when the game page fails; and a false alarm on live (N1) | Partly |
| Installable, opens offline | Shell reloads offline in 63 ms | True for the web app; package not tested |
| No dark patterns | None found; Play "nudge" is a gentle pulse, stops with reduced motion | True |

## 6. Not tested

A game played to its end (2 and 3 stars, sticker moment); real camera and body; sound and the new tones by ear; a real phone, install prompt, Android package; iPhone Safari (the content rule written by script and the frame muting are Chrome-tested only); a real screen reader; real 200% text; the live account; a game opened while the tab is hidden; whether the host's replay ever switches on; sizes B and C beyond the first walk.

## 7. One line each

- Mother: pay? No. Change: the red banner and the builder badge off the live address, real legal pages.
- Child: play again? Yes for a few days (the friend reacts now); to stay: a game that starts in one tap and a friend with a voice.
- Store reviewer: approve? No. Change: no outbound badge, no host kit in the pages, no error on the first screen.
- Privacy reviewer: sign off? No, but close. Change: a host that adds nothing (so "nothing is sent" is a fact, not a workaround), a time-out on the grown-up side, the blanks filled.
