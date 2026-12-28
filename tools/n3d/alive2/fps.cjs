#!/usr/bin/env node
/* n10 "alive" lane: speed. NODE_PATH=/opt/npm-tools/node_modules node tools/n3d/alive2/fps.cjs <pages> [size] [extra address]
   Phone size, a pretend player in front of the camera (the page's real camera path with a stand-in tracker: the test browser has no camera and no graphics card).
   The page's own loop is off and its quality level is held (film mode: pixel ratio 1, shadows on; with &lite=1: its lite level), so before and after are drawn under the same conditions.
   One picture = update + draw + wait until the graphics really finished (one pixel read back). Prints the median and the slow tenth of 80 pictures, and pictures a second = 1000 / median.
   Software drawing: use it to compare before and after, never as the speed of a phone. */
const L = require('../test/lib.cjs'), a = process.argv.slice(2), PG = (a[0] || 't-up').split(','), size = a[1] || '390x844', EXTRA = a[2] || '', G = { 't-up': 'up', 't-wave': 'wave', 't-freeze': 'freeze', 't-energy': 'energy' };
(async () => { const S = await L.serve(0);
  for (const c of PG) { const P = await L.open({ c, size, port: S.port, bot: false, film: true, wb: '', extra: EXTRA }); await L.person(P, { game: G[c] || 'any', how: 'good', view: G[c] ? 'mid' : 'desk' }); await L.begin(P, true); await P.p.evaluate(() => QA.run(12));
    const r = await P.p.evaluate(() => { const gl = __n.renderer.getContext(), px = new Uint8Array(4), one = () => { const t = performance.now(); QA.person && QA.person.paint(); step(1 / 30); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; }; for (let i = 0; i < 10; i++) one(); const ms = []; for (let i = 0; i < 80; i++) ms.push(one()); ms.sort((x, y) => x - y);
      return { ms: +ms[40].toFixed(1), slow: +ms[72].toFixed(1), fps: +(1000 / ms[40]).toFixed(2), ...window.stats, level: __n.level, part: P.n }; });
    console.log(c, size, EXTRA, JSON.stringify(r)); await P.close(); }
  await L.closeBrowser(); await S.close(); process.exit(0); })().catch(e => { console.error(e); process.exit(1); });
