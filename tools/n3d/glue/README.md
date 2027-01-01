# GLUE (lane n71, 1 Jan 2027): one game out of the finished parts, original Nova in her lilac room
`play.html?c=nova-game` (her door) -> `g-wave`, `g-freeze`, `g-up`, `g-energy`. Nothing else leads there yet: the owner tries it first. home, t-wave3, t-freeze3, t-energy, t-up, the app are not changed.

| Page | made from ("as") | added |
|---|---|---|
| nova-game | home (numbers of o-home) | glue, aliveface, touchup; arrival = the door of light with her shadow |
| g-wave | t-wave3 | duet (n66), aliveface, glue, touchup |
| g-freeze | o-freeze (n67) | aliveface, glue, touchup |
| g-up | o-up (n67) | groove (n70), aliveface, glue, touchup, the ending of its own (`"ends": {"on": true}`) |
| g-energy | o-energy (n67) | aliveface, glue, touchup |

A fix in a part reaches these pages by itself. `&glue=0`, `&groove=0`, `&aliveface=0`, `&touchup=0`, `&pf=off` switch one part off.
Files: `live/mods/glue.js` (what it does stands at its top), the five page files, small doors behind page keys in `live/mods/ends.js` (search n71) and one line in `play.html` that acts only on these five pages.

**Freeze, the number.** 8 of 8 freezes could not be beaten, so the number is how still his stillest freeze was: 100 minus 100 times the most he moved in it (shoulder widths a second, from the game's own judge), 1 to 99. Its memory is its own ("freeze-ice"). A child with silver freezes only gets his statue, one star and no number.
**Stars** 1 something was seen, 2 most, 3 all: Wave parts 1, 2, all four; Freeze held 1, 4, 7; Up layers 1, 3, 5; Energy levels 1, 2, 3. Kept as the best ("gstars").

Tools (NODE_PATH with playwright, three.js 0.188 in THREE_DIR, tracker package in MP_DIR):
- `road.cjs OUT.mp4` the whole road of one pretend child as one film with sound (rebuilt by `road_mix.py`)
- `walk.cjs [WxH]` the same road in real time, every change of page looked at; `BASE=https://...` = the live site
- `kids.cjs [WxH] [games] [kids]` whole games and their endings: truth, stars, statue, button sizes
- `edge.cjs` camera refused, screen off and on, Again, Bye, an empty room with the real tracker, the next day
- `net.cjs` weight and first picture on a slow line
- of the lanes: `../duet/robots.cjs` with `C=g-wave`, `../playfix/probe.cjs g-freeze ...`, `../playfix/freezesame.cjs t-freeze3 g-freeze`

Traps: a page made with "as" needs its own "arrive" key or there is no arrival (boot.js reads only the page's own file). In tests let the page breathe (small steps), or what loads in the background never comes and the duet says "did not start in time". While the statue stands `window.__uiFace` must be 0, or the camera looks only at her face.
Open: at 360x780 AGAIN and NEXT touch the player's legs in Freeze and Energy (the same on o-freeze, o-energy; not on t-freeze3).
