#!/usr/bin/env node
/* same moment, same page, with and without the key: node shots.cjs <page> <out prefix> <WxH> <t1,t2,..> [extra address] [pixels a point] [js after every run]
   Writes <prefix>-<t>.png (the whole screen) and <prefix>-<t>-face.png (her face, cut from a picture drawn 3 times as sharp). */
const R = require('../wave3/robots.cjs'), L = R.L, [c, out, size, ts, extra = '', px = '1.5', js = ''] = process.argv.slice(2);
(async () => { const srv = await L.serve(0), wave = /wave|o-look/.test(c); let P;
  if (wave) P = await R.open('cooperative', srv.port, { c, size, extra }); else { P = await L.open({ c, size, port: srv.port, bot: false, wb: '', extra }); await L.begin(P, false); }
  const p = P.p; for (const t of ts.split(',').map(Number)) { await p.evaluate(t => QA.run(Math.max(.05, t - QA.t)), t); if (js) console.log(await p.evaluate(js));
    await p.evaluate(x => { const r = __n.renderer; r.setPixelRatio(window.TOUCHUP && TOUCHUP.px ? Math.min(2, Math.max(x, TOUCHUP.px)) : x); QA.draw(); }, +px); await p.waitForTimeout(150); await p.screenshot({ path: `${out}-${t}.png` });
    const f = await p.evaluate(() => { const r = __n.renderer, v = __n.cam.clone(), pr = r.getPixelRatio(); r.setPixelRatio(4); QA.draw(); const T = __n.T, h = __n.B.Head.getWorldPosition(new T.Vector3()); h.y += .09; const s = h.clone(); s.y += .17; h.project(__n.cam); s.project(__n.cam); const c = document.getElementById('c'), x = (h.x + 1) / 2 * c.width, y = (1 - h.y) / 2 * c.height, k = Math.abs(s.y - h.y) / 2 * c.height, o = document.createElement('canvas'); o.width = o.height = 720; o.getContext('2d').drawImage(c, x - k, y - k, 2 * k, 2 * k, 0, 0, 720, 720); r.setPixelRatio(pr); QA.draw(); return o.toDataURL('image/png'); });
    L.fs.writeFileSync(`${out}-${t}-face.png`, Buffer.from(f.split(',')[1], 'base64')); console.log(c, t, await p.evaluate('JSON.stringify([P.n,window.stats,window.TOUCHUP&&TOUCHUP.state])')); }
  console.log('errors', P.log.errors.slice(0, 4), P.log.bad.slice(0, 4), await p.evaluate('QA.banners()')); await P.close(); await L.closeBrowser(); srv.close(); })().catch(e => { console.error('CRASH', String(e).slice(0, 600)); process.exit(2); });
