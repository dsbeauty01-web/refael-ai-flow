# RIOTALK (lane n74, 2 Jan 2027): Rio hears and answers
Page: o-tree-rio (test copy). One word in the page json: `"riotalk"` in `"mods+"`. `&riotalk=0` = off. rio-up is not changed.
- `mods/riotalk.js` small loader; everything else comes after his hello, so the page starts as before.
- `live/riotalk/talk.js` what the words mean in HIS game, the microphone with its sign, the twelve pictures, yes/no pictures, his listening look. Uses `mods/listen.js` (browser speech recognition) and `mods/live.js` (stop, hold, answer, go on). live.js got three small doors: `live.voice` (folder), `S.vary`, `S.ask`/`S.drop`; without them it works as before.
- `live/riotalk/voice/` 91 lines, free (Kokoro am_puck, the recipe of his other lines): `lines.json` here -> `voice.py`; `HEAR=1` reads them back.
- No word of the child goes into an event, the Log or storage. His name lives in the page only.
Tests (pretend voices, test clock; three.js 0.188 unpacked in THREE_DIR, default /dev/shm/t/package/): `talk.cjs [size] [case]` every wish, `same.cjs` the game counts the same, `shots.cjs`, `film.cjs` (film with sound, `kid.py` makes the pretend child), `live.cjs` the live page on its own clock.
Traps: his own clock `RUP.c` runs on during a hold, so talk.js takes the time back and stops the judge; `tell()` of rioup calls shh() after Next/Again, so an answer starts .1 s later; `settle` is short (.7 s) for a whole sentence and long (1.7 s) for an open one.
Open live talk (ElevenLabs agent) is not built for Rio: see claude/REPORT-RIOTALK-2027-01-02.md.
