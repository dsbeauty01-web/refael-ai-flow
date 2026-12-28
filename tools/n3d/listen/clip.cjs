#!/usr/bin/env node
/* A short film of "she hears" on the door page: the mic is tapped, a name and a game are SPOKEN (pretend recognizer, fake.js).
   NODE_PATH=... OUT=/dev/shm/out node tools/n3d/listen/clip.cjs   ->  OUT/Nova-hears.mp4 (no sound) */
const L = require('../test/lib.cjs'), fs = require('fs'), path = require('path'), { spawnSync } = require('child_process'), OUT = process.env.OUT || '/dev/shm/out', FPS = 15, D = OUT + '/frames-hears';
(async () => { fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true }); const srv = await L.serve(0), P = await L.open({ c: 'home', size: '390x844', port: srv.port, init: { content: fs.readFileSync(path.join(__dirname, 'fake.js'), 'utf8') }, noReady: true }), p = P.p;
  await p.waitForFunction('window.ready === true', null, { timeout: 120000 }); await L.hooks(p); await p.evaluate(() => { window.__doorGo = () => { }; }); await L.begin(P); let k = 0;
  const go = async sec => { for (let i = 0; i < sec * FPS; i++) { await p.evaluate(x => QA.run(x), 1 / FPS); await L.still(P, `${D}/f${String(k++).padStart(4, '0')}.jpg`); } };
  const free = async () => { for (let i = 0; i < 90; i++) { await go(1 / FPS); if (!await p.evaluate('__n.api.talking')) break; } await go(1.4); };
  const speak = async t => { const w = t.split(' '); for (let i = 1; i <= w.length; i++) { await p.evaluate(x => FAKE.interim(x), w.slice(0, i).join(' ')); await go(.3); } await p.evaluate(x => FAKE.final(x), t); };
  await go(1.2); await p.click('#lmic'); await go(.5); await free(); await speak('my name is Maya'); await go(1); await free(); await speak('I want the wave please'); await go(2.6);
  const f = OUT + '/Nova-hears.mp4', r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', D + '/f%04d.jpg', '-c:v', 'libx264', '-crf', '23', '-pix_fmt', 'yuv420p', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', f]); console.log(f, r.status === 0 ? 'ok' : String(r.stderr), k, 'frames'); fs.rmSync(D, { recursive: true, force: true }); await P.close(); await L.closeBrowser(); process.exit(0); })();
