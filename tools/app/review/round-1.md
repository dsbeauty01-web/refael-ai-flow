# Nova and friends: strict review, round 1 (31 Dec 2026)

Build tested: `n42-app 2026-12-31 b5`. Local http://127.0.0.1:8765/app/ and live https://refael-ai-flow.lovable.app/app/ (the app files are byte-identical on both; the live HTML pages get extra code from the host, see fault 1).
Verdict: NOT commercially ready. 13 of 20 scores are under 8. Overall lowest is 3.
Screenshots: /dev/shm/app/review/s/ (names below). Test scripts for re-runs: /dev/shm/app/review/t1.cjs to t10.cjs, lib.cjs, seed.js.

## 1. Scores

| Person | CLEAR | TRUST | PRETTY | FAST | SAFE | Lowest |
|---|---|---|---|---|---|---|
| Mother who would pay | 6 | 4 | 6 | 8 | 4 | 4 |
| Child of 7 | 5 | 6 | 6 | 7 | 4 | 4 |
| App store reviewer | 6 | 3 | 6 | 8 | 3 | 3 |
| Privacy reviewer | 6 | 3 | 6 | 8 | 3 | 3 |

Overall lowest: 3 (store TRUST, store SAFE, privacy TRUST, privacy SAFE).

Measured shell speed (the reason FAST is high): local first paint 48 to 100 ms, home ready 121 to 151 ms, every tap to next screen 40 to 105 ms at all four sizes; live first paint 376 ms, home 1075 ms; offline reload 70 ms. Game load here 4 to 7 s (not judged).

## 2. Reasons for every score under 8

Sizes: A = 384x693 x2.81 touch, B = 390x844, C = 1536x826, D = 1366x768.

**Mother CLEAR 6**
- The camera is asked twice. After her yes on the grown-up screen (A, a-11-camera-grown.png) the game shows its own text menu "Play with my camera / No camera, use my finger / All games" (A, a-14-t-wave3-ready.png).
- Account tab is cut off at A, only "A" shows, no hint that the row scrolls (a-91-account-form.png).
- "New Nova" is a working name (a-02-friends.png). Dates are shown as 2026-12-28 to 2027-01-03 (a-43-week.png). Links say "Privacy (draft)".
- Password label says "8 or more", 6 is accepted. A wrong password before confirming shows "Check your email and tap the link" (not proven whether this is the stand-in or the app).

**Mother TRUST 4**
- Red banner with a raw code error in the account flow, at the moment she adds her child's play: "Uncaught TypeError: SY.chooseMerge(...).then is not a function" (A, a-96-synced.png). It cannot be closed.
- She reads "not saved, not recorded" (a-11), then the game start screen shows a "Log" button whose sheet says "Video recording is OFF. Turn it on" (a-23-log-sheet.png). Two taps and it records (a-31-recording.png).
- Privacy and terms are drafts with "[to be filled in by the owner]", no contact address.
- On screen: "Test feature: the first account is the owner's own" (a-91), "Version n42-app 2026-12-31 b5".
- Live: "Edit with Lovable" badge on the child's home screen (a-100-live-home.png).

**Mother PRETTY 6**
- Home is a still picture. The friend does not move, blink or speak; no music (a-01-home-first.png).
- Character pictures are 480x640 and look jagged on a 2.81x phone (hair and hands, a-01).
- The row of light dots runs under and over the Grown-ups button, the back button and the child chips (a-40-home-2kids.png, a-02).
- Game cards are abstract icons, no picture of the game (a-05-games-nova.png). Earned stickers have a muddy brown ring that overlaps the next one (a-41-book-filled.png). Child chips are small thin letters, the inactive one looks switched off (a-40).
- First picture shows New Nova with two vertical seams, then home shows Nova (a-70-direct-gdata.png).

**Mother SAFE 4**
- A child can switch on video recording of the game with the camera picture (fault 2).
- Gate: stays open 10 minutes after "Back to the game"; the child taps Grown-ups and is inside Delete and Settings (A and D, t5 output). Random guessing with close and reopen got in after 15 tries with no lock message (t6b).
- Break: tap the other child's chip and a game opens during the break (A, t6 output).
- Live: every tap is sent to the host's tracking (fault 1); ungated link out.

**Child CLEAR 5**
- First game: a text wall "Get a grown-up" with a small text button "Play without the camera" (A, a-10-camera-ask.png).
- Then three text-only buttons inside the game plus "Log" and a credits line (a-14). Then "Next", "Type", "Play close" in text (a-15-t-wave3-play30000.png).
- The app's home button sits on top of the game's own top-left things: it hides half of Rio's "WATCH SHOULDERS" cue (A, a-111-rio-up-play12.png) and doubles a house icon in Wave and Freeze (a-15, a-111-t-freeze-play12.png).
- Game icons do not say what happens (arrow, bolt).

**Child TRUST 6**
- Nothing nags, nothing is taken away, the promise is kept on home (a-20-home-return-chat.png). Good.
- But the friend on home does nothing when tapped. One star is given for 75 seconds in which nothing was done (a-17-after.png). If game files fail the child sees a silent face for ever, no words, no banner (A, a-83-game-files-blocked-26s.png).

**Child PRETTY 6**: same as the mother. Still pictures, no sound character, abstract icons.

**Child FAST 7**: taps are instant, but from Play to a moving friend it is 2 taps, then (first time) two grown-up screens, then a second menu, then a talk. Home itself never moves.

**Child SAFE 4**
- Can open "Log" and reach "Send log / Send video" (the phone's share list), no gate (a-23).
- Can turn on recording; can type free text to "Type to Nova" (a-26-chat-typed.png).
- Live: can tap "Edit with Lovable" and land on an outside site in a new tab.
- Browser or Android back inside a game: first press changes nothing on screen, second leaves the screen without the after-game card (a-73-back-in-game.png).

**Store CLEAR 6**: double camera question, text menus for a pre-reader, reload on a grown-up address shows a dead first picture with a pulsing Play that does nothing (A, a-70).

**Store TRUST 3**
- The draft says "no tracking or analytics code". Live sends click tracking (fault 1). A listing built on the draft would be untrue.
- "Not recorded" can be undone by a child in two taps.
- Test content: "Log" debug sheet with device details, game title "Nova: the wave, new (test)", "Test feature" line, draft legal pages with blanks, TEST signing fingerprint in the live assetlinks.json, package id under the site builder's domain.

**Store PRETTY 6**: age-fit and tidy, but reads as a prototype next to Sago Mini or Khan Kids (static, low-resolution pictures, placeholder name).

**Store SAFE 3**
- Ungated outbound link on the child side (badge). Check current policy; links out of a children's app without a gate are normally refused.
- An analytics kit from the host that is not on any approved-for-families list (check current policy).
- Share sheet reachable by a child. Weak parental gate. Raw error text shown to users.

**Privacy CLEAR 6**: the draft is plain and mostly matches the shell, but has blanks (who, where, how long), and several sentences are wrong (section 4).

**Privacy TRUST 3**: five claims are false as tested (section 4), two of them the headline claims (camera never recorded; no tracking).

**Privacy PRETTY 6**: "Your data" is a good plain list (a-49-data-end.png) and the consent order is right (a-94-consent.png, a-95-merge.png); the error banner and the blanks pull it down.

**Privacy SAFE 3**
- Shell alone is clean: first visit 37 requests, all same origin, 0 non-GET, 1 storage key, no cookie (t1). Database rules are careful and an outsider got "permission denied" on the stand-in.
- But: live host tracking; recording switch; typed text kept; delete leaves keys; export is not everything; an owner test key makes the game upload film with no account (faults 1, 2, 5, 6, 7).

## 3. Faults, in order of how much a fix would raise the lowest scores

1. **OWNER (hosting), APP for the words.** Live only: the host adds `/__l5e/events.*.js` (kit "lovable-user-app-events", autocapture on) to every HTML page. With no account, 15 seconds of tapping tried 9 POSTs to `/__l5e/trackevents`: session id, page view, every button tap with its path, engagement time, web vitals. I blocked them, nothing was sent by me. The script also holds session replay code (rrweb); no replay request was seen. Cookies `__dpl` and Cloudflare `__cf_bm` are set. Fix: serve /app and /n3d from a host that adds nothing, or switch this off in the project if the plan allows; until then the draft must say it.
2. **APP (and GAME).** "Log" button of the game add-on is shown inside the app. Child taps Log, "Turn it on": `nova.rec.v1` becomes yes, a 540x974 mp4 is written to IndexedDB (seen: "REC 0:14", pieces of 120 to 134 kB), and the yes stays for all later games. Fix: in the style the app already injects add `#nlog,#nsheet,#nrq{display:none!important}`, and force `nova.rec.v1` to "no" while a game runs even when it was "yes".
3. **APP.** Gate. (a) Stays open 10 minutes after leaving. (b) Lock is skipped by "Back to the game" and reopen after 2 tries. (c) 26 possible answers. (d) Lock lives in one tab. Fix: close the gate on every exit from the grown-up side, count tries in storage across reopen with a growing wait, use a harder task.
4. **OWNER.** "Edit with Lovable" badge links to lovable.dev in a new tab from the child's screens (paid plan switch).
5. **APP (and GAME).** "Type" box in the games: a child's free text is kept in IndexedDB `nova-log`, sessionStorage and `nova.brain.v1`. Nothing was sent (0 requests, 0 sockets). Fix: hide the text field in the app (keep the picture buttons), same injected style.
6. **APP.** "Delete everything on this device" leaves `nova.qa.v1`, `nova.arrive.pages`, `nova.app.flag`, and in the tab `nova.log.v1.p0` (still held my typed text), `nova.lvl`. Fix: remove every key that starts with `nova.` in both storages.
7. **APP (and GAME).** With `nova.qa.v1` on the device (set by any link with `?qa=CODE` on a game page), the game inside the app records and uploads log and film to the project's storage with no account: 10 upload tries seen (blocked by me). Delete does not clear it. Fix: the app takes that key away while a game runs, and delete removes it.
8. **APP.** Code error banner after "Yes, add it" (`chooseMerge` is not a promise). Fix: wrap it in `Promise.resolve(...)`.
9. **APP.** Opening or reloading `/app/#g/...` with the gate shut leaves the first picture up for ever (`#app` stays hidden). Fix: unhide the app and remove the first picture in the gate path too.
10. **APP.** Break is per child; switching child opens a game. Fix: one break for the device, or ask the gate to switch child during a break.
11. **APP (with GAME).** Camera asked twice and a text menu at each game start. Fix: hand the grown-up's answer to the game so it starts at once.
12. **APP.** The app's home button covers game controls and cue words. Fix: hide the game's own home icon and give the games a free top-left zone, or move the button.
13. **APP.** Game files fail while online: endless silent face. Fix: after 20 seconds show the "ask a grown-up" screen and the red banner.
14. **APP.** Back button inside a game. Fix: add a history step when a game opens; back closes the game to the after-game card.
15. **OWNER.** Legal drafts: blanks, no contact, no retention time, no lawyer check. APP: correct the wrong sentences (section 4).
16. **APP.** Test words on screen: "Test feature: the first account is the owner's own", "New Nova", "(draft)" in link labels, version string, password 8 against 6, account tab cut off at A, ISO dates.
17. **APP.** Home is lifeless: no motion or voice from the friend, 480 px pictures, lights overlap buttons, sticker ring, faint child chips, first picture shows another friend.
18. **APP.** "Download everything" leaves out what the games keep (logs with typed text, recordings).
19. **APP.** Keyboard and screen reader: focus drops to the page body after every screen change, the gate ignores number keys, the page title never changes, 13 px tab text at C and D. All controls have names and a visible focus ring (good).
20. **OWNER.** Live `assetlinks.json` holds the TEST key; package id is under the site builder's name.
21. **APP (test tool only).** After the email link on the local test address, the page dropped `&api=` and tried one request to the live service with the stand-in token (blocked by me). Fix: keep `api` in the return address on localhost.

**Belongs to the game teams:** text-only start menu; "Log" button and sheet; "Type" chat; credits line over the picture; "(test)" in a page title; the raw mirrored camera picture fills half the screen; two libraries from jsDelivr (10 GETs per game); recording and owner-upload code present in pages a child opens.

## 4. Claims check

| Claim | Found | Verdict |
|---|---|---|
| No account needed | All play, stickers, dashboard, export, delete worked with none | True |
| Without an account nothing is sent / nothing leaves the device | Local: true (0 outside requests in the shell). Live: host tracking posts on every tap | False on live |
| "No tracking or analytics code" (privacy), "no cookies" (plan) | Host kit and two cookies on live | False on live |
| Camera picture "not saved, not recorded, not sent" | Child can switch recording on; film saved on device. Sent only with the owner test key | False (saved); not sent in normal use |
| Microphone off | Frame rule `microphone 'none'`, no socket opened | True |
| Live AI voice not part of the app | No request to the voice service in any run | True as tested |
| "Never collected: anything typed by a child" | Typed text kept on the device in three places | False (kept), not sent |
| A child is never asked for a name | No name question seen in 6 games | True as tested |
| Grown-up can see, download, delete everything | Game logs and recordings not shown and not in the file; delete leaves 5 keys | Partly false |
| Account: nothing sent before sign-in and yes | 0 push or pull before the yes and before the merge answer; email goes at sign-up, as the screen says | True |
| Delete account removes rows and account | Stand-in: sign-in refused after, second device told "This account was deleted" | True on stand-in; live not provable |
| Each family reads only its own rows | Rules file read: forced row rules, owner always from the token; outsider refused on stand-in | True on stand-in; live not checked by me |
| "Three wrong answers: closed for 30 seconds" | True, but skipped by close and reopen | Misleading |
| "No game opens during the break" | Opens for the other child | False with two children |
| No dark patterns | None found | True |
| Installable, opens with no internet | Manifest and icons valid, shell reloads offline, start address works offline | True for the web app; install prompt and Android package not tested |
| "Missing file = red banner" | True for friends.json (a-84-no-friends-json.png); not for game files | Partly |
| Terms: "says so to the grown-up" when the camera cannot see | Dashboard lists "not seen" (a-43-week-end.png) | True |

Not in the draft at all: the host's tracking, the recording feature, the owner test upload, the device details in the log (browser, cores, memory), the camera answer kept in the app's own settings.

## 5. Not tested

A game played to its end (2 and 3 stars, new sticker moment); real camera and real body; sound; a real phone, the install prompt, the Android package; iPhone Safari; a real screen reader; real 200% text (sizes are in px, my zoom method did not take, so unknown); the live account service and live database (by order); whether the host's replay recording ever switches on; whether the owner upload box accepts any code; sizes B and C beyond the first walk.

## 6. One line each

- Mother: pay? No. Change: the child must not be able to reach Log, recording or the grown-up side, and the error banner and draft blanks must go.
- Child: play again? Maybe once, so no. Change: the friend must move and speak on home and a game must start in one tap with no text menu.
- Store reviewer: approve? No. Change: remove the host tracking and the outbound badge from the live address.
- Privacy reviewer: sign off? No. Change: make "not recorded" and "no tracking" true in code and on the live host, then fix delete and export.
