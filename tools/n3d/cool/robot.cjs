// Pretend children play the three small COOL games to the end, without drawing (lane n54, 1 Jan 2027).
//   NODE_PATH=/opt/npm-tools/node_modules node tools/n3d/cool/robot.cjs [boom|robot|mirror|all] [good|wild|shy|small|still|nobody|finger|all] [WxH] [--v]
// One line per case: PASS or FAIL with the reason. Laws checked: the game ends (nobody stuck), a child who plays gets counted, a still or absent child gets no praise and no star,
// one mouth (no two lines at once), no red banner, no console error, nothing sent.
const L = require('../test/lib.cjs'), path = require('path');
const PAGE = { boom: 'cool-1', robot: 'cool-2', mirror: 'cool-3' }, HANDLE = { boom: 'COOLBOOM', robot: 'COOLROBOT', mirror: 'COOLMIRROR' }, KIDS = ['good', 'wild', 'active', 'faller', 'shy', 'small', 'still', 'nobody', 'finger'];   /* active = wild, but freezes when she calls it (Boom Hit); faller = good, but goes into her fake shapes (Trick Mirror) */
const PRAISE = /^(b_got|b_stop|b_on|b_row|b_big|b_end|b_photo|b_yes|r_got|r_clean|r_stop|r_end|b_high|b_both|m_copy|m_got|m_caught|m_end|c_beat|c_fast)$/;
const A = process.argv.slice(2), V = A.includes('--v'), a = A.filter(x => !x.startsWith('--')), games = !a[0] || a[0] === 'all' ? Object.keys(PAGE) : [a[0]], kids = !a[1] || a[1] === 'all' ? KIDS : [a[1]], size = a[2] || '384x693';
async function one(game, kind, port) {
  const P = await L.open({ c: PAGE[game], size, bot: false, wb: '', port, extra: process.env.EXTRA || '' });
  try { await L.begin(P); await P.p.addScriptTag({ path: path.join(__dirname, 'kid.js') }); await P.p.evaluate(([g, k]) => QA.coolKid({ game: g, kind: k }), [game, kind]);
    await P.p.evaluate(c => QA.until(() => P.n === 'done', c, 1 / 30), 300);
    const r = await P.p.evaluate(h => { const D = window[h], S = D.kit.S; return { end: +QA.t.toFixed(0), at: P.n, src: __n.pl.src, stars: S.stars, count: S.count, bars: S.bars, noise: +S.noise.toFixed(2), D: JSON.parse(JSON.stringify(D, (k, v) => k === 'kit' || k === 'hits' || k === 'log' ? undefined : v)), said: QA.say.map(s => s[1]), win: QA.count('win'), banners: QA.banners(), overlaps: QA.overlaps(), quiet: QA.quiet(), out: window.__out, lay: QA.cov }; }, HANDLE[game]);
    r.errors = P.log.errors.slice(0, 4); r.bad = P.log.bad.slice(0, 4); return r; } finally { await P.close(); }
}
function judge(game, kind, r) { const f = [], praise = r.said.filter(n => PRAISE.test(n));
  if (r.at !== 'done') f.push('did not end (stuck at ' + r.at + ')'); if (r.end > 240) f.push('too long: ' + r.end + ' s'); if (r.errors.length) f.push('error: ' + r.errors[0]); if (r.bad.length) f.push('file: ' + r.bad[0]); if (r.banners.length) f.push('banner: ' + r.banners[0]); if (r.overlaps.length) f.push('two lines at once: ' + r.overlaps[0]); if ((r.out || []).length) f.push('sent: ' + r.out.join());
  if (kind === 'still' || kind === 'nobody') { if (r.count) f.push('counted ' + r.count + ' for a child who did nothing'); if (r.stars) f.push(r.stars + ' stars for nothing'); if (praise.length) f.push('praise for nothing: ' + praise.join(' ')); if (r.win) f.push('win for nothing'); if (kind === 'nobody' && r.end > 75) f.push('an empty room is played to for ' + r.end + ' s'); }
  if (kind === 'good' && (r.stars < 2 || !r.count)) f.push('a child who plays well got ' + r.stars + ' stars, ' + r.count + ' counted'); if ((kind === 'shy' || kind === 'small' || kind === 'finger') && !r.count) f.push('a child who tries got nothing counted');
  if (kind === 'active' && game === 'boom' && !r.count) f.push('the very active child who froze on her call got nothing'); if (kind === 'faller' && game === 'mirror' && (!r.said.includes('m_ha') || r.D.fell < 2 || r.D.caught > 4 - r.D.fell)) f.push('the child who went into the fakes: fell ' + r.D.fell + ', told "caught" ' + r.D.caught + ' times, kind answer ' + r.said.includes('m_ha'));
  if ((kind === 'wild' || kind === 'still') && r.end > 80) f.push('a game that does not work for this child runs ' + r.end + ' s');
  if (kind === 'wild' && game !== 'boom' && r.stars >= 3) f.push('all stars for flying arms with no rule followed');
  return f; }
(async () => { const S = await L.serve(0); let fail = 0; const rows = [];
  for (const g of games) for (const k of kids) { if (k === 'active' && g !== 'boom' || k === 'faller' && g !== 'mirror') continue; let r, f; try { r = await one(g, k, S.port); f = judge(g, k, r); } catch (e) { r = { said: [] }; f = ['crash: ' + String(e.message || e).slice(0, 160)]; }
    if (f.length) fail++; console.log(`${f.length ? 'FAIL' : 'PASS'} ${g} ${k} ${size}: ${r.end} s, ${r.stars} stars, ${r.count} counted${f.length ? ' | ' + f.join(' | ') : ''}`); if (V || f.length) console.log('   ', JSON.stringify({ D: r.D, said: (r.said || []).join(' '), bars: r.bars, noise: r.noise, quiet: r.quiet })); rows.push([g, k, r, f]); }
  console.log(`${rows.length - fail} of ${rows.length} pass`); if (process.env.JSON_OUT) L.fs.writeFileSync(process.env.JSON_OUT, JSON.stringify(rows.map(([g, k, r, f]) => ({ g, k, end: r.end, stars: r.stars, count: r.count, fail: f, said: r.said })), null, 1)); await L.closeBrowser(); await S.close(); process.exit(fail ? 1 : 0); })().catch(e => { console.error(e); process.exit(2); });
