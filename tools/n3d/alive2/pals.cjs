#!/usr/bin/env node
/* n10 "alive" lane: the room friends, action by action. NODE_PATH=/opt/npm-tools/node_modules node tools/n3d/alive2/pals.cjs [out] [page] [size]
   One picture per action (taken in the middle of it), and one sheet. Prints draw calls, triangles and the friends' own time a picture. */
const L = require('../test/lib.cjs'), fs = require('fs'), cp = require('child_process'), a = process.argv.slice(2), OUT = a[0] || '/dev/shm/out/pals', c = a[1] || 't-up', size = a[2] || '390x844';
(async () => { fs.mkdirSync(OUT, { recursive: true }); const S = await L.serve(0), P = await L.open({ c, size, port: S.port, bot: false, film: true, wb: '' });
  await P.p.evaluate(() => { QA.run(.5); }); await L.still(P, `${OUT}/00-asleep.jpg`);
  await L.person(P, { game: 'any', how: 'good', view: c.startsWith('home') ? 'desk' : 'mid' }); await L.begin(P, true); await P.p.evaluate(() => QA.run(.9)); await L.still(P, `${OUT}/01-wake.jpg`); await P.p.evaluate(() => QA.run(1.3)); await L.still(P, `${OUT}/02-hello.jpg`); await P.p.evaluate(() => QA.run(2));
  let i = 3; for (const [n, at, o] of [['cheer', .33, { n: 2, p: 1.1 }], ['clap', .5], ['wave', .7], ['scratch', .7], ['twitch', .2], ['look', .9, { v: .8 }], ['hop', .25], ['spin', .3], ['nod', .3], ['lean', .45], ['dance', 1.2]]) {
    await P.p.evaluate(([n, at, o]) => { PALS.pals.forEach(p => { p.act = null; p.pri = 0; p.later = null; }); PALS.act(0, n, o); PALS.act(1, n, o); QA.run(at); }, [n, at, o || {}]); await L.still(P, `${OUT}/${String(i++).padStart(2, '0')}-${n}.jpg`); await P.p.evaluate(() => QA.run(2.2)); }
  await P.p.evaluate(() => { __n.fire('freeze', { i: 1 }); QA.run(.6); }); await L.still(P, `${OUT}/${i++}-freeze.jpg`); await P.p.evaluate(() => { __n.fire('held', { i: 1, good: true }); QA.run(.5); }); await L.still(P, `${OUT}/${i++}-held.jpg`);
  await P.p.evaluate(() => { QA.run(3); __n.fire('win', {}); QA.run(1.6); }); await L.still(P, `${OUT}/${i++}-party.jpg`);
  const st = await P.p.evaluate(() => { const m = __n.MODS, t0 = performance.now(); for (let k = 0; k < 300; k++) for (const q of m) if (q.after && String(q.after).includes('place(p)')) q.after(1 / 60); return { ...window.stats, ms: +((performance.now() - t0) / 300).toFixed(3), log: PALS.S.log.slice(-12) }; }); console.log(JSON.stringify(st), P.log.errors.slice(0, 3));
  const W = +size.split('x')[0] > 900 ? 640 : 390, H = +size.split('x')[0] > 900 ? 720 : 422; cp.execSync(`cd ${OUT} && ffmpeg -y -loglevel error -pattern_type glob -i '*.jpg' -vf "crop=${W}:${H}:0:0,scale=300:-1,tile=6x3" -frames:v 1 sheet.png`);
  await P.close(); await L.closeBrowser(); await S.close(); process.exit(0); })().catch(e => { console.error(e); process.exit(1); });
