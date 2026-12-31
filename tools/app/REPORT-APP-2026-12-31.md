# REPORT APP: Nova and friends as one app (31 Dec 2026, lane n42-app)

Reading taken: the stored order of 31 Dec, 16:11 Bangkok. Nobody was asked. Where a choice was open, the choice and the reason are written here. Nothing was spent.

## 1. In short

- **Live:** https://refael-ai-flow.lovable.app/app/ (build b7, linked nowhere). Pick a friend (Nova, New Nova, Rio and Bobo), pick a game, the game opens inside the app and comes back with stars, a sticker and a promise. No account, nothing leaves the device.
- **Grown-ups** (small button, behind a times sum): this week (days, minutes, what was practised, what improved, what the camera could not see), children's nicknames, play time and break, camera yes or no, download everything, delete everything.
- **Account and sync:** built, behind `/app/?account=1`. Tables and rules are in the live database (empty). Tested against a local stand-in only. No account was made on the live service: the first one is yours.
- **Install:** works from Chrome ("Install app"). **Android package:** built (5 MB test file), not run on a phone.
- **Privacy and terms:** drafts in plain words at `/app/privacy.html` and `/app/terms.html`, marked "draft, to be checked by a lawyer".
- **NOT commercial ready.** A strict tester who did not build it scored three rounds. Lowest score: 3, then 5, then 5. Goal was 8. Nobody reached 8 on everything.

## 2. Scores of the strict tester (never rounded up)

Four people, five things, 0 to 10. Full texts: `tools/app/review/round-1.md`, `round-2.md`, `round-3.md`.

| Person | Clear | Trust | Pretty | Fast | Safe |
|---|---|---|---|---|---|
| Mother who would pay, round 1 | 6 | 4 | 6 | 8 | 4 |
| round 2 | 6 | 5 | 6 | 8 | 6 |
| round 3 | 7 | 6 | 7 | 8 | 7 |
| Child of 7, round 1 | 5 | 6 | 6 | 7 | 4 |
| round 2 | 6 | 7 | 7 | 7 | 6 |
| round 3 | 6 | 7 | 7 | 7 | 7 |
| App store reviewer, round 1 | 6 | 3 | 6 | 8 | 3 |
| round 2 | 6 | 5 | 6 | 8 | 5 |
| round 3 | 6 | 6 | 6 | 8 | 5 |
| Privacy reviewer, round 1 | 6 | 3 | 6 | 8 | 3 |
| round 2 | 7 | 6 | 6 | 8 | 6 |
| round 3 | 7 | 7 | 7 | 8 | 7 |

Three rounds were run, not four: after round 3 the tester found no new fault in the app's own code, and what holds the scores down can not be fixed by code today (see part 4). Would they pay, play, approve, sign off? Mother: not yet. Child: yes for some days. Store reviewer: no. Privacy reviewer: not yet, one step away.

## 3. What the tests say (all numbers are from the last run)

| Test | Result | What it proves |
|---|---|---|
| `tools/app/test/walk.cjs` | 452 passed, 0 failed | every screen at 384x693 (x2.81), 390x844, 1536x826, 1366x768; first visit and return; offline and online; gate; break; camera question; four games opened inside the app (t-up, nn-up, rio-up, t-magic), a session saved for each. Picture sheets in `tools/app/shots/` |
| long game run | 12 passed, 0 failed | Up Groove played by nobody to its end: the app saw the end and gave 2 stars. Magic Moments: 3.6 minutes, the app did not see an end |
| `install.cjs` | 17 passed, 0 failed | manifest, icons, service worker for `/app/` only, offline start, a changed game file is fetched new, no cookie, no other company asked |
| `rules.cjs` (local stand-in, real Postgres) | 146 passed, 0 failed | family A, family B, an outsider: B and the outsider read nothing, change nothing, delete nothing of A; limits; delete everything |
| `sync.cjs` (two pretend devices) | 91 passed, 0 failed | offline play on both, sync in both orders, remove against change, delete on one, nothing sent before sign-in and yes |
| `account.cjs` (real browser, stand-in) | 18 passed, 0 failed | make an account by email link, the yes, the question about adding this device's play, second device, download, delete everything, the other device is told. Requests to the live service: 0 |
| live database, public key only | 9 of 9 refused | every door answers "permission denied", the tables can not be reached (`results/live-outsider.txt`). The 13 function bodies in the live database are the same as in the file |
| `live.cjs` (the live address, read only) | 8 passed, 0 failed | the app opens, no red banner, the hosting's visitor script is refused on the app page, nothing is sent from the app or from a game opened in it during 25 s of play, no test buttons in the game |
| First picture | 103 to 164 ms on the test computer; the tester measured 320 ms on the live address, home ready in 1.5 s there | |

## 4. What stands between this and 8

**Needs you (owner)**
1. **The hosting adds things to every page.** Found on the live address: a visitor script that reports page views and taps, a cookie, and the "Edit with Lovable" badge (a link out that a child can tap). The app now refuses that script on its own pages and mutes it inside games opened from the app (checked live). Game pages opened directly are still counted. The badge is not hidden by us. This is the biggest thing for the store and the privacy reviewer. Decision I took for you: block the script on the children's pages, because "no tracking code" is one of your laws. If you want the visitor numbers of the app pages back, say so.
2. **Legal pages:** contact address, where the servers are, how long data is kept, and a lawyer's read (also on whether the yes in the app is enough as parental consent).
3. **Try the account yourself:** `/app/?account=1`, then the clicks in `tools/app/OWNER-CLICKS.md`. Seen from outside today: email sign-in is on, confirm email is on, no social logins.
4. **Android:** your own signing key and your own package id before any store upload (`tools/app/android/README.md`). The file on the site that ties the package to the address holds the TEST key's fingerprint now.

**Needs the game lanes**
5. A game should take the grown-up's camera answer from the app and start at once. Today the game shows its own menu ("Play with my camera / No camera, use my finger"), so the camera is asked twice and a child who can not read meets text.
6. The game pages carry test tools (film a game, send a log, your upload link, a typing box, a microphone button, a name question, the live-voice question). Inside the app I answer them "no" and hide their buttons from outside, without editing the games. Better: one key the game reads itself.
7. Games should report their own session (one line). Today `t-magic` and the four `nn-` pages give only day and minutes; the dashboard says so.

**The app's own, not done today**
8. No voice in the shell (no money spent on lines). The friend breathes and answers a tap with a wiggle and two tones.
9. Game cards are icons with the friend's face, not pictures of the move.
10. "New Nova" is a working name. Labels say "(draft)".
11. English only.

## 5. Choices I made where the order was open

- **MAGIC's `live/memory.js` did not exist** (no lane n40 on the server at 09:50 UTC). I wrote the same small interface in `public/app/memory.js` and wrote the agreement into the plan (part 6).
- **The games are not edited.** The app watches the game frame: started, ended, and the counts of the games' own log add-on.
- **The camera became the app's own grown-up question** (once, behind the gate), because several game pages open the camera with no grown-up question of their own. A child is never stuck: "Play without the camera" opens the game with the camera shut by a rule of the frame.
- **The microphone is shut for every game inside the app** by a rule of the frame, and the games' microphone, typing, log and film buttons are not shown there. Live voice has no switch in the app.
- **Database doors are six functions in `public`** that run with the caller's rights, so no dashboard setting had to be changed.
- **The tables were put into the live database** (schema `nova_app`, 0 rows), as the order asked for the account behind a flag. The file is `tools/app/db/001_nova_app.sql`.
- **Stars:** 1 = played over a minute, 2 = played to the end, 3 = the game itself said win.
- **The gate is a times sum** with a growing rest after wrong answers. It stops a small child, not a child who can multiply. The app says so.

## 6. Not tested, said plainly

- No real phone, no real child, no real camera with a body in front of it, no sound by ear, no iPhone.
- The live sign-in service and a live sync: by order, no account was made.
- The Android package on a phone (full screen, camera, back button).
- A game played to a win inside the app (3 stars and the sticker moment were seen only with made-up saved play).
- The row rules were proven on a local Postgres 16; the live database is 17. On live only the outsider was tested.
- The muting of the hosting's script inside a game frame has a small race at the very start; it held in every run, it is not a guarantee.

## 7. One thing to know about the build machine

The Android build tools were downloaded and their standard licence prompt was answered "yes" by the build script on the build machine (it was needed to build). No account of yours was used and nothing was accepted in your name. If you prefer that no agent does this, say so and the package is built on your own machine with `bash tools/app/android/build.sh`.

## 8. Where things are

- Plan: `claude/PLAN-APP.md`. Rules for future agents: `claude/SKILL-nova-app.md`.
- App: repo `refael-ai-flow`, `public/app/` (index.html, app.js, app.css, memory.js, sync.js, config.js, sw.js, friends.json, manifest, img, privacy.html, terms.html). One file outside: `public/.well-known/assetlinks.json`.
- Tools: `tools/app/` (db, test, android, review, shots, OWNER-CLICKS.md).
- Branch `lane/n42-app`, merged to main by normal pushes; published three times (commits 4ce74ef, 79a671b, faf727f), live files compared with the repo each time.
- Android test files: sent with this report (they are not in the repo). Fingerprint of the TEST key: `85:29:9D:B1:37:E3:65:0A:E4:95:24:C7:0D:81:74:80:E1:A7:CB:AF:13:CD:B6:FD:28:19:EA:66:38:8B:37:F6`.

## 9. Needs money or Refael

| Thing | Why | Price or step |
|---|---|---|
| Hosting without the visitor script and the badge | a children's app may not report taps or link out | a switch in the Lovable project if your plan has it (a paid plan is about 25 USD a month, check the plan page), or the app's files on your own domain at a plain file host (often free) |
| Own domain | trust, and the Android package is tied to the address | about 10 to 20 USD a year |
| Lawyer for privacy, terms and parental consent | before real families make accounts | a few hours, ask for a fixed price |
| Google Play developer account | to put the Android app in the store | 25 USD once, identity check, a closed test with about 12 testers for 14 days for new personal accounts (check on the day) |
| Apple developer account | only for a real iPhone store app | 99 USD a year, not needed now |
| Email sender for sign-in mails | the built-in sender allows only a few mails an hour | free small plan at first, later about 20 USD a month, needs the domain |
| Recorded voice lines for the shell (hello, well done) | the tester's main wish for the child | a one-time cost per character in your voice service, not priced today |
| Real voice minutes per player | live talking | about 0.08 to 0.10 USD a minute (about, check); the service's policy on under 18 is still open. Off in the app |
| Payments | later | the store takes 15 % of the first million USD a year; a card service about 3 % plus a small fee |
| A senior developer, once | read account, rules and sync before real families | 1 to 2 days |
| Five families with a child of 6 to 10 | the first real proof | time |
| Your own Android signing key | must be yours and kept safe | 0 USD, 10 minutes |
