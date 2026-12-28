# Listen lane (28 Dec 2026): she hears, the free layer
The add-on: `public/n3d/live/mods/listen.js`. The contract: `public/n3d/live/mods/README.md`, section "listen.js".

```
NODE_PATH=/opt/npm-tools/node_modules node tools/n3d/listen/robot.cjs 390x844        everything, with stills in /dev/shm/out/listen
NODE_PATH=/opt/npm-tools/node_modules node tools/n3d/listen/robot.cjs 1280x720 0 door game   only these parts, no stills
```
Parts: `door` (name and game by voice, every game), `game` (chat intents, nonsense, her own speech, echo, never-final text, music words, tired, all games),
`cannot` (no recognition, refused microphone, dead service), `tab` (hidden tab, service ends by itself, tap off), `layout` (the bubble in pixels on every page).

Headless Chromium has no speech service. `fake.js` is a pretend recognizer: the robot says a phrase word by word and then final, the way Chrome gives it
(`FAKE.interim(text)`, `FAKE.final(text, sureness)`, `FAKE.phrase(text)`, `FAKE.mode = 'refuse' | 'dead'`, `FAKE.end()`). Everything behind it is the real page.

What the robot cannot prove (only a real phone can): how well the browser's speech service hears a child over music, the start beep of Chrome on Android,
Safari's limits on an iPhone, in-app browsers. See the lane report.

`clip.cjs` films it: the mic is tapped, a name and a game are spoken by the pretend recognizer (Nova-hears.mp4, no sound).
