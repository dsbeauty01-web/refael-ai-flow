// Up Groove at a desk: a pretend player sitting close, hips and legs out of the picture. node desk.cjs <good|still|far> [cfg] [page]
const { chromium } = require('playwright'), fs = require('fs');
const [mode = 'good', CFG = 't-up', PAGE = 'play.html'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGE', e.message, (e.stack || '').slice(0, 400)));
  p.on('console', m => /error/i.test(m.text()) && !/GL Driver/.test(m.text()) && console.log(m.text().slice(0, 400)));
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8978}/site/${PAGE}?film=1&bot=1&voice=off&c=${CFG}&wb=${mode === 'still' ? 'still' : 'good'}`);
  await p.waitForFunction('window.ready', null, { timeout: 90000 });
  await p.addStyleTag({ content: '*{transition:none!important}' });
  await p.evaluate('begin(false)'); await p.waitForTimeout(400);
  await p.evaluate(mode => {
    const c = document.createElement('canvas'); c.width = 640; c.height = 480; const g = c.getContext('2d'); g.fillStyle = '#345'; g.fillRect(0, 0, 640, 480);
    for (const [k, v] of [['videoWidth', 640], ['videoHeight', 480], ['readyState', 4]]) Object.defineProperty(c, k, { value: v });
    const far = mode === 'far', sw = far ? .085 : .30, A = 640 / 480, y0 = far ? .30 : .62;
    let s = 3; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647 - .5) * .004;
    const at = (x, y, v = .93) => ({ x: .5 + x * sw / A + rnd(), y: y0 - y * sw + rnd(), z: 0, visibility: v });
    __n.fake(c, { detectForVideo() {
      const y = __n.wv.robotY(), k = Array.from({ length: 33 }, () => at(0, 0));
      k[0] = at(0, y.nose); k[7] = at(-.2, y.ear); k[8] = at(.2, y.ear); k[11] = at(-.5, y.sh); k[12] = at(.5, y.sh);
      k[13] = at(-.6, y.sh - .7); k[14] = at(.6, y.sh - .7); k[15] = at(-.5, y.sh - 1.3, far ? .9 : .2); k[16] = at(.5, y.sh - 1.3, far ? .9 : .2);
      const lv = far ? .9 : .12;
      k[23] = at(-.3, y.hip, lv); k[24] = at(.3, y.hip, lv); k[25] = at(-.3, y.knee, lv); k[26] = at(.3, y.knee, lv); k[27] = at(-.3, y.ank, lv); k[28] = at(.3, y.ank, lv);
      return { landmarks: [k] };
    } });
    window.TT = 0; window.R0 = __n.renderer.render; window.EV = [];
    for (const n of ['lift', 'miss', 'step', 'stepdone', 'win']) __n.api.on(n, d => EV.push([+TT.toFixed(1), n, d.id || d.part || '', d.grade || '']));
    window.runTo = to => { __n.renderer.render = () => { }; while (TT < to && P.n !== 'done' && TT < 400) { step(1 / 30); TT += 1 / 30; } __n.renderer.render = R0; return P.n === 'done' || TT >= 400; };
  }, mode);
  let t = 0, end = false, i = 0;
  while (!end) { t += 30; end = await p.evaluate(x => runTo(x), t); if (i < 6) { await p.evaluate(() => { step(1 / 60); }); await p.screenshot({ path: `/dev/shm/o/desk_${mode}_${i++}.jpg`, type: 'jpeg', quality: 80 }); } }
  const r = await p.evaluate(() => ({ end: +TT.toFixed(1), at: P.n, UP: window.UP, pick: window.PICK, notes: (window.NOTES || []).join(','), steps: (window.STEPS || []).map(x => x.slice(0, 4).join(' ')).join(' | '),
    lifts: EV.filter(e => e[1] === 'lift').reduce((a, e) => (a[e[2]] = (a[e[2]] || 0) + 1, a), {}), ev: EV.filter(e => e[1] !== 'lift' && e[1] !== 'miss').map(e => e.join(' ')).join(', ') }));
  console.log(mode, JSON.stringify(r)); await b.close();
})();
