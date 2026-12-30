// One game with one player, to its end, without drawing. Prints what happened. The building block of all.cjs.
//   node one.cjs <page json> <robot-good|robot-still|cam-good|cam-bad|cam-still|nobody|desk-good|desk-still|finger> [WxH] [play.html|live.html] [stills every n s]
const L = require('./lib.cjs');
const GAME = { 't-up': 'up', 't-wave': 'wave', 't-freeze': 'freeze', 't-energy': 'energy', uppulse: 'up', groove2: 'up', wave: 'wave', nova: 'any', creature: 'any', greeter: 'any', home: 'any' };
async function one(c, who, size = '390x844', page = 'play.html', o = {}) {
  const [kind, how = 'good'] = who.split('-'), robot = kind === 'robot', game = GAME[c] || 'any';
  const P = await L.open({ c, size, page, bot: robot, wb: how === 'still' ? 'still' : 'good', port: o.port, extra: o.extra || '', film: o.film !== false });
  try {
    const auto = await P.p.evaluate('__n.CFG.start === "auto"'); if (!auto) await L.begin(P);
    if (kind === 'cam') await L.person(P, { game, how, view: o.view || 'mid', fps: o.fps || 18 });
    /* [fix lane] the laptop Wave player who "plays well" does the small BENT-arm wave she teaches at a desk (the bench's own seated child: bent arms, a body that sits still).
       Before, this pretend player kept a STRETCHED arm that leaves the laptop picture: the bench lists that one as "cannot be judged, no win" on purpose, so it was the wrong player for "plays well". */
    if (kind === 'desk') await L.person(P, { game, how, view: game === 'up' || game === 'any' ? 'desk' : 'desk2', fps: o.fps || 18, spec: game === 'wave' && how === 'good' ? { bent: true, base: 'bear', baseWin: [1.5, 3.7] } : undefined });
    /* [n18] on a phone nobody is put into desk play: he taps "Stay here" when she offers it */
    if (kind === 'desk' && game === 'up') await P.p.evaluate(() => { const t0 = QA.tick; QA.tick = dt => { const c = document.getElementById('scard'), b = c && !c.hidden && c.querySelector('button'); if (b && !b.hidden) b.click(); return t0(dt); }; });
    if (kind === 'nobody') await L.person(P, { game: 'any', how: 'gone' });
    const cap = o.cap || 420, every = o.every || 0; let i = 0;
    if (o.at) { for (const t of o.at) { await P.p.evaluate(([t, c]) => QA.until(() => P.n === 'done' || QA.t >= t, c), [t, cap]); const f = `${o.out || '/dev/shm/out/qa/peek'}/${c}-${who}-${size}-${String(t).padStart(5, '0')}.jpg`; await L.still(P, f); console.log(f, JSON.stringify(await P.p.evaluate('[P.n, QA.covers(QA.boxes())]'))); } }
    if (every) { while (!(await P.p.evaluate(([e, c]) => QA.until(() => P.n === 'done' || QA.t >= c, e), [every, cap])) && i < 80) await L.still(P, `${o.out || '/dev/shm/out/qa'}/${c}-${who}-${size}-${String(i++).padStart(2, '0')}.jpg`); }
    else await P.p.evaluate(c => QA.until(() => P.n === 'done', c, 1 / 30), cap);
    const r = await P.p.evaluate(() => ({ end: +QA.t.toFixed(0), at: P.n, src: __n.pl.src, win: QA.count('win'), lifts: QA.ev.filter(e => e[1] === 'lift').reduce((a, e) => (a[e[2].part || '?'] = (a[e[2].part || '?'] || 0) + 1, a), {}), miss: QA.count('miss'), steps: QA.count('step'), stepdone: QA.count('stepdone'),
      held: QA.ev.filter(e => e[1] === 'held').map(e => e[2].good), said: QA.say.map(s => s[1]).join(' '), big: QA.big.map(b => b[1]).join(' | '), banners: QA.banners(), overlaps: QA.overlaps(), quiet: QA.quiet(), quiets: QA.quiets(), cov: QA.cov, seen: QA.person ? [QA.person.seen, QA.person.calls] : null, mods: __n.MODS.length,
      UP: window.UP, WAVE: window.WAVE, ENERGY: window.ENERGY && ENERGY.result, out: window.__out }));
    r.errors = P.log.errors.slice(0, 4); r.bad = P.log.bad.slice(0, 4); return r;
  } finally { await P.close(); }
}
module.exports = { one, GAME };
if (require.main === module) (async () => { const [c = 't-up', who = 'robot-good', size, page, every] = process.argv.slice(2); const r = await one(c, who, size, page, /,/.test(every || '') ? { at: every.split(',').filter(Boolean).map(Number) } : { every: +every || 0 }); console.log(c, who, size || '', JSON.stringify(r)); await L.closeBrowser(); })().catch(e => { console.error(e); process.exit(2); });
