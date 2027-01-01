# TOUCHUP (lane n68, 1 Jan 2027)
Same Nova, same lilac room, finished better. One add-on `live/mods/touchup.js`, two finished room pictures `live/touchup/room.webp`, `room-rio.webp` (made from `plate_w.jpg`, `plate_film.jpg` by `plate.py`, by numbers only).
Shown on copies only: `c=o-look` (t-wave3), `c=o-home` (home), `c=o-rio` (rio-up). `&touchup=0` = as before, `&touchup=1` = stays on even on the slowest step.

**To use it on another original Nova page (n66, n67): one line in the page json: `"mods+": ["touchup"]` on a page made with `"as"`, or `"touchup"` as the LAST word of `"mods"`.**
Optional `"touchup": {"pals": {"rabbit": [-0.25, 1.05, 0.36], "monster": [1.25, 1.05, 0.3]}}` = the friends step out of a close picture instead of being cut by its edge. Turn one part off: `"room": 0`, `"sharp": 0`.

- `shots.cjs` pictures at the same moment; `sheet.py` the before and after sheet; `tests.cjs` the 21 wave players on the copy; `speed.cjs` page work at a processor slowed 4 times, before and after in turns.
- Never draw a picture of a page on a computer without a graphics card without `film=1` or `&touchup=1`: the engine falls to its lowest step there and the touch-up goes off, as on a weak phone.
