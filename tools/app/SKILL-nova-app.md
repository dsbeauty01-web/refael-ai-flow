---
name: nova-app
description: Use when building, changing or testing the Nova and friends app (the shell at /app/, saved play, the grown-up side, accounts, sync, the database schema nova_app, the installable web app or the Android package), or when a game lane wants its game to show up in the app or report a session.
---
# The Nova app: one home for the friends, two different sides (31 Dec 2026, lane n42-app)

The map and the tables are in `claude/PLAN-APP.md`. This file is the rules. Not yet proven on real families: the first real account is the owner's own.

## 1. Laws (never trade them for a feature)
1. Children 6 to 10. The camera picture never leaves the device.
2. A child is never asked for an account, a name or any data. A child never sees the account.
3. Only a grown-up makes an account, behind the gate, after plain words about what is stored. Until then nothing leaves the device. Prove it: a test counts the requests of a full play without an account; only our own files may be asked for.
4. Store the least: a nickname the family chooses, friend and game picks, sessions (day, minutes, game, stars, what was practised), the promise. Never: birth date, age, photo, voice, location, real name, ad or tracking code. A new field needs a reason written in the plan first.
5. A grown-up can see, download and delete everything. Deleting really deletes: device, database rows, the account.
6. Live AI voice is an adult test feature. The app has no switch for it.
7. Never write "compliant", "COPPA", "GDPR approved", "safe for kids certified" or "commercial ready" unless a named lawyer or the strict reviewers said so, with the date.

## 2. Two sides, never mixed
- **Child side**: pictures, big buttons (at least 64 px), one thing a screen, no reading needed, no settings, no links out, no text boxes, no numbers that can go down.
- **Grown-up side**: behind the gate, plain text, calm, numbers and sentences, nothing that jumps. No character talks a grown-up into anything.
- The gate is a sum. Say what it is: it stops a small child, not a child who can add. Never call it "verified".
- Anything that costs money, leaves the app, changes settings or shows data is on the grown-up side.

## 3. No dark patterns (same list as arrival-and-comeback part 4)
No streaks that can be lost, no "don't leave", no sad friend, no countdown offers, no rewards for more minutes, no surprise boxes, no daily nagging, no notifications to a child. Stickers come from things really done and can never be lost. After the cap the friend ends warmly. "Again" is offered once and small.

## 4. Truth
- Stars: 1 played over a minute, 2 played to the end, 3 the game itself said win. Nothing else gives a star.
- The dashboard says only what a saved session proves. A game that gives no details: say "this game does not report details yet". Never fill a gap with a nice guess.
- "What the camera could not see" is a normal line, not an error. Parents trust the app more when it says it.

## 5. Saved play has one door
- All reading and writing of saved play goes through `NovaMemory` (`public/app/memory.js`; later joined with MAGIC's `live/memory.js`). No screen and no game touches `localStorage["nova.app.v1"]` itself.
- Every record has its own id made on the device and the time of its last change. Sessions are written once and never changed.
- A game is not edited by the app lane. The app watches the game frame (ready, started, ended, the log add-on's summary). A game lane may add one line at its end: `parent.NovaApp && parent.NovaApp.report({game, finished, won, practised, counts, unseen})`.
- A new game or friend = one entry in `public/app/friends.json`. Nothing else.

## 6. Account and sync
- Sign-in: email link, or email and password, with the project's own sign-in service. No social logins. No account is ever made by an agent on the live service; tests run against the local stand-in (`tools/app/test/`).
- Before the sign-in form, the words about what is stored. The yes is saved with its date and the version of the words.
- Local first: play offline, sync later. Sessions merge by id. For a child or settings the newer change wins. A removed child stays removed. Never guess that two children are the same.
- The device must work exactly the same when the database is down. A failed sync is one quiet line on the grown-up side, never a pop-up for a child.
- The public key of the database is public by design. Everything else is a secret: never in the repo, a log, a report or a screenshot.

## 7. Database
- Schema `nova_app`; doors for the device are `public.nova_app_*` functions and views that run with the caller's rights. No dashboard setting is changed by an agent: write the clicks for the owner (`tools/app/OWNER-CLICKS.md`).
- Every change is a numbered plain .sql file in `tools/app/db/`, safe to run twice, with no secrets.
- Row rules on every table, forced, checked on reading and on writing. A table without a rule test does not ship. The test has three actors: family A, family B, an outsider with the public key only. B and the outsider get nothing and change nothing.
- Limits live in the database (text lengths, rows per family), not only in the page.

## 8. The shell
- First picture in under a second from one small image and inline style; code comes after. No framework, no build step: plain files in `public/app/` (the site's own build copies `public/` as it is).
- Service worker: the shell is cached by version; game pages and their files are always asked from the network first, so nobody plays an old game after an update. A new shell version takes over at the next start, never in the middle of a game.
- Installable: manifest with our own character icons, start address inside the scope, full screen, portrait on phones, fine on a laptop.
- Nothing from another company in the shell: no fonts, no scripts, no analytics.
- Missing file = red banner for the grown-up (no silent fallbacks). A child sees the friend and a picture, never an error word or a percent number.
- Respect "reduce motion" and sound off. Every picture button has a spoken name for screen readers.

## 9. Android
- First the installable web app. Then a Trusted Web Activity (the app in the phone's own Chrome: same camera permission, same speed). Capacitor only when Chrome can not be counted on.
- The signing key is never in the repo. A key made by an agent is a test key and is called that.
- No store upload by an agent. Store rules for children's apps are checked on the day of the upload, not from memory.

## 10. Test before saying it works
1. `node tools/app/test/walk.cjs`: every screen, four sizes, offline and online, first visit and return, with pictures. Look at the pictures.
2. `node tools/app/test/install.cjs`: manifest, icons, service worker, offline start, new game file after an update.
3. `tools/app/test/rules.*` and `sync.*`: the row rules and two pretend devices.
4. A helper that did not build it scores as a mother who would pay, a child of 7, an app store reviewer, a privacy reviewer: clear, trust, pretty, fast, safe. Goal 8, at most four rounds. Write every score as it was.
5. Publish: push to main, wait until the Lovable project shows the commit, deploy, compare the live files with the repo, open the live pages. A broken live page = put the last good state back at once.

## 11. Traps to expect
- A camera inside a frame needs `allow="camera; microphone"` on the frame, also on the same address.
- A game page keeps its own keys on the device (guard, friends shelf, door, log). "Delete everything" must remove those too.
- `sessionStorage` is shared between the app and a game frame on the same address: the door add-on's name for this tab lives there.
- The email link returns to an address that must be on the sign-in service's allow list, or the grown-up lands on the main site.
- A service worker with the scope `/app/` does not see `/n3d/` requests of a game frame. Do not widen the scope to "fix" that: a wider scope can serve old game files.
- The published site shows the site builder's badge until the owner turns it off (paid plan). Test pictures should say so, not hide it.

## 12. Learned on the first build day (31 Dec 2026), paid for already
- **The site builder's hosting adds its own things to every published HTML page**: a visitor script (`/__l5e/events...`, reports page views and taps), a cookie, and the "Edit with Lovable" badge (a link out that a child can tap). Local tests never show this: test the LIVE address with `node tools/app/test/live.cjs` after every publish.
- What the app does about it: the app page writes its own content rule before any file loads (code only from `/app/`, talk only to `/app/`, `/n3d/` and, for a grown-up with the account on, the database). The host script is refused there. Inside a game frame the app closes fetch, beacon and XHR for that script's address as soon as the frame exists. That is a mitigation with a small race, not a guarantee. The real fix is the owner's: switch it off in the project, or a host that adds nothing. The badge is never hidden by us.
- The page's "missing file" banner must ignore the refused host script, or every start shows a false red banner.
- The `csp` attribute on a frame does not work here: the browser refuses the frame unless the server agrees with a header we do not control.
- The game pages carry test tools (film a game, send a log, the owner's upload link, a typing box, a microphone button, a name question, the live-voice question). Inside the app they are answered "no" in the games' own keys for the time of the game and put back after, their buttons are hidden by a style the app adds to the frame, and the frame gets `microphone 'none'` (and `camera 'none'` when the grown-up said no). When a game lane adds a new tool or key, add it to `quietOn()` in `app.js` and to the hidden list.
- The camera is the app's own grown-up question (once, behind the gate), not only the game's. A child is never stuck: "Play without the camera" always works.
- The grown-up side closes when it is left, when the page is hidden, after 5 minutes without a touch, and on reload. Wrong answers are counted on the device across reopening, with a growing rest.
- The break is for the device, not for a child, or a second child skips it.
- "Delete everything" removes every key that starts with `nova.` in both storages, the games' log store, and the two account keys through `NovaSync.forget()`.
- A fixed element has no `offsetParent`: never use it to ask "is the game's start button gone".
- A strict tester who did not build it found 21 faults in round 1 that 430 green checks had not. Keep that round.

## Sources
- UK ICO Children's code (standards 3, 7, 8, 13: least data, defaults, nudges): ico.org.uk
- Google Play Families policy and Data safety form: support.google.com/googleplay/android-developer (check on the day)
- Trusted Web Activity: developer.chrome.com/docs/android/trusted-web-activity
- Web app manifest and install criteria: web.dev/articles/install-criteria
- Offline-first sync by record id and last change: the common pattern (for example RxDB, PowerSync docs); ours is the smallest form of it
- Skills: arrival-and-comeback, lexi-ux-patterns, live, qa-box (how a private box with safe rules was made on this database)
