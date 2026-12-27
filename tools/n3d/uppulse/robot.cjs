// Robot run of the up-pulse game, no person needed.
//   node robot.cjs <mode> [seconds between stills, 0 = none] [WxH] [stop after seconds]
// modes: good | reversed | still | whole | slow | next, and cam (the good robot through the real camera path)
const { chromium } = require('playwright'), fs = require('fs');
const [mode = 'good', every = '0', size = '390x844', cap = '400'] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number), OUT = process.env.SHOTS || '/dev/shm/s';

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', e => console.log('PAGE', e.message, (e.stack || '').slice(0, 500)));
  p.on('console', m => /error/i.test(m.text()) && !/GL Driver/.test(m.text()) && console.log(m.text().slice(0, 600)));
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({
    contentType: 'text/javascript', body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1])
  }));
  const bot = mode === 'cam' ? 'good' : mode;
  await p.goto('http://127.0.0.1:' + (process.env.PORT || 8978) + '/site/live.html?film=1&bot=1&c=' + (process.env.CFG || 'uppulse') + '&wb=' + bot);
  await p.waitForFunction('window.ready', null, { timeout: 90000 });
  await p.addStyleTag({ content: '*{transition:none!important}' });
  await p.evaluate('begin(false)'); await p.waitForTimeout(400);

  // cam: made-up body points go through the engine's camera path (mirror, shoulder-width ruler, visibility)
  if (mode === 'cam') await p.evaluate(() => {
    const c = document.createElement('canvas'); c.width = 480; c.height = 640; c.getContext('2d').fillRect(0, 0, 480, 640);
    for (const [k, v] of [['videoWidth', 480], ['videoHeight', 640], ['readyState', 4]]) Object.defineProperty(c, k, { value: v });
    const sw = .085, A = .75, at = (x, y) => ({ x: .5 + x * sw / A, y: .30 - y * sw, z: 0, visibility: .9 });
    __n.fake(c, { detectForVideo() {
      const y = __n.wv.robotY(), k = Array.from({ length: 33 }, () => at(0, 0));
      k[0] = at(0, y.nose); k[7] = at(-.2, y.ear); k[8] = at(.2, y.ear); k[11] = at(-.5, y.sh); k[12] = at(.5, y.sh);
      k[23] = at(-.3, y.hip); k[24] = at(.3, y.hip); k[25] = at(-.3, y.knee); k[26] = at(.3, y.knee); k[27] = at(-.3, y.ank); k[28] = at(.3, y.ank);
      return { landmarks: [k] };
    } });
  });

  // run in steps of 1/30 s without drawing; note every part change, and how far the hands get into the head
  await p.evaluate(c => {
    window.R0 = __n.renderer.render; window.TT = 0; window.PARTS_ = []; window.HM = 0; let last = '';
    window.runTo = to => {
      __n.renderer.render = () => { };
      while (TT < to && P.n !== 'done' && TT < c) {
        step(1 / 30); TT += 1 / 30; const k = P.n + P.i;
        if (k !== last) { PARTS_.push(TT.toFixed(1) + ':' + k); last = k; }
        HM = Math.max(HM, ...HD);
      }
      return P.n === 'done' || TT >= c;
    };
  }, +cap);
  let i = 0, end = false, t = 0;
  while (!end) {
    t += +every || 9999; end = await p.evaluate(x => runTo(x), t);
    if (+every) {
      await p.evaluate(() => { __n.renderer.render = R0; step(1 / 60); __n.renderer.render = () => { }; });
      await p.screenshot({ path: `${OUT}/${mode}_${String(i++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 86 });
    }
  }
  const r = await p.evaluate(() => ({
    end: +TT.toFixed(1), at: P.n, UP: window.UP, pick: window.PICK, notes: (window.NOTES || []).join(','), calib: window.CALIB,
    steps: STEPS.map(x => x.join(' ')).join(' | '), counts: (window.COUNTS || []).join(''), handInHead: +HM.toFixed(3), parts: PARTS_.join(' ')
  }));
  console.log(mode, JSON.stringify(r));
  await b.close();
})();
