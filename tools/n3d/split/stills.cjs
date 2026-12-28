#!/usr/bin/env node
/* Stills of the half-screen layout: every page, every size, a drawn pretend player in front of the camera.
   NODE_PATH=/opt/npm-tools/node_modules node tools/n3d/split/stills.cjs [out] [pages: home,t-up] [sizes] [seconds: 8,20,34] [cam|finger] [portrait camera 1] */
const L = require('../test/lib.cjs'), fs = require('fs'), a = process.argv.slice(2), OUT = a[0] || '/dev/shm/out/split', PG = (a[1] || 'home,t-up,t-wave,t-freeze,t-energy').split(','), SZ = (a[2] || '390x844,320x568,1280x720').split(','), AT = (a[3] || '8,22,36').split(',').map(Number), CAM = a[4] !== 'finger';
const G = { 't-up': 'up', 't-wave': 'wave', 't-freeze': 'freeze', 't-energy': 'energy' };
(async () => { fs.mkdirSync(OUT, { recursive: true }); const S = await L.serve(0);
  for (const c of PG) for (const size of SZ) { const P = await L.open({ c, size, port: S.port, bot: false, film: false, wb: '' }); await P.p.evaluate(() => __n.renderer.setAnimationLoop(null));  await P.p.addScriptTag({ path: require('path').join(__dirname, 'badge.js') });
    if (CAM) await L.person(P, { game: G[c] || 'any', how: 'good', view: G[c] ? 'mid' : 'desk' }); await L.begin(P, CAM);
    for (const t of AT) { const r = await P.p.evaluate(t => { QA.run(Math.max(.1, t - QA.t)); return { t: +QA.t.toFixed(1), part: P.n, cov: QA.covers(QA.boxes()), b: QA.banners() }; }, t); await L.still(P, `${OUT}/${c}-${size}-${t}.jpg`); console.log(c, size, JSON.stringify(r)); }
    if (P.log.errors.length) console.log('  ERR', P.log.errors.slice(0, 2)); await P.close(); }
  await L.closeBrowser(); await S.close(); process.exit(0); })().catch(e => { console.error(e); process.exit(1); });
