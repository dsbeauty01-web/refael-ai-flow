#!/usr/bin/env node
/* What the live voice is told about his tries, with a stand-in for the voice (no service is called): node tools/n3d/cues/notes.cjs [shy] [up] (up, freeze, energy)   */
const { open, L } = require('./robots.cjs'); const [kid = 'shy', game = 'up'] = process.argv.slice(2);
(async () => { const s = await L.serve(0), P = await open(kid, game, s.port); const r = await P.p.evaluate(() => { const A = __n.api, N = []; A.voice = A.voice || {}; try { A.voice.live = true; } catch (e) { } window.__brain = { S: {}, note: t => N.push([+A.clock.toFixed(1), t]), file: (n, x) => { N.push([+A.clock.toFixed(1), 'FILE ' + n]); return A.say(n, 0, x) || (x && x.d); } }; QA.until(() => window.P.n === 'done', 420, 1 / 30); return N; });
  console.log(r.map(x => x.join('  ')).join('\n')); const bad = r.filter(x => /^Camera/.test(x[1])).length < 2; await L.closeBrowser(); s.close(); process.exit(bad ? 1 : 0); })().catch(e => { console.error(e); process.exit(2); });
