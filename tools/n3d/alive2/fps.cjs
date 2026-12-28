#!/usr/bin/env node
/* n10 "alive" lane: speed. NODE_PATH=/opt/npm-tools/node_modules node tools/n3d/alive2/fps.cjs <pages> [size] [extra address]
   Phone size, the page's real loop, a pretend player in front of the camera (the page's real camera path with a stand-in tracker: the test browser has no camera).
   Prints (1) pictures a second of the page's own loop over 8 s and (2) milliseconds for one update + draw, median of 120. Software drawing: compare before and after, not with a phone. */
const L = require('../test/lib.cjs'), a = process.argv.slice(2), PG = (a[0] || 't-up').split(','), size = a[1] || '390x844', EXTRA = a[2] || '', G = { 't-up': 'up', 't-wave': 'wave', 't-freeze': 'freeze', 't-energy': 'energy' };
(async () => { const S = await L.serve(0);
  for (const c of PG) { const P = await L.open({ c, size, port: S.port, bot: false, film: false, wb: '', extra: EXTRA }); await L.person(P, { game: G[c] || 'any', how: 'good', view: G[c] ? 'mid' : 'desk' }); await L.begin(P, true); await P.p.waitForTimeout(6000);
    const r = await P.p.evaluate(async () => { let n = 0, go = true; const f = () => { n++; if (go) requestAnimationFrame(f); }; requestAnimationFrame(f); const t0 = performance.now(); await new Promise(r => setTimeout(r, 8000)); go = false; const fps = n / (performance.now() - t0) * 1000;
      const ms = []; for (let i = 0; i < 120; i++) { const t = performance.now(); step(1 / 60); __n.renderer.getContext().finish(); ms.push(performance.now() - t); } ms.sort((x, y) => x - y); return { fps: +fps.toFixed(1), ms: +ms[60].toFixed(2), p90: +ms[108].toFixed(2), ...window.stats, level: __n.level, pr: __n.renderer.getPixelRatio() }; });
    console.log(c, size, EXTRA, JSON.stringify(r)); await P.close(); }
  await L.closeBrowser(); await S.close(); process.exit(0); })().catch(e => { console.error(e); process.exit(1); });
