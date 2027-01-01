# SHOW (lane n51, 1 Jan 2027)

## Films of an ending per kind of child
`node tools/n3d/show/film.cjs <page> <out.mp4> kid=cooperative|wild|still|gone [visits="first visit,second visit"] [lead=10] [tail=2] [dpr=2] [fps=20]`

Each visit: the last `lead` seconds of the game, then the whole ending to the buttons; then the same child's next visit (the device's memory is carried over, one day later).
Built on `tools/n3d/ends/film.cjs` (same pretend players, same test clock). Needs what `tools/n3d/test` needs, and python with numpy and soundfile.

- cooperative: the test library's good Freeze player.
- wild: moves in most freezes (holds only those in `holds=3,6`, counted with the try-out freeze), is out of the picture for `away=62-74` seconds of the game, does the last move too late (visit 1) or not at all (visit 2).
- still: stands still the whole game and never dances. gone: nobody.
- The caption in the corner is drawn by the film tool, not by the game.
- Sound: this machine has no sound card. `sound.py` rebuilds the track from two records of the page itself: the engine's own sound log for the game part (song with its place and loudness, every line and sound by name, the Freeze answer sounds by their formulas) and `ENDS.snd` for the ending. Nobody has listened to it.
- The ending begins a moment of real time after the game says "done", so the length of the game is measured first in a throw-away run.

## New Nova first (same lane)
- App: `public/app/friends.json`, the first friend in the list is the default. New Nova (id `newnova`) is shown as "Nova", the first Nova (id `nova`) as "First Nova". Once per device a child whose saved friend was the first Nova (the old default) meets New Nova (`nova.app.nn1`).
- Games home page: `c=home` opens New Nova's door `c=nn-home` (one line in `play.html`), unless the family chose the first Nova with the picture button on the door (`"door": {"other": {...}}`, kept as `localStorage["nova.friend.v1"]`) or the address has `&who=first`. Test tools (`film=1`, `bot=1`) get the page they ask for.
- Nothing was deleted: t-wave3, t-freeze, t-up, t-energy, t-wave and the first Nova's door are as before.
