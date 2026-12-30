#!/usr/bin/env node
/* Stills of the Wave at its steps, with the drawn pretend child in front of the page's real camera path. $0.
     node tools/n3d/round/stills.cjs <out> [sizes=390x844,360x780,360x640] [times=auto|3,10,20] [c=t-wave]
   auto = one still .9 s and 3 s into every part (show, watch, turn, pick, reveal) of the first time each step is played */
const L = require('../test/lib.cjs'), fs = require('fs'); const [out = '/dev/shm/out/stills', ...kv] = process.argv.slice(2), O = Object.fromEntries(kv.map(x => x.split('=')));
(async () => { const S = await L.serve(0); for (const size of (O.sizes || '390x844,360x780,360x640').split(',')) { const dir = `${out}/${size}`; fs.mkdirSync(dir, { recursive: true });
    const P = await L.open({ c: O.c || 't-wave', size, port: S.port, bot: false, wb: 'good', extra: O.extra ? '&' + O.extra : '' }); await L.person(P, { game: 'wave', how: 'good', view: 'mid', spec: { amp: .8 } }); await L.begin(P); await P.p.evaluate(() => { __n.pl.src = 'cam'; }); let n = 0, key = '', at = 0; const shot = async nm => { await L.still(P, `${dir}/${String(n++).padStart(2, '0')}-${nm.replace(/[^\w.-]+/g, '_')}.jpg`); };
    for (let i = 0; i < 1600; i++) { await P.p.evaluate('QA.run(.25)'); const s = await P.p.evaluate(() => { const e = QA.ev.filter(e => e[1] === 'step').pop(); return { p: P.n, id: e ? e[2].id : 'start', t: QA.t }; }); const k = s.id + '-' + s.p; if (k !== key) { key = k; at = s.t; } const d = s.t - at; if (Math.abs(d - 1) < .13 || Math.abs(d - 3) < .13) await shot(`${s.t.toFixed(0).padStart(3, '0')}s-${k}`); if (s.p === 'done') { await shot('done'); break; } }
    console.log(size, n, 'stills', 'errors', P.log.errors.slice(0, 3)); await P.close(); } await L.closeBrowser(); await S.close(); })();
