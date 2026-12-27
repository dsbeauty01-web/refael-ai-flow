// Extras (live/mods/extra.js): robot players, stills, clips and cost. 27 Dec 2026.
//   PORT=8986 node tools/n3d/extra/x.cjs robot <page> [wb] [cam: still|shake|none]   -> one robot game to its end, prints what happened (and the extras that fired)
//   PORT=8986 node tools/n3d/extra/x.cjs all                    -> every base page and every -x page with the good and the wrong players (table)
//   PORT=8986 node tools/n3d/extra/x.cjs peek <page> <wb> "<js stop test>" <name> [more seconds]   -> one still
//   PORT=8986 node tools/n3d/extra/x.cjs stills                 -> OUT/stills/*.jpg + OUT/EXTRA-sheet.jpg
//   PORT=8986 node tools/n3d/extra/x.cjs clip up|wave|freeze|energy   -> OUT/extra-<game>.mp4 (at most 150 pictures)
//   PORT=8986 node tools/n3d/extra/x.cjs perf                   -> draw calls, triangles and step time, with and without
// Software graphics here: it proves the look, the rules and the counts, not a phone's speed.
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs'), { spawn } = require('child_process');
const [mode = 'all', ...ARG] = process.argv.slice(2), OUT = process.env.OUT || '/dev/shm/out/extra', PORT = process.env.PORT || 8986;
fs.mkdirSync(OUT + '/stills', { recursive: true });

async function open(cfg, wb = 'good', o = {}) {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, ...(o.page || {}) }); p.setDefaultTimeout(300000);
  const errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('PAGE', e.message, (e.stack || '').slice(0, 500)); });
  p.on('console', m => /error|warn/i.test(m.type()) && !/GL Driver|GPU stall|KHR_parallel|ReadPixels/.test(m.text()) && (errs.push(m.text()), console.log('CON', m.text().slice(0, 400))));
  await p.addInitScript(f => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; if (f) try { localStorage.setItem('nova.friends.v1', f); } catch (e) { } }, o.friends || '');
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto(`http://127.0.0.1:${PORT}/site/live.html?film=1${process.env.QS || ""}${o.nobot ? '' : '&bot=1'}&voice=off&c=${cfg}&wb=${wb}${o.q || ''}`);
  await p.waitForFunction('window.ready', null, { timeout: 300000 }); await p.addStyleTag({ content: '*{transition:none!important}' });
  await p.evaluate(() => {
    const n = __n, R0 = n.renderer.render.bind(n.renderer); let last = '';
    window.D = {
      t: 0, parts: [], stop: null, hm: 0,
      tick(dt) { step(dt); this.t += dt; const k = P.n + P.i; if (k !== last) { this.parts.push(this.t.toFixed(1) + ':' + k); last = k; } },
      run(sec, dt = 1 / 30) { n.renderer.render = () => { }; const end = this.t + sec - 1e-6; while (this.t < end && !(this.stop && this.stop())) this.tick(dt); n.renderer.render = R0; },
      draw() { n.renderer.render = R0; step(1e-5); },
      until(f, max = 400) { this.stop = f; this.run(max); this.stop = null; return this.t; }
    };
  });
  return { b, p, errs };
}
/* a made-up person through the real camera path. still: stands like a statue. shake: never stops moving. */
const fakeCam = (p, kind) => p.evaluate(kind => {
  const c = document.createElement('canvas'); c.width = 480; c.height = 640; c.getContext('2d').fillRect(0, 0, 480, 640);
  for (const [k, v] of [['videoWidth', 480], ['videoHeight', 640], ['readyState', 4]]) Object.defineProperty(c, k, { value: v });
  const at = (x, y) => ({ x: .5 + x, y, z: 0, visibility: .9 });
  __n.fake(c, { detectForVideo(v, now) {
      const t = now / 1000, w = kind === 'shake' ? Math.sin(t * 7) : 0, j = () => (Math.random() - .5) * (window.JIT || .002), k = Array.from({ length: 33 }, () => at(0, .5));
      k[0] = at(0, .22); k[7] = at(-.03, .21); k[8] = at(.03, .21); k[11] = at(-.09, .32); k[12] = at(.09, .32);
      k[13] = at(-.17, .30 - .05 * w); k[14] = at(.17, .30 + .05 * w); k[15] = at(-.20, .18 + .06 * w); k[16] = at(.24, .36 - .08 * w);   // one arm up, one arm out: a shape
      k[23] = at(-.06, .56); k[24] = at(.06, .56); k[25] = at(-.06, .72); k[26] = at(.06, .72); k[27] = at(-.06, .88); k[28] = at(.06, .88);
      for (const q of k) { q.x += j(); q.y += j(); } return { landmarks: [k] };
    } });
}, kind);
const begin = async p => { await p.evaluate('begin(false)'); await p.waitForTimeout(350); };
const shot = async (p, name) => { await p.evaluate('D.draw()'); await p.screenshot({ path: `${OUT}/stills/${name}.jpg`, type: 'jpeg', quality: 90 }); console.log('still', name, JSON.stringify(await p.evaluate('({t:+D.t.toFixed(1),part:P.n,calls:stats.calls,tri:stats.tri})'))); };
const result = p => p.evaluate(() => ({ end: +D.t.toFixed(1), at: P.n, UP: window.UP, WAVE: window.WAVE, steps: (window.STEPS || []).length, extra: (window.EXTRA && EXTRA.log || []).map(x => x.join(' ')).join(' | '), friends: localStorage.getItem('nova.friends.v1'), until: window.UNTIL, ans: window.ANS }));

async function robot(cfg, wb = 'good', cam = 'none', quiet = false) {
  const nobot = cam !== 'none' && cam !== 'bot', { b, p, errs } = await open(cfg, wb, { nobot }); await begin(p); if (nobot && cam !== 'finger') await fakeCam(p, cam);
  await p.evaluate(() => D.until(() => P.n === 'done', 420)); const r = await result(p); r.errs = errs.length; await b.close();
  if (!quiet) console.log(cfg, wb, cam, JSON.stringify(r)); return r;
}

(async () => {
  if (mode === 'robot') await robot(ARG[0], ARG[1], ARG[2]);
  if (mode === 'peek') { const [cfg, wb, cond, name, more = '0', cam = 'none'] = ARG, nobot = cam !== 'none', { b, p } = await open(cfg, wb, { nobot, friends: process.env.FRIENDS }); await begin(p); if (nobot && cam !== 'finger') await fakeCam(p, cam); await p.evaluate(([c, m]) => { D.until(new Function('return ' + c), 400); D.run(+m, 1 / 60); }, [cond, more]); await shot(p, name); console.log(JSON.stringify(await result(p))); await b.close(); }
  if (mode === 'e') { for (const [cam, jit] of [['none', 0], ['shake', .002], ['still', .002], ['still', .01], ['still', .02]]) { const nobot = cam !== 'none', { b, p } = await open('energy-x', 'good', { nobot }); await begin(p); if (nobot) { await p.evaluate(j => { window.JIT = j; }, jit); await fakeCam(p, cam); }
      const r = await p.evaluate(() => { const v = []; D.until(() => P.n === 'dance', 60); for (let i = 0; i < 240; i++) { D.tick(1 / 30); v.push(EXTRA.game.e); } v.sort((a, b) => a - b); return { med: +v[120].toFixed(2), p90: +v[216].toFixed(2), max: +v[239].toFixed(2), charge: +EXTRA.game.charge.toFixed(2), on: EXTRA.A.on }; }); console.log(cam, 'jitter', jit, JSON.stringify(r)); await b.close(); } }
  if (mode === 'all') await require('./runs.cjs').all({ robot });
  if (mode === 'stills') await require('./runs.cjs').stills({ open, begin, fakeCam, shot, OUT, chromium });
  if (mode === 'clip') await require('./runs.cjs').clip({ open, begin, fakeCam, OUT, spawn }, ARG[0]);
  if (mode === 'perf') await require('./runs.cjs').perf({ open, begin, fakeCam });
})();
