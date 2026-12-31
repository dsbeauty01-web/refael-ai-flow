# PLAN-APP: Nova and friends as one real app (31 Dec 2026, lane n42-app)

Owner's words, 16:11 Bangkok: "The huge one: commercial app ready. HTML ready, maybe Android for now; build a full app in Android if it makes sense: user dashboard, login, memory, database, anything you can do now."
This doc is the map. The rules for future agents are in `claude/SKILL-nova-app.md`. The result of today's build is in `claude/REPORT-APP-2026-12-31.md`.

Words used here: "child side" = what a child of 6 to 10 sees. "Grown-up side" = everything behind the grown-up gate. "The phone" = any device (phone, tablet, laptop).

## 1. The app in ten lines

1. One address: `/app/`. It opens fast, shows the friends, and a child can play at once. No account, no name, no question.
2. The child picks a friend (Nova, New Nova, Rio with Bobo), then a game. The game opens inside the app and comes back to it.
3. After a game the child gets stars, a sticker for the book, and a promise for next time.
4. Everything is kept on the phone only. Nothing leaves the phone.
5. A small "Grown-ups" button leads to a gate (a sum, as in the games' guard).
6. Behind the gate: a dashboard (days played, minutes, what was practised, what improved, what the camera could not see), children's nicknames, play time cap, sound and camera, download everything, delete everything.
7. Only there a grown-up can make an account. Plain words say what is stored. Then the saved play is copied to the database so a second phone shows the same.
8. The app can be installed from Chrome ("Install app"). It opens full screen with its own icon. The shell also opens with no internet.
9. An Android package that opens the same app full screen is prepared (no store upload, that needs the owner's store account).
10. Privacy and terms pages are drafts in plain words, marked "draft, to be checked by a lawyer".

## 2. The laws (not to be traded away)

- Children 6 to 10. The camera picture never leaves the phone.
- No account, name or data is asked from a child.
- Only a grown-up makes an account, by a clear choice, after plain words about what is stored. Until then nothing leaves the phone.
- Store the least: a nickname the family chooses, friend and game picks, sessions (date, minutes, game, stars, what was practised), the promise for next time.
- Never stored: birth date, age, photo, voice, location, real name, school, contacts, ad or tracking code.
- A grown-up can see, download and delete everything. Deleting really deletes (phone and database, and the account itself).
- No dark patterns (skill arrival-and-comeback, part 4): no streaks that can be lost, no "don't leave", no sad face, no countdown offers, no rewards for more minutes, no surprise boxes, no nagging.
- Live talking with the AI voice stays an adult test feature. It is off in the app and the app has no switch for it.
- The app never claims that it follows a law. The drafts say what the code does.

## 3. The map: every screen

Address pattern: one page `/app/index.html`, screens are named in the hash (`#home`, `#friends`, ...). Grown-up screens are `#g/...`.

### Child side (no reading needed: pictures, colours, big buttons; words are only extra)

| # | Screen | Who sees it | How you get there | What is on it |
|---|---|---|---|---|
| C1 | First picture | everyone | open `/app/` | The room and the three friends, drawn at once from one small picture. A big round Play button. Appears before any code file is loaded |
| C2 | Home | child | after C1 (same page, no wait) | The chosen friend big in the middle. Big Play button. Three small round buttons: change friend, sticker book, what is new (a dot when there is something new). In the corner, small and grey: "Grown-ups" |
| C3 | Pick a friend | child | friend button on C2, or first visit | Three big cards with the real characters: Nova, New Nova, Rio with Bobo. One tap picks |
| C4 | Pick a game | child | Play on C2 | Big cards for the games of that friend, each with a picture and a colour. A star row shows the best stars so far. No locked games |
| C5 | The game | child | tap a game on C4 | The live game page inside the app (full screen). A small home button of the app on top. Inside the app the game's microphone is shut, its live-voice question, its name question and its "record this game" question do not come |
| C5a | Get a grown-up | child | the first game ever, while the camera has no answer yet | A camera picture and two buttons: "Grown-up" (leads to the gate and the camera question) and "Play without the camera" (the game opens at once, camera shut) |
| C6 | After the game | child | the game ends, or the child goes home | Stars (1 to 3), the new sticker flying into the book, the promise for next time as a wrapped present. Buttons: Home (big), Again (small, once) |
| C7 | Sticker book | child | book button on C2 | A page per friend. A sticker for every game finished, more for things done (first freeze held, first wave). Empty spots show what can still be found. New ones glow once |
| C8 | Break time | child | the play time cap is reached | The friend is having a drink. "Come back later." No game opens until the rest is over. Grown-ups can give more time behind the gate |
| C9 | No internet | child | a game is tapped while offline and the game is not on the phone yet | The friend with a paper plane: "No internet. Ask a grown-up." The shell itself still works |

### Grown-up side (plain text, calm colours, no characters jumping; skill lexi-ux-patterns: two different surfaces)

| # | Screen | How you get there | What is on it |
|---|---|---|---|
| G0 | Gate | "Grown-ups" on C2 | A sum with a number pad (same idea as guard.js). Three wrong answers: closed for 30 seconds. The gate stays open for 10 minutes |
| G1 | Dashboard | after the gate | Child switcher. This week: a bar for each day (minutes). Days played, minutes, games, stars. "What was practised", "What improved", "What the camera could not see". The promise for next time. Older weeks with arrows |
| G2 | Children | tab | Add a child (a nickname the family chooses, a colour). Rename. Remove with all its play. Up to 6 children |
| G3 | Settings | tab | Play time: a break after 10, 15, 20 or 30 minutes of play (or no limit), and how long the break lasts. App sounds on or off. Camera: yes, no, or ask again. Install the app. Version |
| G3a | The camera question | "Grown-up" on C5a | What the camera is for, that the picture stays on the device, yes or no. With "no" the game frame can not open the camera at all |
| G4 | Account | tab (only with `?account=1` until the owner has tried it) | What is stored and where, in plain words, before anything is asked. Sign in or make an account with email link, or email and password. Sync state ("Saved to your account 2 minutes ago"). Sign out |
| G5 | Your data | tab | See everything that is stored (a plain list). Download everything (one file). Delete everything: this phone, or this phone and the account. Asked twice, then really done |
| G6 | Privacy (draft) | link in G3, G4, G5, and `/app/privacy.html` | Plain words, what the code does, marked as a draft |
| G7 | Terms (draft) | link, and `/app/terms.html` | Plain words, marked as a draft |

### Not screens, but seen
- Update notice: "A new version is ready" (grown-up side only; on the child side the new version is simply used at the next start).
- Red banner for the grown-up when a file is missing (law "no silent fallbacks").
- Install hint (G3 only; a child is never asked to install anything).

## 4. The child side in detail

- **Friends** (file `public/app/friends.json`, read from the live game pages on main):
  - Nova (the first Nova): Wave `t-wave3`, Freeze `t-freeze`, Up Groove `t-up`, Energy `t-energy`, Magic Moments `t-magic`.
  - New Nova: Wave `nn-wave`, Freeze `nn-freeze`, Up Groove `nn-up`, Energy `nn-energy` (the pages the NN-GAMES job put on main).
  - Rio with Bobo: Up Groove `rio-up`.
  - A game page that a running job renames is changed in this one file only.
- **Games open inside the app**: an inner frame on the same address, with camera allowed. The game's own "All games" door leads back to the app, not to the old door page (the app watches where the frame goes).
- **The games are not edited.** The app watches from outside: is the game ready, did it start, did it end, what did its own log count. See part 6.
- **Stars**: 1 = played more than a minute. 2 = played to the end. 3 = the game itself said "win". Never a number the camera did not count.
- **Sticker book**: one sticker for each game of each friend the first time it is played to the end, plus a few "first time" stickers that the game's own counts prove (first freeze held, first wave caught, ten lifts). No random stickers, no stickers for minutes, none can be lost.
- **What is new**: a new game or friend in `friends.json` since the last visit shows a dot. Nothing else.
- **The promise**: after a game the friend names one thing for next time (from a fixed list per game: the next game not yet played, or the next sticker). It is shown again on C2 at the next visit and kept (skill arrival-and-comeback, part 3.6).
- **No reading needed**: every button is a picture. Words are short and big, and never the only way.
- **Voice in the shell**: none today (no money spent on new lines). The friends' recorded hello lines can be added later by the MAGIC job.

## 5. The grown-up side in detail

- The gate is honest about what it is: a sum keeps a 6 year old out, not a 10 year old who can add. It is called "Grown-ups", never "Parents only, verified". A stronger gate (a code the grown-up chooses) is added when an account exists.
- The dashboard sentences are made only from saved sessions. Examples: "Played 3 days this week, 21 minutes." "Practised: knees, shoulders, the wave." "New this week: held a freeze for the first time." "The camera could not see the knees in 2 of 4 games (the child stood too close)."
- When a game does not report details, the dashboard says so: "This game does not report details yet" and shows only date and minutes.
- The play time cap of the app works like the games' own guard: after the chosen minutes of play in one go, the app opens no game until the break is over. A grown-up can give 5 more minutes. The games' own cap (15 minutes with a break) stays as it is.
- Export: one JSON file with everything on the phone (and from the account when signed in). Delete: removes the app's own keys on the phone, and the keys of the game add-ons (guard, friends shelf, door, magic, log) because they belong to the same family play; with an account also every row in the database and the account itself.

## 6. Saved play: one door

The MAGIC job (lane n40-magic) was to bring `live/memory.js`. On 31 Dec 09:50 UTC that lane did not exist yet on the server, so APP wrote the same small interface in `public/app/memory.js`. Agreement: when MAGIC's file lands, it either imports this file or this file becomes a thin wrapper around it; the storage key and the shapes below stay.

```
NovaMemory (window.NovaMemory, also an ES module)
  children()                      -> [{id, nick, color, friend, game}]
  child(id) / activeChild()       -> one child ("the player" exists from the first visit, with no nickname)
  addChild({nick, color}) / renameChild(id, nick) / removeChild(id) / setActive(id)   (grown-up side only)
  pick({friend, game})            -> remembers the picks of the active child
  startSession({game, friend})    -> session id
  endSession(id, {minutes, stars, finished, won, practised:[...], counts:{...}, unseen:[...], detail:true|false})
  sessions({childId, from, to})   -> saved sessions, newest first
  week(childId, mondayDate)       -> the numbers and sentences of the dashboard
  stickers(childId)               -> [{id, at, isNew}]      markSeen()
  promise(childId)                -> {text, game, madeAt, keptAt}
  settings() / setSettings({capMin, restMin, sound})
  playedToday(childId)            -> minutes (for the cap)
  exportAll()                     -> one plain object
  deleteAll({addons:true})        -> removes everything of the app on this phone
  dump() / applyRemote(rows) / clearGone(ids)  (used by sync only)
  capState(childId) / moreTime(childId, min)   (the break)
  best(childId, game)                          (best stars of a game)
  on('change', fn)
```

How a game reports a session today, without the game being edited:
1. The app opens the game in a frame and notes the time when the game really starts (the game's start button is gone).
2. While it plays, the app reads the game's own log summary (`NLOG.SUM` of add-on `log.js`: starts, steps, counted hits by body part, misses, wins, how it ended) when the page has that add-on.
3. At the end (the game says done, the child goes home, the frame leaves the game) the app calls `endSession` with what was counted.
4. A game without the log add-on (today: `t-magic`, the `nn-` pages) gives date, minutes and "finished or not" only. The dashboard says so.

The better way, for the game lanes when they have time (one line, no rule changed): at the end call `parent.NovaApp && parent.NovaApp.report({...})` or `NovaMemory.endSession(...)`. The app listens for both.

## 7. What is stored where

| What | Where | Leaves the phone? |
|---|---|---|
| Camera picture, body points | memory of the game page only, never written | never |
| Microphone | off in the app | never |
| Nickname(s), colour, picks | phone: `localStorage["nova.app.v1"]` | only after a grown-up made an account |
| Sessions (day, minutes, game, friend, stars, practised, counts, not seen) | same | only with an account |
| Stickers, promise | same (stickers are worked out from sessions) | only with an account |
| Settings (cap, rest, sounds) | same | only with an account |
| Gate: when it was opened, wrong tries | phone, this tab only | never |
| Account: email, password (as a hash) | the sign-in service of the project (Supabase auth) | yes, by the grown-up's own choice |
| Sign-in token | phone: `localStorage["nova.app.auth.v1"]` | sent only to our own database |
| Sync notes (what was already sent, the yes, the choice about adding this phone's play) | phone: `localStorage["nova.app.sync.v1"]` | never |
| The grown-up's answer about the camera (yes, no, ask) | phone, inside `nova.app.v1` settings | never, also not with an account |
| Game add-ons' own keys (guard yes and minutes, friends shelf, door name for this tab, magic, log of the last 5 visits) | phone, as before | never (the log only when a grown-up shares it by hand) |
| Files of the app shell | the phone's cache (service worker) | never |

Not used at all: cookies, analytics, ad code, fonts or scripts from other companies in the app shell. The game pages load two code libraries (three.js, MediaPipe) from a public CDN with fixed versions; that request shows the CDN an internet address, like any web page. Moving them to our own address is on the list (part 11).

## 8. The database

Project: the Lovable project's own Supabase (Postgres 17). Existing: schema `nova_qa` and private bucket `nova-qa` of the QA job. Not touched.
New: schema `nova_app`. Every change is a plain file in `tools/app/db/` (no secrets), in the order of its number.

### Tables
Corrections after the build (the .sql file is the truth): the key of child and session is (owner, id), so two families can use the same id without meeting. Extra fields: family `settings_at`; child `promise_at`, `promise_kept_at`, `made_at`, `changed_at`; session `won`. `consent_at` is set by the database. Names of games, friends and body parts take only letters, digits and `_ . -`. At most 60 child rows for a family, counting removed marks.

`nova_app.family` (one row for one grown-up account)
| Field | Type | Meaning |
|---|---|---|
| owner | uuid, primary key, = the account's id, deleted with the account | whose row |
| consent_at | timestamptz, not null | when the grown-up said yes to storing |
| consent_text | text, not null | the version of the words that were shown ("2026-12-31") |
| cap_min | int, 0 to 120, default 15 | play time cap, minutes a day (0 = off) |
| rest_min | int, 1 to 120, default 10 | rest after the cap |
| sound | boolean, default true | app sounds |
| updated_at | timestamptz | last change (set by the database) |

`nova_app.child`
| Field | Type | Meaning |
|---|---|---|
| id | uuid, primary key (made on the phone) | |
| owner | uuid, not null, the family | |
| nick | text, 0 to 20 characters | nickname the family chose, may be empty |
| color | text, one of a short list | colour of the child's badge |
| friend | text, short | last friend picked |
| game | text, short | last game picked |
| promise | text, up to 120 | the promise for next time |
| promise_game | text, short | which game the promise is about |
| seen_stickers | text[] | sticker ids already looked at |
| updated_at | timestamptz | last change, set by the database |
| deleted_at | timestamptz or null | set when removed, so another phone removes it too; the row is emptied (nick '') at that moment and wiped by "delete everything" |

`nova_app.session` (written once, never changed)
| Field | Type | Meaning |
|---|---|---|
| id | uuid, primary key (made on the phone) | the same session from two phones is one row |
| owner | uuid, not null | |
| child_id | uuid, not null, a child of the same owner | |
| day | date | the local day it was played |
| started_at | timestamptz | start (to order the sessions of a day) |
| minutes | numeric(5,1), 0 to 240 | play time |
| game | text, short | page name, like `t-wave3` |
| friend | text, short | nova, newnova, rio |
| stars | int, 0 to 3 | |
| finished | boolean | played to the end |
| practised | text[], up to 12 short words | body parts and moves |
| counts | jsonb, small (checked: under 2 kB) | what the game counted, by part |
| unseen | text[], up to 12 short words | what the camera could not see |
| detail | boolean | false = the game did not report details |
| created_at | timestamptz | when the row arrived |

No table for stickers: they are worked out from sessions. No device table, no log table, no free text from a child anywhere.

### Rules (row level security, on for every table, forced)
- A signed-in grown-up can read, add, change and delete only rows where `owner` is their own account id. Checked on reading AND on writing, so nobody can write a row into another family.
- `session`: add, read and delete only. No change.
- `child_id` of a session must be a child of the same owner (checked in the database).
- Somebody who is not signed in (the public key alone) gets nothing: no rights at all on the schema.
- Limits in the database: at most 6 children and 5,000 sessions for one family, text lengths as in the tables, so a broken or bad phone cannot fill the database.
- The door for the phone: six small functions in `public`, running with the rights of the caller (so the rules above decide): `nova_app_status`, `nova_app_consent`, `nova_app_push`, `nova_app_pull`, `nova_app_export`, `nova_app_delete_everything`. No views. Reason: this way no setting has to be changed in the dashboard (a new schema would have to be added to "Exposed schemas").
- One function has higher rights: `nova_app.delete_my_account()`. It takes no argument and deletes only the caller's own account.
- Applied to the live database on 31 Dec 2026 (0 rows in it). Checked there: the 13 function bodies are the same as in the file, row rules on and forced on the 3 tables, and with the public key alone every door answers "permission denied" and the tables are not reachable (`tools/app/test/results/live-outsider.txt`).

### Proof
`tools/app/test/rules.*`: a local stand-in of the service with a real Postgres, the same .sql files, three actors: family A, family B, an outsider. Every table and every function: B and the outsider must get nothing and change nothing of A. Results in the report.
Not done on the live service: making accounts. The first real account is the owner's own.

## 9. Sync (local first)

- The phone is the truth while offline. Every child row and every setting carries the time of its last change; sessions are written once and have their own id.
- When signed in and online: send what changed since the last sync, then fetch what changed on the server since the last sync, and merge:
  - sessions: union by id (two phones never destroy each other's sessions);
  - a child or the settings: the newer change wins, field by field is not needed (small rows); a removed child stays removed;
  - when two phones together have more than 6 children, the account takes 6 and the grown-up side shows a warning; nothing is deleted on the phone;
  - the same nickname made on two phones before the first sync becomes two children; the grown-up can remove one (the app never guesses that two children are the same).
- "Delete everything" on one phone: the account is gone; the other phone notices at its next sync and says so on the grown-up side ("This account was deleted", or "You were signed out" when its sign-in had already run out and it can not tell the two apart). Its own play stays on it until the grown-up deletes it there too.
- Signing in on a phone that already has play: the app asks once "Add the play on this phone to your account?" Yes = merge. No = the phone's play stays on the phone only and sync stays off.
- Proof: `tools/app/test/sync.*` with two pretend devices against the stand-in: offline play on both, then sync in both orders; remove on one and change on the other; delete everything.

## 10. Without an account: everything

Play, friends, games, stars, stickers, promise, dashboard, cap, export, delete: all work on the phone alone. An account adds only: the same saved play on a second phone, and a backup. The app never asks a child, never shows the account to a child, and never makes a feature wait for an account.

## 11. The Android road

1. **Today: installable web app.** Manifest, icons from our own characters, service worker, full screen, portrait on phones. From Chrome: menu, "Install app" (or "Add to Home screen"). Camera works as in Chrome.
2. **Today, if the tools download: an Android package** that opens the app full screen: a Trusted Web Activity (the app runs in the phone's own Chrome, so the camera permission and speed are the same as the tested web app). Folder `tools/app/android/`. Needs one small file on the site (`/.well-known/assetlinks.json`) with the fingerprint of the signing key; without it the package still works but shows an address bar.
3. **If Chrome is not on the phone or the store asks for it: Capacitor** (the app inside its own web view; camera needs its own permission code). Prepared as notes only.
4. **Store (needs the owner):** a Google Play developer account, the app in the "Families" programme (rules for children's apps: no ads SDKs that are not certified, a privacy policy, a data safety form, target age), a closed test with real testers before the first release for new personal accounts. iPhone: the installable web app works from Safari ("Add to Home Screen"); a real App Store app needs an Apple developer account and a Mac step.
5. The signing key of the package is made on the build machine and is NOT in the repo. The owner must keep the real one himself. The key made today is a test key.

## 12. Phases

| Phase | What | State |
|---|---|---|
| 0 | This plan and the skill | done today |
| 1 | App shell at `/app/`: first picture, home, friends, games inside the app, after-game card, sticker book, gate, settings, break, offline shell, install | today |
| 2 | Saved play behind one door (`app/memory.js`), sessions from the games' own counts | today |
| 3 | Dashboard, children, export, delete (on the phone) | today |
| 4 | Account and sync behind `?account=1`, tables and rules, tested against a local stand-in | today, not tested with a real account |
| 5 | Android package project, built if the tools download | today (see report) |
| 6 | Privacy and terms drafts | today, as drafts |
| 7 | Owner tries the account himself, the clicks in part 14 are done, flag removed | needs Refael |
| 8 | Games report sessions themselves (one line per game lane), MAGIC's memory.js joined, the friends say hello in the shell with recorded lines | later, with the other lanes |
| 9 | Hebrew (and right-to-left), more languages | later |
| 10 | Lawyer, store account, store listing, closed test with real families | needs money and Refael |
| 11 | Payments (one family plan), only after real children came back by themselves | later |
| 12 | The two code libraries of the games served from our own address; anonymous error and speed report with no child data | later |
| 13 | With the game lanes: a game takes the grown-up's camera answer from the app and starts at once (no second question, no text menu); a "quiet" key the game page reads itself (no test tools, no visitor script) instead of the app closing them from outside; a session report line at the end of each game | later, needs the game lanes |
| 14 | A real name for "New Nova"; recorded hello and well-done lines for the friends in the shell; pictures of the moves on the game cards | later (voice lines cost money) |

## 13. Needs money or Refael

Prices are what is publicly listed as far as known on 31 Dec 2026. "About" = not checked today, check before paying.

| Thing | Why | Price or step |
|---|---|---|
| Google Play developer account | to put the Android app in the store | 25 USD once. Needs the owner's identity check. New personal accounts must run a closed test (about 12 testers, 14 days) before the first public release |
| Apple developer account | only for a real iPhone store app | 99 USD a year. Not needed for now (web app works from Safari) |
| Own domain | a name parents trust, and the Android package is tied to the address | about 10 to 20 USD a year for a .com or .app; connecting it to the Lovable site needs a paid Lovable plan |
| The hosting's own visitor script and cookie | found on the live address: the site builder's hosting adds a script that reports page views and taps, to every page, also the games. The app blocks it on its own pages and mutes it inside games opened from the app; game pages opened directly are still counted | 0 USD if the project has a switch for it (look in the project's settings for analytics); otherwise a host that adds nothing (for example the app's files on the owner's own domain at a plain file host, often free). Must be solved before a store or a lawyer sees it |
| Removing the site builder's badge | the "Edit with Lovable" badge shows on the published site; a store reviewer and a parent will see it | part of a paid Lovable plan (about 25 USD a month, check the current plan page). One switch in the project settings. Not changed by us |
| Legal texts | privacy policy, terms, parental consent wording for children's data; needed before real accounts of families | a lawyer who knows children's privacy (COPPA in the US, GDPR in Europe, the Israeli privacy law). A few hours. Ask for a fixed price |
| Email sending for sign-in | the built-in sender of the sign-in service allows only a few emails an hour and comes from a foreign-looking address | own sender (for example Resend or similar): free small plan, then about 20 USD a month. Needs the domain |
| Payments | subscriptions | Google Play takes 15 % of the first million USD a year for subscriptions; outside the store a card service takes about 3 % plus a small fixed fee. A children's app in the store must use the store's own payment |
| Real voice minutes per player | live talking | about 0.08 to 0.10 USD a minute per child at list prices of the voice service (about, check); and the service's own policy seems to forbid voices of under 18 (open point since 27 Dec). Off in the app |
| Database | accounts and saved play | the project's own database is in the current plan. Saved play is tiny (about 1 kB a session). Cost shows only with many thousands of families |
| Real testers | five families with a child of 6 to 10, their own phones | time, and perhaps a small thank-you |
| A senior developer, once | read the account, rules and sync code before real families use it | 1 to 2 days |
| Signing key for Android | must be the owner's, kept safe, never lost | 0 USD, 10 minutes with the commands in `tools/app/android/README.md` |

## 14. Clicks for the owner (nothing here was changed by us)

Written out in `tools/app/OWNER-CLICKS.md` with the exact places. Seen from outside on 31 Dec: email sign-in is on, confirm email is on, no social logins are on. Short:
1. Sign-in service: allow the address `https://refael-ai-flow.lovable.app/app/` as a place the email link may return to.
2. Sign-in service: check that "confirm email" is on, and that sign-in with email is on. No social logins.
3. Try `/app/?account=1` with your own email. That is the first real account.
4. Tell us it worked. Then the flag comes off.

## 15. Who may touch what (from the three-builds plan)

APP owns: `public/app/*`, `tools/app/*`, database schema `nova_app` and the `public.nova_app_*` doors, and one file `public/.well-known/assetlinks.json` (only when the Android package is used). APP never edits the games, the characters, loading or ending (jobs n34 to n41). APP links to live pages and reads their names from main.

## 15a. State at the end of the first day (31 Dec 2026)
Live at `/app/` (build b7), linked nowhere. Account behind `?account=1`, tables live and empty, first real account not made. Android package built with a test key, not run on a phone. A strict tester scored three rounds; lowest score 3, then 5, then 5; not one person reached 8 on everything, so the app is NOT called commercial ready. What holds the scores now is mostly outside the app's own code: the hosting's badge and visitor script, legal pages, the games' own start menu, no voice. Details: `claude/REPORT-APP-2026-12-31.md` and `tools/app/review/`.

## 16. How it is tested

- `tools/app/test/account.cjs`: the Account screens in a real browser against the local stand-in (make an account by email link, the yes, the question about adding this phone's play, a second device, delete everything). Requests to the live service are blocked and counted: 0.
- `tools/app/test/live.cjs`: the LIVE address, read only: no red banner, the host script refused, nothing sent from the app or from a game opened in it, no test buttons in the game.
- `tools/app/test/walk.cjs`: every screen at 384x693 (x2.81), 390x844, 1536x826, 1366x768; offline and online; first visit and return; pictures in `tools/app/shots/`.
- Install check: manifest fields, icons, service worker answers offline, the start address is inside the scope.
- "Never an old game after an update": a test changes a game file on the test server and the app must serve the new one.
- Row rules and sync: part 8 and 9.
- One helper that did not build it scores as a mother who would pay, a child of 7, an app store reviewer and a privacy reviewer: clear, trust, pretty, fast, safe. Goal 8. At most four rounds. All scores are written down as they were.
