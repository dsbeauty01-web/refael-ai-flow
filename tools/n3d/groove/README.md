# GROOVE (lane n70, 1 Jan 2027): original Nova dances the Up Groove of her first film
Test page: `play.html?c=o-groove` (a copy of t-up). `?groove=0` = the page as before. Real t-up not changed.

**For GLUE, one line in the page json:** put `"groove"` at the end of `"mods"` (after the page's own, before alive and touchup) and add `"groove": {}`.
Settings (all optional): `dance` 1/0, `lesson` 1/0, `half` 1 = the dance song is counted in twos (one bounce = one count), `deep` 1.5 = how much bigger the drop is in "all of it", `warp` [up, down, stop, rise] as parts of a lesson count.

## The film
dance-project `pre-upgroove.mp4` (23.8 s, 30 a second). Why this one: `docs/GAMES-3.md` names the body of the Up Groove game `nova_upgroove` (23.8 s) and the legacy app plays this file under that name. `groove-1080` was made later with prompts for other games. The film is never copied here.
What it shows: 100.4 beats a minute, one bounce in TWO beats: she is up and holds (about .5 s), drops (.25 s), stops sharp at the bottom (under .1 s), snaps up (.3 s) and ARRIVES UP ON THE BEAT. Five phrases: calm, leaning to the side, hands on the hips, deep with the hand sign, side again.

## Files
- `public/n3d/live/mods/groove.js`, `live/groove/nova.bin|json`, `live/o-groove.json`.
- `track.py`, `fit.py`, `retarget.py`, `qa.py`, `loop.py`: copies of tools/n3d/motion (branch lane/n49-motion, round 9) made ready for the Ellie rig (`CHAR=ellie`). New switches: fit `TILT` (the camera looks level in this film; left free it ran to 20 degrees), retarget `PLACE`, `KX`, `KB` (a bent arm's hand and elbow land on the same place of HER body, measured from the middle of the shoulders), `OUT` (hanging hands a little further out: her hips are narrower than the hoodie), `ZK` (depth of a bent arm from the film).
- `mkbeats.py` when every bounce arrives up, falls, stops. `pack.py` rows for the page, and what the film cannot tell or the tracker misreads, set by hand and written there: lean, chest rounding in the drop, finger shapes a phrase, two stances with one lifted step, clean standing legs.
- `qaup.cjs` films the page from the film's camera, `still.cjs`, `side.cjs`, `lesson.cjs` stills, `sbs.sh` side by side, `jam.cjs` = does the page's judge count, does "up" land on the count, do the feet slide.
- Work folder /dev/shm/g (env.sh). Models and the Python set-up: tools/n3d/motion/README.md on lane/n49-motion.

## Traps
- The dance song is 100 a minute and the page counted every beat. His bounce takes two. `API.useSong` is wrapped so the song of the dance is counted in twos; the judge, lights and words then follow by themselves. The dance is 32 counts as before, so it lasts 38 s, not 19.
- try.js moves her nearer to a child who stands still. In the dance that made her glide on standing feet: held back while she dances.
- Her collar bones are 5 cm: a big shrug turned them in and the body got thin. They turn less and the shoulder goes straight up.
