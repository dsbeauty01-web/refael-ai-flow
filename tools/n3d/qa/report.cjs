/* Tables from the robots' results (n9). node report.cjs <out folder> -> prints the table; used by robots.cjs.
   table(visits) -> { md, fails }: persona x game (pass / FAIL + which checks), the door, detection per game and part, answer times. */
const fs = require('fs'), path = require('path'), { detection, CHECKS } = require('./judge.cjs');
const GN = { up: 'Up Groove', wave: 'Wave', freeze: 'Freeze', energy: 'Energy' };
function table(V) {
  let md = '', fails = 0; const rows = [];
  md += '| Robot | Size | Door | Up Groove | Wave | Freeze | Energy |\n|---|---|---|---|---|---|---|\n';
  for (const v of V) { const cell = g => { const r = v.legs.find(l => l.kind === 'game' && l.game === g); if (!r) return v.crash ? 'crash' : '-'; const bad = r.checks.filter(c => c.pass === false); fails += bad.length; return bad.length ? 'FAIL: ' + bad.map(c => c.id).join(', ') : 'pass'; };
    const doors = v.legs.filter(l => l.kind === 'door'), db = [...new Set(doors.flatMap(d => (d.checks || []).filter(c => c.pass === false).map(c => c.id)))]; fails += db.length; if (v.crash) fails++;
    md += `| ${v.title} | ${v.size} | ${doors.length ? (db.length ? 'FAIL: ' + db.join(', ') : 'pass') : '-'} | ${['up', 'wave', 'freeze', 'energy'].map(cell).join(' | ')} |\n`; }
  /* every failed check with its evidence line */
  md += '\n### Failed checks, with the evidence\n'; for (const v of V) for (const l of v.legs) for (const c of (l.checks || [])) if (c.pass === false) md += `- **${v.title} · ${v.size} · ${l.kind === 'door' ? 'door -> ' + l.next : GN[l.game]} · ${c.id}**: ${c.why}\n`;
  for (const v of V) if (v.crash) md += `- **${v.title} · ${v.size}**: robot crash: ${v.crash.slice(0, 200)}\n`;
  /* detection */
  const D = {}; for (const v of V) for (const l of v.legs) if (l.kind === 'game') { const by = detection(l); for (const k in by) { const key = GN[l.game] + ' | ' + k.replace(/ \d+$/, ''), o = D[key] = D[key] || { hit: 0, falseHit: 0, falseMiss: 0, trueMiss: 0, small: 0, smallHit: 0, badHit: 0, badMiss: 0, badFalseHit: 0 }; for (const f in o) o[f] += by[k][f]; } }
  md += '\n### Detection (real tracker on the dummy; all robots together)\n| Game | Part | real moves counted | false misses | false hits | correct "no" | small moves counted | in a bad picture: counted | bad picture: false hits |\n|---|---|---|---|---|---|---|---|---|\n';
  for (const k of Object.keys(D).sort()) { const o = D[k]; md += `| ${k} | ${o.hit} of ${o.hit + o.falseMiss} | ${o.falseMiss} | ${o.falseHit} | ${o.trueMiss} | ${o.small ? o.smallHit + ' of ' + o.small : '-'} | ${o.badHit + o.badMiss ? o.badHit + ' of ' + (o.badHit + o.badMiss) : '-'} | ${o.badFalseHit} |\n`; }
  /* tracker */
  const T = []; for (const v of V) for (const l of v.legs) if (l.robot && l.robot.track && l.robot.track.n) T.push(l.robot.track); if (T.length) { const n = T.reduce((a, t) => a + t.n, 0), f = T.reduce((a, t) => a + t.found, 0), sh = T.map(t => (t.err[11] || [])[0]).filter(x => x != null).sort((a, b) => a - b), wr = T.map(t => (t.err[15] || [])[0]).filter(x => x != null).sort((a, b) => a - b);
    md += `\nTracker on the dummy: ${n} camera pictures, body found in ${Math.round(f / n * 100)}% (bad-picture moments included) · middle error shoulder ${sh[sh.length >> 1]}, wrist ${wr[wr.length >> 1]} shoulder widths · ${T.map(t => t.ms).sort((a, b) => a - b)[T.length >> 1]} ms a look on this server.\n`; }
  /* answers */
  const H = []; for (const v of V) for (const l of v.legs) for (const h of ((l.robot || {}).heard || []).concat(l.heardDoor || [])) if (h) H.push({ ...h, who: v.title, where: l.kind === 'door' ? 'door' : GN[l.game] });
  if (H.length) { const ok = H.filter(h => typeof h.answer === 'number' && h.answer >= 0 && h.answer <= 3), a = ok.map(h => h.answer).sort((x, y) => x - y); md += `\n### Spoken lines (free hearing layer; the words are given to the page as text, see README)\n${H.length} lines · answered within 3 s: ${ok.length} (middle ${a.length ? a[a.length >> 1] : '-'} s, slowest ${a.length ? a[a.length - 1] : '-'} s) · no answer: ${H.filter(h => !(typeof h.answer === 'number' && h.answer >= 0)).length}\n` + Object.entries(H.filter(h => !(typeof h.answer === 'number' && h.answer >= 0)).reduce((a, h) => (a[h.why || 'the game ended first'] = (a[h.why || 'the game ended first'] || 0) + 1, a), {})).map(([k, n]) => `- ${n} x ${k}\n`).join(''); }
  return { md, fails };
}
module.exports = { table };
/* node report.cjs <folder> [--rejudge]: --rejudge runs today's checklist again over the saved runs (after the checklist itself was changed) */
if (require.main === module) { const dir = process.argv[2] || '/dev/shm/out/robots', V = fs.readdirSync(dir).filter(d => fs.existsSync(path.join(dir, d, 'result.json'))).map(d => JSON.parse(fs.readFileSync(path.join(dir, d, 'result.json'))));
  if (process.argv.includes('--rejudge')) { const { judgeGame, judgeDoor } = require('./judge.cjs'), { P } = require('./personas.cjs'); for (const v of V) { let first = true; for (const l of v.legs) { if (l.kind === 'game') l.checks = judgeGame(l, P[v.persona]); else if (l.kind === 'door' && !l.error) { l.checks = judgeDoor(l, P[v.persona], first); first = false; } } } }
  const order = ['good', 'shy', 'chatty', 'messy', 'finger', 'adult', 'statue']; V.sort((a, b) => order.indexOf(a.persona) - order.indexOf(b.persona) || a.size.localeCompare(b.size)); const t = table(V); console.log(t.md); }
