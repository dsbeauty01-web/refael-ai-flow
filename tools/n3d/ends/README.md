# ENDINGS: one ending per game, built on memory (lane n47, 31 Dec 2026)

Skill: `SKILL-game-endings.md` (project doc claude/SKILL-game-endings.md). Code: `public/n3d/live/mods/ends.js`, lines and voice in `public/n3d/live/ends/`, memory in `public/n3d/live/memory.js` (`MEM.game`).

**The one key:** the add-on name `"ends"` in a page's `"mods"`. Pages made with `"as"` get it from their base page. `?end=old` brings back the ending the page had before (mods/bye.js, or the game's own card). `mods/bye.js` stays silent on a page that lists `ends`.

| Game | Pages | The ending |
|---|---|---|
| Wave | t-wave3, nn-wave | his own body with his real arm path in gold (from the second visit last time's wave runs under it as a pale trail, with his own last number); beads wrist, elbow, shoulder, sent back; then her secret move |
| Freeze | t-freeze, nn-freeze | his stillest pose as an ice statue; a shelf, one statue a day; "beat N" with his real number |
| Up Groove | t-up, nn-up, rio-up | HIS body in gold bounces to the song he built (Rio: the song's real tracks; Nova: one voice per layer made in code); the number is his best run of lifts in a row; five layer discs, the missing layer is named. A layer = a part of the body in which the camera counted a lift, and one for a real row in the free dance |
| Energy | t-energy, nn-energy | his body in gold and his real number against his own last; bolts, then the gold star: a star that stands ON his bar a little behind where he got (85 % [CLI-FILL]), nothing to read |
| Magic | t-magic | HE as the animal: his wildest pose of the game, big, with the animal's face, tail, claws or wings and its own stance; album of five, one empty place |

What is saved (this device only, `localStorage["nova.memory.v1"].games`): per game the number of endings seen, last and best result, the last five results, what is in the collection, the open promise, secret moves already shown, and for Freeze the stick figures of the shelf (13 body points each). No picture, sound or name.

Tools:
- `film.cjs <page> out.mp4 [v1=.. v2=.. stop1=sec move2=none visits="a,b"]` plays whole games with the pretend players without drawing, then films only the endings picture by picture; the sound is rebuilt by `sound.py` from the ending's own sound record (`ENDS.snd`).
- `voice.py rio|nova` makes the lines in the free voices. `probe.cjs` prints what a game counted. `LINES.md` every line.
- Numbers of the energy ending: the game's own sum of arm and body movement, times ten [CLI-FILL unit].

**Round two (1 Jan 2027).** The order of beats is the game's own: Wave and Up Groove collect first (the bead and the layers land with the reward, then she speaks); Freeze, Energy and Magic speak first. In Up Groove, Energy and Magic the last move is done by HIS own figure (no grey stand-in). `film.cjs rio-up` uses Rio's own pretend children (`tools/n3d/riohd/kid.js`: cooperative, leaver, shy ...). Saved in addition: Up Groove `u: 2` (the number is now his best run in a row; older saves start again at 0), Wave `rib` (24 points of his last arm path) and `lastN`.

**After the outside judges (1 Jan 2027).** Rio now really moves in his ending (`window.RIO` is an object; the old call never reached him). Up Groove replays the child's own last 1.7 s of movement at his best run (20 poses of 13 points, kept only for the ending, not saved). When all layers are his, Up Groove promises "beat N in a row" (his own number), kept with "YOU DID IT!". "I PROMISED!" stands only while she says it. Energy's round-two ending (star on the bar, `p_energy_star`) waits behind `?end=new`: a blind judge scored it below the live one. Up Groove (t-up, nn-up, rio-up) still waits behind `?end=new` (`"ends": {"on": false}`): 6.8 and 6.0, below the 7.3 asked for.
