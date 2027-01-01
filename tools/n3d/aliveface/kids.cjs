/* ALIVE (n69): opens any page with a pretend child in front of the camera; used by measure.cjs and film.cjs. kid(c) picks the right child for the game. */
const L = require('../test/lib.cjs'), fs = require('fs'), path = require('path');
const gameOf = c => /wave|^o-alive$|duet/.test(c) ? 'wave' : /rio/.test(c) ? 'rio' : /freeze/.test(c) ? 'freeze' : /energy/.test(c) ? 'energy' : /up|groove/.test(c) ? 'up' : 'home';
async function open(c, o = {}) { const g = o.game || gameOf(c), size = o.size || '384x693', extra = o.extra || ''; let P, srv;
  if (g === 'freeze') { const r = await require('../freeze3/play.cjs').play(o.kid || 'good', { c, size, extra }); P = r.P; srv = r.srv; }
  else { srv = await L.serve(0);
    if (g === 'wave') P = await require('../wave3/robots.cjs').open(o.kid || 'cooperative', srv.port, { c, size, doll: true, voice: '', extra });
    else { P = await L.open({ c, size, port: srv.port, bot: false, wb: '', extra: extra + (o.px ? '&px=' + o.px : ''), film: true, voice: '', init: () => { try { sessionStorage.setItem('nova.door.v1', JSON.stringify({ name: 'Rafi' })); } catch (e) { } } });
      if (g === 'rio') { for (const f of ['../qa/doll.js', '../riohd/kid.js']) await P.p.addScriptTag({ path: path.join(__dirname, f) }); const game = await P.p.evaluate(() => !!window.RUP); if (game) await P.p.evaluate(k => RK.start(k), o.kid || 'cooperative'); else await L.person(P, { game: 'any', how: 'good', view: 'desk' }); await L.begin(P, false); }
      else { await L.person(P, { game: g === 'home' ? 'any' : g, how: o.how || 'good', view: g === 'home' ? 'desk' : 'mid' }); await L.begin(P, true); } } }
  P.srv = srv; P.game = g; return P; }
const PROBE = () => { const n = __n, F = n.api.faces.map(f => f), seen = new Set(), M = []; for (const f of F) { const d = f.morphTargetDictionary, mp = f.geometry.morphAttributes.position || []; for (const k in d) { const a = mp[d[k]]; if (!a) continue; let m = 0; for (let i = 0; i < a.count; i++) { const l = Math.hypot(a.getX(i), a.getY(i), a.getZ(i)); if (l > m) m = l; } M.push([k, f, d[k], m * 1000]); } }
  const rio = window.RIO && RIO.U; window.AF = { shapes: M.map(m => [m[0], +m[3].toFixed(1)]), rows: [] }; const t0 = QA.tick, H = n.B.Head, q = H.quaternion, L0 = {};
  QA.tick = dt => { const r = t0(dt); const o = []; for (const [k, f, i, m] of M) { const v = f.morphTargetInfluences[i], key = k + f.id; if (Math.abs(v - (L0[key] || 0)) > .004) { L0[key] = v; o.push(k + (f === F[0] ? '' : '*'), +v.toFixed(3)); } }
    let gx, gy; if (rio) { const u = rio.uGaze.value; gx = u.x; gy = u.y; } else { const g = k => { const d = F[0].morphTargetDictionary[k]; return d === undefined ? 0 : F[0].morphTargetInfluences[d]; }; gx = g('eyeLookOutLeft') - g('eyeLookInLeft'); gy = g('eyeLookUpLeft') - g('eyeLookDownLeft'); }
    AF.rows.push([+n.now.toFixed(3), P.n, n.api.talking ? 1 : 0, +gx.toFixed(3), +gy.toFixed(3), +q.x.toFixed(4), +q.y.toFixed(4), +q.z.toFixed(4), window.FZ && FZ.phase === 'hold' ? 1 : 0, o]); return r; }; };
module.exports = { open, gameOf, L, PROBE };
