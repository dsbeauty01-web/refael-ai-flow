#!/usr/bin/env node
/* n53: play the test page c=cues-lab (or a game with the smart cues) with one pretend child, check the cue rules on every step, and film it.
   node run5.cjs <child> [--c cues-lab] [--fps 20] [--worker] [--sec 80] [--film out.mp4] [--ffps 10] [--shots 5,12,30] [--dir DIR] [--size 384x693] [--throttle 4] [--json out.json] [--extra '&cues=old']
   Children: good slow wild shy small close halfout confused still nobody dark (public/n3d/live/cues5/kids5.js). Needs THREE_DIR and NODE_PATH (HOWTO-test.md).
   Checks (rule numbers of PLAN-CUES.md): R1/R11 lights on him only while he is seen · R4 ring on her and on him together · R6 nearly within .2 s · R7 hit on the joint · R8 tips never twice in a row · R12 nothing in a head box · no console error. */
const L = require('../test/lib.cjs'), path = require('path'), fs = require('fs'), cp = require('child_process'), A = process.argv.slice(2), flag = (n, d) => { const i = A.indexOf('--' + n); return i < 0 ? d : A.splice(i, 2)[1]; }, has = n => { const i = A.indexOf('--' + n); if (i < 0) return false; A.splice(i, 1); return true; };
const c = flag('c', 'cues-lab'), size = flag('size', '384x693'), fps = +flag('fps', 20), sec = +flag('sec', 80), film = flag('film'), ffps = +flag('ffps', 10), shots = (flag('shots', '') || '').split(',').filter(Boolean).map(Number), dir = flag('dir', process.env.TMPDIR || '/dev/shm/cues/tmp'), thr = +flag('throttle', 0), jsonOut = flag('json'), extra = flag('extra', ''), worker = has('worker'), kid = A[0] || 'good';
async function play(kid, o = {}) {
  const srv = await L.serve(0), P = await L.open({ c, size, port: srv.port, bot: false, wb: '', extra: '&kids=off' + extra, init: () => { try { sessionStorage.setItem('nova.door.v1', JSON.stringify({ name: 'Rafi' })); } catch (e) { } } });
  await L.begin(P, false);
  await P.p.evaluate(async ([kid, fps, worker, lab]) => {
    const R = window.R5 = { n: 0, ghostLights: 0, unseenSteps: 0, both: 0, onlyOne: 0, head: 0, headWhat: {}, err: 0, jump: [], off: [], states: [], levels: [], hz: [], cost: [], nearlyLag: [], dbgN: 0 };
    if (!window.KIDS5) { const m = await import('./live/cues5/kids5.js'); window.KIDS5 = m.makeKids(__n.api); }
    if (lab && window.CLAB) CLAB.pick(kid, fps, worker); else KIDS5.play(kid, { fps, worker });
    let lastState = '', lastLevel = -1, lastRes = 0, prev = {}, lastLog = 0; const t0 = QA.tick;
    QA.tick = dt => { const a = performance.now(), r = t0(dt); R.cost.push(performance.now() - a); if (window.START && START.step === 'name' && !window.__named) { window.__named = 1; __n.api.fire('name', { name: 'Rafi', by: 'typed' }); }
      const C = window.CUES5; if (!C) return r; const D = C.dbg || {}, t = __n.now, truth = KIDS5.last, seen = !!truth && __n.pl.seen; R.n++; if (C.err) R.err++;
      const lit = (D.dots || []).length + (D.his || []).length; if (!truth && KIDS5.n > 0 && t - (R.lastSeenT || -9) > 1.2) { R.unseenSteps++; if (lit) R.ghostLights++; } if (seen) R.lastSeenT = t;
      if (C.wanted && seen) { if ((D.his || []).length && (D.her || []).length) R.both++; else if ((D.his || []).length || (D.her || []).length) R.onlyOne++; }
      const H = C.his(0), a11 = C.his(11), a12 = C.his(12), s = a11 && a12 ? Math.max(24, Math.hypot(a11[0] - a12[0], a11[1] - a12[1])) : 60, hd = H ? [H[0], H[1] - s * .1, s * .55] : null, inH = (p, rr = 0) => hd && Math.hypot(p[0] - hd[0], p[1] - hd[1]) < hd[2] - 2 + rr * 0;
      const mark = n => { R.head++; R.headWhat[n] = (R.headWhat[n] || 0) + 1; }; for (const p of D.stars || []) if (p[1] > (window.__vp ? __vp.h : 0) && inH(p)) mark('star'); if (D.tip && inH(D.tip)) mark('tip'); if (D.help && hd && hd[0] > D.help[0] - hd[2] && hd[0] < D.help[0] + D.help[2] + hd[2] && hd[1] + hd[2] > D.help[1] && hd[1] - hd[2] < D.help[1] + D.help[3]) mark('help'); for (const p of D.his || []) if (p[2] > s * .14 && inH(p)) mark('ring');
      for (const p of D.his || []) { const q = prev[p[3]]; if (q) R.jump.push(Math.hypot(p[0] - q[0], p[1] - q[1]) / s); } prev = {}; for (const p of D.his || []) prev[p[3]] = p;
      if (C.state !== lastState) { lastState = C.state; R.states.push([+t.toFixed(1), C.state]); } if (C.level !== lastLevel) { lastLevel = C.level; R.levels.push([+t.toFixed(1), C.level]); }
      for (; lastLog < C.log.length; lastLog++) { const e = C.log[lastLog]; if (e[1] === 'nearly') R.nearlyLag.push(+(e[0] - (KIDS5.T[KIDS5.T.length - 1] || e[0])).toFixed(3)); }
      return r; };
  }, [kid, fps, worker, c === 'cues-lab']);
  if (thr) { const cdp = await P.ctx.newCDPSession(P.p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: thr }); }
  const frames = film ? path.join(dir, 'f5-' + kid + '-' + Date.now()) : null; if (frames) fs.mkdirSync(frames, { recursive: true }); fs.mkdirSync(dir, { recursive: true });
  let t = 0, n = 0; const done = async () => P.p.evaluate(() => window.CLAB ? CLAB.done : false);
  while (t < sec) { const d = film ? 1 / ffps : .5; await P.p.evaluate(d => QA.run(d, 1 / 30), d); t += d;
    if (film) { await P.p.evaluate('QA.draw(), QA.draw()'); await P.p.screenshot({ path: path.join(frames, 'f' + String(n++).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 80 }); }
    for (const s of shots) if (t >= s && t - d < s) { await P.p.evaluate('QA.draw(), QA.draw()'); await P.p.screenshot({ path: path.join(dir, `${c}-${kid}-${String(s).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 70 }); }
    if (c === 'cues-lab' && Math.abs(t % 2) < d && await done()) { if (!o.tail) o.tail = t + 2.5; } if (o.tail && t >= o.tail) break; }
  const r = await P.p.evaluate(() => { const C = window.CUES5, R = window.R5, q = (a, p) => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y); return +b[Math.min(b.length - 1, Math.floor(b.length * p))].toFixed(3); };
    return { sec: +__n.now.toFixed(1), res: window.CLAB ? CLAB.res : null, hits: C && C.hits, refused: C && C.refused, tips: C && C.tips, level: C && C.level, slow: C && C.slow, hz: C && +C.hz.toFixed(1), states: R.states, levels: R.levels, steps: R.n, unseenSteps: R.unseenSteps, ghostLights: R.ghostLights, both: R.both, onlyOne: R.onlyOne, head: R.head, headWhat: R.headWhat, jumpMid: q(R.jump, .5), jump95: q(R.jump, .95), costMid: q(R.cost, .5), cost90: q(R.cost, .9), nearlyLagMax: R.nearlyLag.length ? Math.max(...R.nearlyLag) : null, nearly: R.nearlyLag.length, err: C && C.err || '', log: C ? C.log : [] }; });
  r.kid = kid; r.fps = fps; r.console = P.log.errors.slice(0, 3); r.bad = P.log.bad.slice(0, 3); const tips = r.tips || []; r.tipTwice = tips.some((k, i) => i && k === tips[i - 1]);
  await P.close(); await L.closeBrowser(); await srv.close();
  if (film) { const log = path.join(frames, 'log.json'); fs.writeFileSync(log, JSON.stringify(r.log)); const wav = path.join(frames, 's.wav'); let snd = false; try { cp.execFileSync('python3', [path.join(__dirname, 'tones.py'), log, wav, String(n / ffps)], { stdio: 'pipe' }); snd = true; } catch (e) { console.error('no sound:', String(e.stderr || e).slice(0, 200)); }
    cp.execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(ffps), '-i', path.join(frames, 'f%05d.jpg'), ...(snd ? ['-i', wav] : []), '-pix_fmt', 'yuv420p', '-vf', 'crop=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-crf', '27', ...(snd ? ['-c:a', 'aac', '-b:a', '64k', '-shortest'] : []), film]); fs.rmSync(frames, { recursive: true, force: true }); r.film = film; }
  return r;
}
module.exports = { play };
if (require.main === module) play(kid).then(r => { const log = r.log; delete r.log; if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify({ ...r, log })); const g = (r.res || []).map(x => x.grade ? x.grade[0].toUpperCase() : '-').join('');
  console.log(`${r.kid.padEnd(9)} fps ${r.fps} hz ${r.hz} ${r.slow ? 'SLOW ' : ''}| tasks ${g} hits ${r.hits} refused ${r.refused} | level ${JSON.stringify(r.levels)} | tips ${JSON.stringify(r.tips)}${r.tipTwice ? ' TWICE!' : ''} | states ${JSON.stringify(r.states)}`);
  console.log(`          lights with nobody ${r.ghostLights}/${r.unseenSteps} steps | her+him ${r.both}, one only ${r.onlyOne} | in a head box ${r.head} ${JSON.stringify(r.headWhat)} | ring jump/step mid ${r.jumpMid} p95 ${r.jump95} sw | nearly ${r.nearly}, lag max ${r.nearlyLagMax} s | cost mid ${r.costMid} p90 ${r.cost90} ms | err ${JSON.stringify(r.err)} ${JSON.stringify(r.console)} ${JSON.stringify(r.bad)}`); }).catch(e => { console.error('CRASH', e); process.exit(2); });
