# Add-on parts for the live character engine
A page lists them in its json: `"mods": ["fx", "brain"]`. The engine loads `live/mods/<name>.js` after the character and the game are ready and calls
`export async function make(API)`. Return an object; every member is optional:
- `before(dt)`  every picture, before the body is posed
- `after(dt)`   every picture, after the body and face are set (bones are final here)
- `draw(renderer, cam)`  after the scene is drawn (overlays)
`API` is the same object a game gets (see `engine.js`, search "API = {"). Useful members:
scene, cam, renderer, T (three), B (bones by name), root, lights {hemi,key,fill,rim,rim2}, bg (room shader: uniforms beat, gold, ice),
pose/arm/body/hip/turn/blend, MV (moves), dance(name, beat), go(fn, fade), mover(name), say(line), snd(name, vol), big(text, colour, sec),
burst(n,x,y,z,power), setMouth(cues, seconds) (cues = [[time, 'A'..'H' or 'X']], null = close), talking, mo(shapeName, value), faces,
part {n,t,i}, pl / sm / full (what the camera sees of the player), beat(), play(), halt(), clock, AC (audio, after the first tap), sound(),
CFG (the page json), Q (address bar), FILM, BOT, phone, level (0 fast phone .. 2 slow phone), started, game, vid, $ (getElementById).
Events: `API.on(name, fn)`, `API.fire(name, data)`.
Fired by the engine: `start {src}`, `done {}`, `say {n,t,d}`, `snd {n,g}`, `big {t,c,d}`, `burst {n,x,y,z,pw}`, `beat {n,bps}`, `freeze {i}`, `held {i, good (true, false or null = not measured), m}`.
Fired by games (contract, 27 Dec 2026): `lift {part, grade:'perfect'|'good'|'ok', n}`, `miss {part, why}`, `streak {n}`, `step {id, i, of}`, `stepdone {id}`, `win {}`.
Rules: a mod never throws at load when its data is missing (show a red banner, no silent fallback); it must not change a page that does not list it;
keep the phone budget (about 4 extra draw calls, 2 ms a picture); respect `prefers-reduced-motion`.
