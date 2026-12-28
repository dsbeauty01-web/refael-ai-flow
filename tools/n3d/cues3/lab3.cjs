// Cue lab for the WAVE (wave lane, 28 Dec 2026): drawn pretend players, stills of every cue moment, light-to-body distance, ring against the click, flash against the decision, fallbacks, cost.
//   export NODE_PATH=/opt/npm-tools/node_modules PORT=8721 TMPDIR=/dev/shm/tmp-cues3     (a page server whose /site is public/n3d; /before = an older copy, only for "before")
//   node lab3.cjs shots  <player|all> <out> [site|before]    stills + <player>.json     node lab3.cjs timing [player] [kind]
//   node lab3.cjs fall   <case|all> <out>                    nobody, walks out, no camera (finger), arm out of the picture, dark
//   node lab3.cjs perf   <WxH> [site|before]                 draw calls, ms a picture    node lab3.cjs catch <player> <out>   (the animal and the catch part; long)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const HERE = __dirname, LAB = path.join(HERE, '..', 'cues'), PORT = process.env.PORT || 8721, [cmd = 'shots', a2 = 'all', a3 = '/dev/shm/out/cues3', a4] = process.argv.slice(2), CFG = process.env.CFG || 't-wave', PHONE = [390, 844], LAP = [1280, 720];
const PLAYERS = {
  stand: { view: PHONE, vw: 480, vh: 640, sw: .100, shY: .42, build: 'adult', note: 'standing 2.5 m, phone' },
  far: { view: PHONE, vw: 480, vh: 640, sw: .060, shY: .45, build: 'adult', note: 'far and small, phone' },
  child: { view: PHONE, vw: 480, vh: 640, sw: .085, shY: .55, build: 'child', note: 'small child, phone' },
  desk43: { view: LAP, vw: 640, vh: 480, sw: .32, shY: .66, vview: 'desk', build: 'adult', note: 'sitting at a laptop, camera 4:3' },
  desk169: { view: LAP, vw: 1280, vh: 720, sw: .40, shY: .66, vview: 'desk', build: 'child', note: 'sitting at a laptop, camera 16:9' },
  deskPhone: { view: PHONE, vw: 480, vh: 640, sw: .24, shY: .60, vview: 'desk', build: 'child', note: 'close to a phone, desk play' },
  standLap: { view: LAP, vw: 1280, vh: 720, sw: .170, shY: .36, build: 'adult', note: 'standing back from a laptop, 16:9' },
};
const W = '__n.wv', K = `(${W}.st.task||{})`, AT = `(${W}.cue?${W}.cue.CS.b:-9)`, RING = `${W}.cue&&${W}.cue.CS.cue&&!(${W}.cue.ck.hit&&__n.now-${W}.cue.ck.hit.t<.6)`, EVT = (t, p) => `EVL.slice(-8).some(e=>e[1]==='${t}'${p ? `&&e[2]==='${p}'` : ''}&&__n.now-e[0]<.03)`, LIT = i => `${W}.cue&&${W}.cue.YS.lit[0]===${i}`;
const MOM = [
  ['01-dot2', `P.n==='show'&&${W}.cue&&${W}.cue.ck.dots===2`, 0], ['02-ring', `P.n==='show'&&${RING}&&${AT}>-.45&&${AT}<0`, 0], ['03-click', `P.n==='show'&&${RING}&&${AT}>=0`, 0], ['04-counted', EVT('lift', 'wrist'), .08],
  ['05-elbow', `P.n==='show'&&${LIT(4)}&&${RING}&&${AT}>-.3&&${AT}<0`, 0], ['06-shoulder', `P.n==='show'&&${LIT(3)}&&${RING}&&${AT}>-.3&&${AT}<0`, 0], ['07-shoulderOK', EVT('lift', 'shoulder'), .08],
  ['08-row1', `P.n==='show'&&${K}.kind==='row'&&${LIT(5)}&&${RING}&&${AT}>-.2&&${AT}<0`, 0], ['09-row2', `${LIT(4)}&&${RING}&&${AT}>-.2&&${AT}<0`, 0], ['10-row3', `${LIT(3)}&&${RING}&&${AT}>-.2&&${AT}<0`, 0], ['11-rowOK', EVT('lift', 'row'), .1],
  ['12-otherwrist', `P.n==='show'&&${K}.side===0&&${RING}&&${AT}>-.4&&${AT}<0`, 0], ['13-wave2', `!${W}.st.animal&&${K}.kind==='pass'&&${RING}&&${LIT(1)}&&${AT}>-.3&&${AT}<0`, 0], ['14-wave4', `!${W}.st.animal&&${K}.kind==='pass'&&${RING}&&${LIT(3)}&&${AT}>-.3&&${AT}<0`, 0], ['15-waveOK', EVT('lift', 'wave'), .1]];
async function open(view, site = 'site', q = '') {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: view[0], height: view[1] } }), errs = []; p.setDefaultTimeout(300000);
  p.on('pageerror', e => errs.push(e.message.slice(0, 300))); p.on('console', m => m.type() === 'error' && !/GL Driver|404/.test(m.text()) && errs.push(m.text().slice(0, 300)));
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto(`http://127.0.0.1:${PORT}/${site}/play.html?film=1&voice=off&c=${CFG}${q}`); await p.waitForFunction('window.ready', null, { timeout: 60000 }).catch(async e => { console.log('page did not start', errs); await b.close(); throw e; }); await p.addStyleTag({ content: '*{transition:none!important}' });
  await p.addScriptTag({ path: path.join(LAB, 'player.js') }); await p.addScriptTag({ path: path.join(HERE, 'player3.js') }); return { b, p, errs };
}
async function start(p, spec, kind = 'beat', amp) {
  await p.evaluate('begin(false)'); await p.waitForTimeout(300);
  await p.evaluate(([spec, kind, amp]) => {
    window.CUE = {}; if (spec) { makeWaver({ kind, amp }); const M = window.PLY = makePlayer({ ...spec, view: spec.vview || 'full' }); fixTips(M); __n.fake(M.video, { detectForVideo() { const r = M.landmarker.detectForVideo(); M.paint(); return r; } }); M.watch(); }
    window.TT = 0; window.R0 = __n.renderer.render; window.EVL = []; window.SAID = [];
    for (const n of ['lift', 'miss', 'near', 'streak', 'step', 'stepdone', 'win', 'cue', 'lost', 'found', 'desk']) __n.api.on(n, d => EVL.push([+__n.now.toFixed(3), n, d && (d.part || d.id || d.n || ''), d && d.why || d && d.at || '']));
    __n.api.on('say', d => SAID.push([+__n.now.toFixed(2), d.n]));
    const tap = () => { const wb = document.getElementById('wb'); if (window.NOPICK) return; if (wb && !wb.hidden && P.n === 'pick' && P.t > 2.5) wb.children[1].click(); };
    window.runUntil = (cond, cap, more = 0, fps = 60) => { const f = new Function('return ' + cond), T1 = TT + cap; __n.renderer.render = () => { }; let ok = false; while (TT < T1 && P.n !== 'done') { tap(); step(1 / fps); TT += 1 / fps; if (f()) { ok = true; break; } } if (ok) for (let i = 0; i < Math.round(more * 60); i++) { step(1 / 60); TT += 1 / 60; } __n.renderer.render = R0; step(1e-4); return ok; };
  }, [spec, kind, amp]);
}
const grab = (p, f) => p.screenshot({ path: f + '.jpg', type: 'jpeg', quality: 88 });
const line = (m, v) => !v ? m + ' NOT REACHED' : `${m} [${v.part}${v.desk ? ' desk' : ''} dots ${v.dots}] shoulders ${v.you.sw}px body ${v.you.bodyPx}px you: ` + (Object.entries(v.you.lights).filter(([, l]) => l.on || l.col === '#5dff9a').map(([k, l]) => `${k} ${l.pct}%${l.ring != null ? ' r' + l.ring.toFixed(2) : ''}`).join(', ') || '(no light)') + ' | nova: ' + (Object.entries(v.nova).filter(([, l]) => l.on).map(([k, l]) => `${k} ${l.pct}%${l.ring != null ? ' r' + l.ring.toFixed(2) : ''}`).join(', ') || '(none)');
async function shots(name, out, site) {
  const spec = PLAYERS[name], res = { player: name, note: spec.note, moments: {} }, { b, p, errs } = await open(spec.view, site);
  try { await start(p, spec); for (const [m, cond, more] of MOM) { const ok = await p.evaluate(([c, m]) => runUntil(c, 60, m), [cond, more]); if (!ok) { res.moments[m] = null; continue; } await grab(p, path.join(out, `${name}_${m}`)); res.moments[m] = await p.evaluate('CUEM3.measure()'); } res.errs = errs; } finally { await b.close().catch(() => { }); }
  { const { b, p, errs } = await open(spec.view, site); try { await start(p, spec, 'small', spec.vview ? .30 : .30); const ok = await p.evaluate(c => runUntil(c, 60, .12), EVT('near')); if (ok) { await grab(p, path.join(out, `${name}_20-almost`)); res.moments['20-almost'] = await p.evaluate('CUEM3.measure()'); } else res.moments['20-almost'] = null; } finally { await b.close().catch(() => { }); } }
  fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify(res)); console.log(`== ${name} (${spec.note})\n   ` + Object.entries(res.moments).map(([m, v]) => line(m, v)).join('\n   ') + '\n   errors ' + JSON.stringify(errs));
}
async function catchIt(name, out) {
  const spec = PLAYERS[name], { b, p, errs } = await open(spec.view);
  try { await start(p, spec); for (const [m, cond, more] of [['30-reveal', `P.n==='reveal'&&P.t>3`, 0], ['31-free', `P.n==='watch'&&${K}.kind==='free'&&P.t>1.5`, 0], ['32-send', `${W}.st.animal&&${W}.cue.ck.run&&${RING}&&${AT}>-.3&&${AT}<0`, 0], ['33-turnRing', `P.n==='turn'&&${W}.st.animal&&${RING}&&${AT}>-.4&&${AT}<0`, 0], ['34-turn3', `P.n==='turn'&&${W}.cue.YS.lit[0]===2&&${RING}&&${AT}>-.4&&${AT}<0`, 0], ['35-caught', EVT('lift', 'catch') + '||' + EVT('lift', 'back'), .1], ['36-back', `P.n==='turn'&&${K}.key==='f-'&&${RING}&&${AT}>-.3&&${AT}<0`, 0], ['37-end', `P.n==='ask'&&${W}.st.animal&&P.t>1`, 0]]) { const ok = await p.evaluate(([c, m]) => runUntil(c, 160, m), [cond, more]); if (!ok) { console.log(m, 'NOT REACHED'); continue; } await grab(p, path.join(out, `${name}_${m}`)); console.log(line(m, await p.evaluate('CUEM3.measure()'))); }
    console.log('errors', JSON.stringify(errs), JSON.stringify(await p.evaluate('window.WAVE||null'))); } finally { await b.close().catch(() => { }); }
}
async function timing(name = 'stand', kind = 'beat') {
  const spec = PLAYERS[name], { b, p, errs } = await open(spec.view);
  try { await start(p, spec, kind); const r = await p.evaluate(() => { __n.renderer.render = () => { }; const L = []; let n0 = 0, lk = null, hd = 0; const ring = { show: [], you: [] }, ringN = { show: [], you: [] }, flash = [], off = [], dots = [], ups = []; const wb = document.getElementById('wb');
      let cur = null; for (let k = 0; k < 60 * 150 && P.n !== 'reveal' && P.n !== 'done'; k++) { if (!wb.hidden && P.n === 'pick' && P.t > 2.5) wb.children[1].click(); step(1 / 60); const ev = EVL.slice(n0); n0 = EVL.length; const R = CUEM3.rings(), now = __n.now; const ht = __n.wv.cue.ck.hit; L.push([now, R.you, R.nova, !!ht && now - ht.t < .55]);
        for (const e of ev) { if (e[1] === 'cue') ups.push([e[3], P.n, k]); if (e[1] === 'lift') { flash.push(CUE.flash ? 0 : null); const g = __n.wv.cue.CS.hit; hd++; off.push(g ? 0 : 1); } } }
      for (const [at, part, k0] of ups) { let ky = null, kn = null; for (let k = k0; k < L.length && k < k0 + 70; k++) { if (ky == null && L[k][1] === 0) ky = k; if (kn == null && L[k][2] === 0) kn = k; if (ky != null && kn != null) break; } const kc = L.findIndex(x => x[0] >= at - 1e-6), w = part === 'show' ? 'show' : 'you'; if (kc >= 0) { ring[w].push(ky == null || L[ky][3] ? 'answered first' : ky - kc); ringN[w].push(kn == null || L[kn][3] ? 'answered first' : kn - kc); } }
      const cnt = a => { const o = {}; for (const x of a) o[x] = (o[x] || 0) + 1; return o; };
      return { ringOnPlayer: { show: cnt(ring.show), herTurnToWatch: cnt(ring.you) }, ringOnNova: { show: cnt(ringN.show), herTurnToWatch: cnt(ringN.you) }, lifts: flash.length, flashInTheSamePicture: flash.filter(x => x === 0).length, flashOnNovaSamePicture: off.filter(x => x === 0).length, steps: window.STEPS.map(s => s.slice(0, 3).join(' ')), near: EVL.filter(e => e[1] === 'near').length }; });
    console.log(`timing ${name} ${kind} (pictures of 1/60 s after the click; answered first = the lift was counted before the click, the green answer replaced the ring):\n` + JSON.stringify(r, null, 1), 'errors', JSON.stringify(errs)); } finally { await b.close().catch(() => { }); }
}
const S0 = PLAYERS.stand, FALL = { nobody: [PHONE, { ...S0, gone: [[0, 1e9]] }], left: [PHONE, { ...S0, gone: [[24, 34]] }], gone: [LAP, { ...PLAYERS.desk43, gone: [[24, 1e9]] }], finger: [PHONE, null], fingerLap: [LAP, null], armOut: [PHONE, { ...S0, sw: .17, cx: .72 }], dark: [PHONE, { ...S0, vis: 'veryDark' }], still: [PHONE, { ...S0 }, 'still'] };
async function fall(name, out) {
  const [view, spec, kind] = FALL[name], { b, p, errs } = await open(view); try { await start(p, spec, kind); let shot = 0;
    if (!spec) await p.evaluate(() => { const t0 = __n.api; window.FNG = setInterval(() => { }, 1e6); const s0 = window.step; window.step = dt => { const u = (__n.now % 3) / 3; if (P.n === 'watch' || P.n === 'turn') dispatchEvent(new PointerEvent('pointermove', { clientX: innerWidth * (u < .7 ? u / .7 : 1), clientY: innerHeight * .45 })); return s0(dt); }; });
    const ring = `${RING}&&${AT}>-.4&&${AT}<0`;
    for (const [c, cap] of name === 'finger' || name === 'fingerLap' ? [[`P.n==='show'&&${ring}`, 60], [EVT('lift'), 80], [`${K}.kind==='row'&&P.n==='watch'&&${ring}`, 200]] : [['TT>28', 40], ['TT>45', 40], ['TT>70', 40]]) { const ok = await p.evaluate(([c, n]) => runUntil(c, n, .05), [c, cap]); shot++; await grab(p, path.join(out, `fall_${name}_${shot}`)); if (!ok) console.log('   (not reached: ' + c.slice(0, 60) + ')'); if (await p.evaluate(`P.n==='done'`)) break; }
    await p.evaluate(() => { runUntil('false', 420, 0, 30); }); const r = await p.evaluate(() => ({ end: +TT.toFixed(0), part: P.n, steps: STEPS.map(s => s[0] + ':' + s[1]).join(', '), W: window.WAVE, ev: EVL.filter(e => ['lost', 'found', 'near', 'lift', 'win', 'miss'].includes(e[1])).map(e => e.slice(1, 3).join(' ') + '@' + e[0].toFixed(0)).slice(0, 30).join(', '), said: SAID.map(x => x[1]).join(' ') }));
    console.log(`== fall ${name}: ends ${r.end}s at "${r.part}" ${JSON.stringify(r.W)}\n   steps ${r.steps}\n   events ${r.ev}\n   said ${r.said}\n   errors ${JSON.stringify(errs)}`); } finally { await b.close().catch(() => { }); }
}
async function perf(size, site) {
  const view = (size || '390x844').split('x').map(Number), { b, p } = await open(view, site); try { await start(p, PLAYERS[view[0] > view[1] ? 'desk43' : 'stand'], 'robot'); const res = {};
    for (const [nm, c] of [['show', `P.n==='show'&&P.t>4&&__n.wv.st.task`], ['catch', `P.n==='turn'&&__n.wv.st.animal&&P.t>.3`]]) { const ok = await p.evaluate(c => runUntil(c, 300, 0, 30), c); if (!ok) { res[nm] = 'not reached'; continue; }
      res[nm] = await p.evaluate(() => { const I = __n.renderer.info; let calls = 0, tri = 0, n = 0; __n.renderer.render = () => { }; const a0 = __n.wv.after; let own = 0, d0 = __n.wv.drawYou, dr = 0; __n.wv.after = function (...a) { const t = performance.now(), r = a0.apply(this, a); own += performance.now() - t; return r; }; __n.wv.drawYou = function (...a) { const t = performance.now(), r = d0.apply(this, a); dr += performance.now() - t; return r; }; for (let i = 0; i < 90; i++) step(1 / 60); __n.wv.after = a0; __n.wv.drawYou = d0;
        __n.renderer.render = function (...a) { R0.apply(this, a); calls += I.render.calls; tri += I.render.triangles; }; for (let i = 0; i < 5; i++) { step(1 / 60); n++; } __n.renderer.render = R0; return { calls: calls / n, tri: Math.round(tri / n), lightsMs: +(own / 90).toFixed(2), youBoxMs: +(dr / 90).toFixed(2), part: P.n }; }); }
    console.log('perf', site, view.join('x'), JSON.stringify(res)); } finally { await b.close().catch(() => { }); }
}
(async () => { const out = a3; if (cmd === 'shots' || cmd === 'fall' || cmd === 'catch') fs.mkdirSync(out, { recursive: true });
  if (cmd === 'shots') for (const n of a2 === 'all' ? Object.keys(PLAYERS) : a2.split(',')) await shots(n, out, a4 || 'site'); else if (cmd === 'timing') await timing(a2 === 'all' ? 'stand' : a2, process.argv[4] || 'beat'); else if (cmd === 'fall') for (const n of a2 === 'all' ? Object.keys(FALL) : a2.split(',')) await fall(n, out); else if (cmd === 'catch') await catchIt(a2 === 'all' ? 'stand' : a2, out); else if (cmd === 'perf') await perf(a2 === 'all' ? '390x844' : a2, process.argv[4] || 'site'); })().catch(e => { console.error(e); process.exit(1); });
