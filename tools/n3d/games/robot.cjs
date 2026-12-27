// Robot run of any game page to its end (the engine's own robot player, no camera): node robot.cjs <page json name> [good|still] [play|live] [WxH]
//   PORT=8983 node robot.cjs t-energy still      -> prints the end time, the standard events that fired, the result. Exit code 1 when the game did not end.
const { chromium } = require('playwright'), fs = require('fs');
const [cfg = 't-energy', wb = 'good', page = 'play', size = '390x844'] = process.argv.slice(2), [w, h] = size.split('x').map(Number), PORT = process.env.PORT || 8983;
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: w, height: h } }), err = [];
  p.on('pageerror', e => err.push(e.message.slice(0, 160))); p.on('console', m => m.type() === 'error' && !/GL Driver|favicon|404/.test(m.text()) && err.push(m.text().slice(0, 160)));
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto(`http://127.0.0.1:${PORT}/site/${page}.html?film=1&bot=1&voice=off&c=${cfg}&wb=${wb}`); await p.waitForFunction('window.ready', null, { timeout: 120000 });
  await p.evaluate('begin(false)'); await p.waitForTimeout(300);
  const r = await p.evaluate(() => { const EV = {}, say = []; for (const n of ['lift', 'miss', 'streak', 'step', 'stepdone', 'win', 'freeze', 'held', 'level', 'help', 'moveon']) __n.api.on(n, () => EV[n] = (EV[n] || 0) + 1); __n.api.on('say', d => say.push(d.n)); __n.api.on('big', d => say.push('[' + d.t + ']'));
    const R0 = __n.renderer.render; __n.renderer.render = () => { }; let t = 0; while (P.n !== 'done' && t < 500) { step(1 / 30); t += 1 / 30; } __n.renderer.render = R0; step(1 / 60);
    return { end: +t.toFixed(0), at: P.n, events: EV, said: say.join(' '), ENERGY: window.ENERGY && ENERGY.result, WAVE: window.WAVE, FRZ: window.FRZ }; });
  console.log(cfg, wb, page, JSON.stringify(r), 'errors', JSON.stringify(err.slice(0, 3))); await b.close(); process.exit(r.at === 'done' ? 0 : 1); })();
