// stills of the alive add-on: a standing pretend player who comes in, raises a hand, waves, leaves, comes back
const { chromium } = require('playwright'), fs = require('fs');
const CFG = process.argv[2] || 't-up';
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGE', e.message, (e.stack || '').slice(0, 400)));
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8978}/site/play.html?film=1&bot=1&voice=off&c=${CFG}&wb=still`);
  await p.waitForFunction('window.ready', null, { timeout: 90000 }); await p.addStyleTag({ content: '*{transition:none!important}' });
  await p.evaluate('begin(false)'); await p.waitForTimeout(300);
  await p.evaluate(() => {
    const c = document.createElement('canvas'); c.width = 640; c.height = 480; c.getContext('2d').fillRect(0, 0, 640, 480);
    for (const [k, v] of [['videoWidth', 640], ['videoHeight', 480], ['readyState', 4]]) Object.defineProperty(c, k, { value: v });
    window.ACT = 'stand'; window.TT = 0; const sw = .085, A = 640 / 480, at = (x, y, v = .93) => ({ x: .5 + x * sw / A, y: .30 - y * sw, z: 0, visibility: v });
    __n.fake(c, { detectForVideo() {
      if (ACT === 'gone') return { landmarks: [] };
      const y = __n.wv.robotY(), k = Array.from({ length: 33 }, () => at(0, 0));
      k[0] = at(0, y.nose); k[7] = at(-.2, y.ear); k[8] = at(.2, y.ear); k[11] = at(-.5, y.sh); k[12] = at(.5, y.sh);
      k[13] = at(-.6, y.sh - .7); k[14] = at(.6, y.sh - .7); k[15] = at(-.55, y.sh - 1.3); k[16] = at(.55, y.sh - 1.3);
      if (ACT === 'hand' || ACT === 'wave') { const wx = ACT === 'wave' ? Math.sin(TT * 9) * .5 : 0; k[13] = at(-1.0, y.sh + .3); k[15] = at(-1.3 + wx, y.sh + 1.1); }
      k[23] = at(-.3, y.hip); k[24] = at(.3, y.hip); k[25] = at(-.3, y.knee); k[26] = at(.3, y.knee); k[27] = at(-.3, y.ank); k[28] = at(.3, y.ank);
      return { landmarks: [k] };
    } });
    window.R0 = __n.renderer.render;
    window.runTo = to => { __n.renderer.render = () => { }; while (TT < to) { step(1 / 30); TT += 1 / 30; } __n.renderer.render = R0; step(1 / 60); };
  });
  const plan = [[6, 'stand', 'a_idle'], [9.5, 'hand', 'b_hand'], [10.6, 'wave', 'c_wave1'], [11.75, 'wave', 'd_wave2'], [12.2, 'stand', 'd_wave3'], [14, 'stand', 'e_after'], [17.5, 'gone', 'f_gone'], [18.3, 'stand', 'g_back']];
  for (const [t, act, name] of plan) { await p.evaluate(a => { ACT = a; }, act); await p.evaluate(x => runTo(x), t); await p.screenshot({ path: `/dev/shm/o/al_${name}.jpg`, type: 'jpeg', quality: 82, clip: { x: 390, y: 0, width: 500, height: 500 } });
    console.log(name, await p.evaluate(() => JSON.stringify({ part: P.n, seen: __n.api.pl.seen, wave: +ALIVE.wave.toFixed(2), start: +ALIVE.start.toFixed(2), search: +ALIVE.search.toFixed(2), hand: +ALIVE.hand.toFixed(2), log: ALIVE.log }))); }
  await b.close();
})();
