**HELD since 1 Jan 2027, 13:31 UTC: read OWNER-HOLD.md first. All four words stand in "back": app and door open the classic games until the owner himself says yes.**

# SWITCH (lane n64, 1 Jan 2027): which game a child gets
One list: `public/n3d/live/games.json`. First page of each pair = the game, second = the classic one. Put a word into `"back"` (for example `"back": ["wave"]`) and the app and the games door open the classic page again. Direct links never change.

- `live/switch.js` (loaded by play.html): reads the list; `SWITCH.to(page)` is asked by mods/door.js; the small link "Classic version" on the start screen of a new game, "New version" on a classic page when this device chose classic ("nova.classic.v1"); the watch over weak phones ("nova.speed.v1", 7 days); Wave goes to the classic Wave by itself when the device cannot cut the child out; tells the app that a game was finished.
- `app/app.js`: `realPage(page)`. friends.json keeps the old ids (nn-wave ...), because stars, stickers and the promise hang on them. Do not put the new names in there.
- Weak phone: `SIG.ease(1..3)` in mods/sig-crew.js (60, 40, 24 dancers, smaller sheet with four delays) and mods/sig-freeze.js (flakes, facets, double edge, edge). Steps: a probe of the sheet before the start (over 9 ms = 1, over 20 ms = 2), then two seconds in a row under 24 pictures a second = one step more. Try with `&ease=1`.
- The look: the three whole pages have no "as", so the engine had to read the key "look" for them too (one block in engine.js). `?look=new`, `?look=today`.

Tests: `road.cjs` (door, app, link, cam; three sizes; BASE= for the live site), `freeze-same.cjs` (song, rules, timing of freeze-world against nn-freeze), `bench.cjs` (work of one picture at each step), and the two lanes' own robots (`../together/robots.cjs`, `../signature/all.sh`).

While the hold is on, `road.cjs door` and `road.cjs app` expect the new games and fail on purpose; `link` and `cam` still pass.
