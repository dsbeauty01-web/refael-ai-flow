# ENDINGS: one ending per game, built on memory (lane n47, 31 Dec 2026)

Skill: `SKILL-game-endings.md` (project doc claude/SKILL-game-endings.md). Code: `public/n3d/live/mods/ends.js`, lines and voice in `public/n3d/live/ends/`, memory in `public/n3d/live/memory.js` (`MEM.game`).

**The one key:** the add-on name `"ends"` in a page's `"mods"`. Pages made with `"as"` get it from their base page. `?end=old` brings back the ending the page had before (mods/bye.js, or the game's own card). `mods/bye.js` stays silent on a page that lists `ends`.

| Game | Pages | The ending |
|---|---|---|
| Wave | t-wave3, nn-wave | his own body with his real arm path in gold; beads wrist, elbow, shoulder, sent back; then her secret move |
| Freeze | t-freeze, nn-freeze | his stillest pose as an ice statue; a shelf, one statue a day; "beat N" with his real number |
| Up Groove | t-up, nn-up, rio-up | the song he built plays to the end (Rio: the song's real tracks; Nova: one voice per layer made in code); the missing layer is named |
| Energy | t-energy, nn-energy | his body in gold and his real number against his own last; bolts, then the gold star |
| Magic | t-magic | the animal he became; album of five, one empty place |

What is saved (this device only, `localStorage["nova.memory.v1"].games`): per game the number of endings seen, last and best result, the last five results, what is in the collection, the open promise, secret moves already shown, and for Freeze the stick figures of the shelf (13 body points each). No picture, sound or name.

Tools:
- `film.cjs <page> out.mp4 [v1=.. v2=.. stop1=sec move2=none visits="a,b"]` plays whole games with the pretend players without drawing, then films only the endings picture by picture; the sound is rebuilt by `sound.py` from the ending's own sound record (`ENDS.snd`).
- `voice.py rio|nova` makes the lines in the free voices. `probe.cjs` prints what a game counted. `LINES.md` every line.
- Numbers of the energy ending: the game's own sum of arm and body movement, times ten [CLI-FILL unit].
