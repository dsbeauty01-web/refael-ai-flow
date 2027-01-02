# GROOVE2 (lane n79, 2 Jan 2027): original Nova dances the Up Groove like her first film
Test page `play.html?c=o-groove2` (o-groove in the treehouse, with `aliveface` and `touchup`). `&groove2=0` = without this dance. Linked nowhere. o-groove and `mods/groove.js` are not changed.
Takes over from `tools/n3d/groove`: feet, finger shapes and the two foot positions. New: everything from the hips up, and the arms from 8.7 to 18.5 s.

## Steps (film frames and the film's points stay outside this repo)
1. `picture.py FRAMES out.npz`: reads the film picture by picture without a body model: collar, hem of the hoodie (3 places), shoulder outline, face. `../groove/track.py qa` gives the tracker's points.
2. `solve.py`: turns only, no bone gets longer. Hips = the two middle readings of four (hem, mean hem, tracker, collar), so one wrong reading does not count. `gain=gain.json` closes every one of the 18 drops to the film's own depth. Chest = place and height of the collar over the hips; shoulder line = the film's; arms by two-bone solve with the elbow where the film shows it; 13.2 to 14.3 s (hands on the hips, loose fist, sign) set by hand from the pictures; hanging arms = a spring behind the chest; `adj.json` = arrival on the count.
3. `film.cjs bones|stills|movie` films her on her page at the film's seconds (`SIDE=1` from the side), `check.py` = anything sudden, feet, knees; `jam.cjs` = judge, beat, feet on the page; `sizes.cjs`, `weight.cjs`. Her film alone: `out/nova-groove2.mp4`.

## Traps
- The tracker reads the film's ankles 10 to 26 pixels lower in every drop (the trousers fold): depth measured against the ankle comes out too small. Measure against the floor.
- The film's collar and hem go down together (difference under 0.2 picture). "Hips first, chest later" is to the SIDE in this film: the hips swing while the collar nearly stands still. Her trunk is 30 % shorter, so the same angle gives too little: take the distance.
- One film from the front shows no depth: how far hands and elbows are from the body is a choice, checked from the side.
- Still pictures in film mode show a black strip under her feet: the floor mirror has no picture from the moment before. Films and the live page do not.
