// Speed and cost of the human Nova against today's Nova ON THE SAME PAGE (c=nova-h; for "today" the page json is served without its model, shape and add-on, so the engine loads its own Nova).
// node tools/n3d/human/perf.cjs <out dir> [390x844] [seconds=8]     prints draw calls, triangles, load size, pictures a second (software drawing here: compare the two, not the number itself)
process.env.TMPDIR = process.env.TMPDIR || '/dev/shm/tmp-qa';
const fs = require('fs'), path = require('path'), L = require('../test/lib.cjs');
const [out = '/dev/shm/tmp-qa/human', size = '390x844', secs = '8'] = process.argv.slice(2), SITE = path.resolve(__dirname, '../../../public/n3d');
(async () => {
  fs.mkdirSync(out, { recursive: true }); const srv = await L.serve(0), [w, h] = size.split('x').map(Number), R = {};
  for (const who of ['today', 'human', 'today', 'human']) {
    const b = await L.browser(), ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }), p = await ctx.newPage(); let bytes = 0;
    const THREE = process.env.THREE_DIR || '/dev/shm/t/package/'; await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(THREE + r.request().url().split('three@0.188.0/')[1]) }));
    if (who === 'today') await p.route('**/live/nova-h.json', r => { const d = JSON.parse(fs.readFileSync(path.join(SITE, 'live/nova-h.json'), 'utf8')); delete d.model; delete d.shape; delete d.mods; delete d.human; r.fulfill({ contentType: 'application/json', body: JSON.stringify(d) }); });
    p.on('response', async r => { if (/\.glb/.test(r.url())) bytes += +(r.headers()['content-length'] || 0); });
    const t0 = Date.now(); await p.goto(`http://127.0.0.1:${srv.port}/site/play.html?c=nova-h&voice=off`); await p.waitForFunction('window.ready === true', null, { timeout: 120000 }); const load = Date.now() - t0;
    await p.evaluate(() => document.getElementById('c').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await p.waitForTimeout(1500);
    /* the same for both: 1 screen pixel = 1 drawn pixel, then `secs` seconds of whole pictures (update + draw) one after the other; gl.finish() so the drawing is really done */
    const r = await p.evaluate(s => { const n = __n, i = n.renderer.info, gl = n.renderer.getContext(); n.renderer.setPixelRatio(1); dispatchEvent(new Event('resize')); i.autoReset = false; for (let k = 0; k < 5; k++) step(1 / 30); i.reset(); step(1 / 30); const calls = i.render.calls, tris = i.render.triangles;
      let f = 0; const t0 = performance.now(); while (performance.now() - t0 < s * 1000) { step(1 / 30); gl.finish(); f++; } const ms = (performance.now() - t0) / f; return { ms: +ms.toFixed(1), fps: +(1000 / ms).toFixed(1), calls, tris, level: n.level }; }, +secs);
    if (!R[who]) { await p.addStyleTag({ content: '#hbtn,#say{visibility:hidden!important}' }); await p.screenshot({ path: path.join(out, `side_${who}_${size}.jpg`), type: 'jpeg', quality: 92 }); }
    R[who] = R[who] ? { ...r, ms: Math.min(r.ms, R[who].ms), fps: Math.max(r.fps, R[who].fps), runs: [R[who].ms, r.ms] } : r; R[who].glb = bytes; R[who].load = load; await ctx.close();
  }
  console.log(JSON.stringify(R, null, 1)); fs.writeFileSync(path.join(out, `perf_${size}.json`), JSON.stringify(R, null, 1)); await L.closeBrowser(); await srv.close();
})();
