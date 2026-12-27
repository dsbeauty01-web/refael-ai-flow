// ONE MOUTH check (fix lane, 27 Dec 2026): a player who presses NEXT every 1.6 s. No two lines may sound together, nothing may pile up.
//   node mouth.cjs [page] [WxH] [play.html|live.html]     prints one JSON line; exit 1 when two lines overlap or more than two lines wait
const L = require('./lib.cjs');
async function mouth(c = 't-up', size = '390x844', page = 'play.html', o = {}) {
  const P = await L.open({ c, size, page, bot: true, wb: 'next', port: o.port });
  try { await L.begin(P);
    await P.p.evaluate(c => QA.until(() => P.n === 'done', c, 1 / 30), 300);
    const r = await P.p.evaluate(() => ({ end: +QA.t.toFixed(0), at: P.n, lines: QA.say.length, cuts: QA.cuts.length, overlaps: QA.overlaps(), said: QA.say.map(s => s[0].toFixed(1) + ' ' + s[1]).join(', '), banners: QA.banners() }));
    r.errors = P.log.errors.slice(0, 3); return r; } finally { await P.close(); }
}
module.exports = { mouth };
if (require.main === module) (async () => { const [c, size, page] = process.argv.slice(2); const r = await mouth(c, size, page); console.log(JSON.stringify(r)); await L.closeBrowser(); process.exit(r.overlaps.length || r.errors.length || r.at !== 'done' ? 1 : 0); })().catch(e => { console.error(e); process.exit(2); });
