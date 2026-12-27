#!/usr/bin/env node
/* Stills of any page at any size, at given game seconds:  node tools/n3d/door/shots.cjs <page> <WxH> <sec,sec,...> [extra address parameters] [js to run before each still]
   Used to check that the door and chat parts do not cover the games' own buttons. Files: $OUT/<page>-<size>-t<sec>.jpg */
const { chromium } = require('playwright'), fs = require('fs');
const [cfg, size = '390x844', secs = '14', extra = '', js = ''] = process.argv.slice(2), [w, h] = size.split('x').map(Number), PORT = process.env.PORT || 8981, OUT = process.env.OUT || '/dev/shm/out/door', TAG = process.env.TAG || '';
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: w, height: h } }), err = [];
  p.on('pageerror', e => err.push(e.message.slice(0, 160))); p.on('console', m => m.type() === 'error' && !/GL Driver/.test(m.text()) && err.push(m.text().slice(0, 160)));
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto(`http://127.0.0.1:${PORT}/site/play.html?film=1&bot=1&voice=off&c=${cfg}${extra ? '&' + extra : ''}`); await p.waitForFunction('window.ready', null, { timeout: 120000 }).catch(() => err.push('NOT READY'));
  await p.addStyleTag({ content: '*{transition:none!important}' }); await p.evaluate('begin(false)'); let t = 0;
  for (const s of secs.split(',').map(Number)) { await p.evaluate(d => { const R0 = __n.renderer.render; __n.renderer.render = () => { }; for (let i = 0; i < d * 30; i++) step(1 / 30); __n.renderer.render = R0; step(1 / 60); }, s - t); t = s; if (js) await p.evaluate(js); await p.screenshot({ path: `${OUT}/${cfg}-${size}${TAG}-t${s}.jpg`, type: 'jpeg', quality: 82 }); }
  console.log(cfg, size, 'part', await p.evaluate('P.n'), 'errors', JSON.stringify(err.slice(0, 3))); await b.close(); })();
