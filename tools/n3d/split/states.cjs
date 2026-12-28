#!/usr/bin/env node
/* Half screen, the special moments: no camera, sitting at a desk, the door with its four games and a long line, the chat open, the end of a game.
   node tools/n3d/split/states.cjs [out] [sizes] */
const L = require('../test/lib.cjs'), fs = require('fs'), a = process.argv.slice(2), OUT = a[0] || '/dev/shm/out/split2', SZ = (a[1] || '390x844,320x568,1280x720').split(','), ONLY = a[2] || '';
const T = [
  ['home', 'finger', {}, 10, null, 'nocam'], ['home', 'desk', {}, 10, () => { __n.fire('name', { name: 'Refael', by: 'typed' }); QA.run(5); }, 'games'],
  ['t-up', 'finger', {}, 16, null, 'nocam'], ['t-up', 'desk', { game: 'up', view: 'desk' }, 40, null, 'desk'], ['t-wave', 'desk', { game: 'wave', view: 'desk2' }, 34, null, 'desk'],
  ['t-freeze', 'nobody', { game: 'freeze', how: 'gone' }, 14, null, 'nobody'], ['t-energy', 'stand', { game: 'energy' }, 14, () => { document.getElementById('copen').click(); QA.run(1); }, 'chat'],
  ['t-freeze', 'end', { game: 'freeze' }, 0, () => { QA.until(() => P.n === 'done', 200); QA.run(4); }, 'end'], ['t-wave', 'end', { game: 'wave' }, 0, () => { QA.until(() => P.n === 'free' || P.n === 'catch' || P.n === 'done', 300); QA.run(3); }, 'animal']];
(async () => { fs.mkdirSync(OUT, { recursive: true }); const S = await L.serve(0);
  for (const size of SZ) for (const [c, who, spec, t, f, name] of T) { if (ONLY && !(c + ' ' + name).includes(ONLY)) continue; const P = await L.open({ c, size, port: S.port, bot: false, film: false, wb: '' }); await P.p.evaluate(() => __n.renderer.setAnimationLoop(null));  await P.p.addScriptTag({ path: require('path').join(__dirname, 'badge.js') }); const fing = who === 'finger';
    if (!fing) await L.person(P, { game: 'any', how: 'good', view: c === 'home' ? 'desk' : 'mid', ...spec }); await L.begin(P, !fing); await P.p.evaluate(t => QA.run(Math.max(.2, t)), t); if (f) await P.p.evaluate('(' + f + ')()');
    const r = await P.p.evaluate(() => ({ part: P.n, cov: QA.covers(QA.boxes()).filter(x => !/^you over|over you$/.test(x)), b: QA.banners() })); await L.still(P, `${OUT}/${c}-${name}-${size}.jpg`); console.log(size, c, name, JSON.stringify(r), P.log.errors.slice(0, 2).join(' | ')); await P.close(); }
  await L.closeBrowser(); await S.close(); process.exit(0); })().catch(e => { console.error(e); process.exit(1); });
