// stills of a page at given clock times: node shot.cjs <c> <WxH> <out prefix> <t1,t2,..> [extra]
const L = require('../test/lib.cjs');
const [c, size, out, ts, extra = ''] = process.argv.slice(2);
(async () => { const s = await L.serve(0); const P = await L.open({ c, size, port: s.port, bot: false, wb: '', extra });
  await L.begin(P, false); let t = 0; const res = [];
  for (const T of ts.split(',').map(Number)) { await P.p.evaluate(n => { for (let i = 0; i < n; i++) step(1 / 30); }, Math.round((T - t) * 30)); t = T; await P.p.screenshot({ path: `${out}_${T}.jpg`, type: 'jpeg', quality: 88 }); res.push(await P.p.evaluate('JSON.stringify(window.stats)')); }
  console.log(res.join('\n'), await P.p.evaluate('JSON.stringify(window.HUMAN && {said: HUMAN.said, tr: HUMAN.track(__n.API ? "" : "", [], 1)})').catch(e => 'noH ' + e.message.slice(0, 80)), 'errors', JSON.stringify(P.log.errors.slice(0, 5)), 'bad', JSON.stringify(P.log.bad.slice(0, 5)), 'warn', JSON.stringify(P.log.warns.slice(0, 5)));
  await P.close(); await L.closeBrowser(); await s.close(); })().catch(e => { console.error('ERR', e); process.exit(1); });
