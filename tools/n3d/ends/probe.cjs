// n47: one game with a pretend camera player to its end, then prints what the game knew. node probe.cjs <page> <game> [how] [extra]
const L = require('../test/lib.cjs');
(async () => { const [c, game, how = 'good', extra = ''] = process.argv.slice(2), srv = await L.serve(0);
  const P = await L.open({ c, size: '384x693', bot: false, wb: how === 'still' ? 'still' : 'good', port: srv.port, extra });
  try { const auto = await P.p.evaluate('__n.CFG.start === "auto"'); if (!auto) await L.begin(P);
    await L.person(P, { game, how, view: 'mid', fps: 18 });
    const t0 = Date.now(); await P.p.evaluate(c => QA.until(() => P.n === 'done', c, 1 / 30), 420);
    await P.p.evaluate('QA.run(3)');
    const r = await P.p.evaluate(() => { const pick = (o, ks) => o ? Object.fromEntries(ks.filter(k => k in o).map(k => [k, o[k]])) : null; return { end: +QA.t.toFixed(0), at: P.n, src: __n.pl.src, seen: __n.pl.seen, pts: __n.pl.pts ? __n.pl.pts.length : 0, win: QA.count('win'), ev: QA.ev.filter(e => !/^(streak|turn|side)$/.test(e[1])).slice(-40).map(e => [e[0], e[1], JSON.stringify(e[2]).slice(0, 90)]), said: QA.say.slice(-8).map(s => [s[0], s[1], s[3]]), big: QA.big.slice(-6),
      UP: window.UP, W3: pick(window.W3, ['pass', 'made', 'good', 'sec', 'level']), WAVE3: window.WAVE3, EN: pick(window.ENERGY, ['level', 'moved', 'result', 'by', 'got', 't']), FZ: pick(window.FZ, ['stars', 'silvers', 'streak', 'of', 'round', 'end', 'medal', 'holdDur']), holds: window.FZ && FZ.holds && FZ.holds.slice(0, 3), RUP: pick(window.RUP, ['good', 'hits', 'level', 'quit']), MG: pick(window.MAGIC, ['what', 'won', 'tries', 'count', 'stage']), mem: localStorage.getItem('nova.memory.v1'), bye: window.BYE && BYE.step, go: [...document.querySelectorAll('#go>*')].map(e => (e.id || e.className) + ':' + getComputedStyle(e).display + ':' + e.textContent.trim().slice(0, 20)), mv: Object.keys(__n.api.MV || {}).join(' ') }; });
    await L.still(P, `/dev/shm/n47/out/probe-${c}-${how}.jpg`); console.log(c, how, ((Date.now() - t0) / 1000).toFixed(0) + 's real', JSON.stringify(r, null, 0)); console.log('ERR', P.log.errors.slice(0, 5), P.log.bad.slice(0, 5));
  } finally { await P.close(); await L.closeBrowser(); await srv.close(); } })().catch(e => { console.error(e); process.exit(2); });
