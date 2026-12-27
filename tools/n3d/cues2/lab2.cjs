// Cue lab for FREEZE and ENERGY (cues-2 lane, 27 Dec 2026): drawn pretend players, stills of every cue moment, light-to-body distance, timing, fallbacks, cost, a short film.
//   export NODE_PATH=/opt/npm-tools/node_modules PORT=8987 TMPDIR=/dev/shm/tmp-cues2
//   node lab2.cjs shots  <freeze|energy> <player|all> <out> [site|before]   stills + <player>.json (lights against the DRAWN body, % of body height)
//   node lab2.cjs timing <freeze|energy> [player]                           ring against the freeze / the beat, answer against the judge, live light against the movement
//   node lab2.cjs fall   <freeze|energy> <case|all> <out>                   no camera, nobody, walks out, dark, too close, far, top half: sign, spoken line, does it end
//   node lab2.cjs perf   <freeze|energy> <WxH> [site|before]                draw calls, ms a picture
//   node lab2.cjs clip   <freeze|energy> <player> <out.mp4> [seconds=14]    a film from page pictures
// "before" = a copy of the site from before this work, served next to it (git archive <commit> public/n3d). One browser at a time.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const HERE = __dirname, LAB = path.join(HERE, '..', 'cues'), PORT = process.env.PORT || 8987, [cmd = 'shots', GAME = 'freeze', a2 = 'all', a3 = '/dev/shm/out/cues2/run', a4] = process.argv.slice(2);
const CFG = { freeze: 't-freeze', energy: 't-energy' }[GAME], PHONE = [390, 844], LAP = [1280, 720];
const PLAYERS = {
  stand:   { view: PHONE, vw: 480, vh: 640, sw: .100, shY: .54, build: 'adult', note: 'standing 2.5 m, phone' },
  far:     { view: PHONE, vw: 480, vh: 640, sw: .060, shY: .50, build: 'adult', note: 'far and small (4 m), phone' },
  child:   { view: PHONE, vw: 480, vh: 640, sw: .075, shY: .66, build: 'child', note: 'small child 2.5 m, phone' },
  offL:    { view: PHONE, vw: 480, vh: 640, sw: .095, shY: .54, cx: .29, build: 'adult', note: 'standing, left of the middle, phone' },
  desk43:  { view: LAP, vw: 640, vh: 480, sw: .32, shY: .66, vview: 'desk', build: 'adult', note: 'sitting at a laptop, camera 4:3 (top half)' },
  desk169: { view: LAP, vw: 1280, vh: 720, sw: .40, shY: .66, vview: 'desk', build: 'adult', note: 'sitting at a laptop, camera 16:9 (top half)' },
  standLap:{ view: LAP, vw: 1280, vh: 720, sw: .170, shY: .30, build: 'adult', note: 'standing 2.5 m back from a laptop, 16:9' },
};
const EVT = t => `EVL.slice(-6).some(e=>e[1]==='${t}'&&__n.api.clock-e[0]<.03)`;
const MOM = {
  freeze: { good: [['1-dance', `P.n==='dance'&&P.i===1&&P.t>2.2`, 0], ['2-count', `P.n==='dance'&&P.i===1&&P.t>FRD[1]-.2`, 0], ['3-freeze', EVT('freeze'), .05], ['4-hold', `P.n==='hold'&&P.t>1.7`, 0], ['5-held', EVT('held'), .1]],
    arm: [['6-moving', `P.n==='hold'&&P.t>1.7`, 0], ['7-moved', EVT('held'), .12]] },
  energy: { big: [['1-start', `ENERGY.on&&ENERGY.t>1.6`, 0], ['2-fill', `ENERGY.on&&ENERGY.level===0&&ENERGY.charge>.5`, 0], ['3-ring', `ENERGY.on&&ENERGY.charge>.93&&(__n.api.beat()%1)>.5&&(__n.api.beat()%1)<.62`, 0], ['4-level', EVT('level'), .1], ['5-level2', `ENERGY.level===2&&ENERGY.charge>.4`, 0]],
    soft: [['6-soft', `ENERGY.on&&(window.CUES2?${EVT('near')}:ENERGY.t>12)`, .16]] }
};
async function open(view, site = 'site', query = '') {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: view[0], height: view[1] } }), errs = []; p.setDefaultTimeout(300000);
  p.on('pageerror', e => errs.push(e.message.slice(0, 300))); p.on('console', m => m.type() === 'error' && !/GL Driver|404/.test(m.text()) && errs.push(m.text().slice(0, 300)));
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto(`http://127.0.0.1:${PORT}/${site}/play.html?film=1&voice=off&c=${CFG}${query}`);
  await p.waitForFunction('window.ready', null, { timeout: 240000 }); await p.addStyleTag({ content: '*{transition:none!important}' });
  await p.addScriptTag({ path: path.join(LAB, 'player.js') }); await p.addScriptTag({ path: path.join(HERE, 'player2.js') });
  return { b, p, errs };
}
async function start(p, spec, kind) {
  await p.evaluate('begin(false)'); await p.waitForTimeout(300);
  await p.evaluate(([spec, kind]) => {
    window.LABYC = document.getElementById('yc2') ? 'yc2' : 'yc'; window.CUE = {};
    if (spec) { makeDancer(kind); const M = window.PLY = makePlayer({ ...spec, view: spec.vview || 'full' }); __n.fake(M.video, { detectForVideo() { const r = M.landmarker.detectForVideo(); M.paint(); return r; } }); M.watch(); }
    window.TT = 0; window.R0 = __n.renderer.render; window.EVL = []; window.SAID = []; window.FRD = {};
    (function walk(st) { for (let i = 0; i < (st || []).length; i++) { const s = st[i]; if (s.steps) walk(s.steps); if (s.freeze && i > 0 && st[i - 1].dur) FRD[s.i || 1] = st[i - 1].dur; } })(__n.CFG.show);
    for (const n of ['lift', 'miss', 'near', 'streak', 'step', 'stepdone', 'win', 'cue', 'lost', 'found', 'freeze', 'held', 'level', 'help', 'moveon']) __n.api.on(n, d => EVL.push([+__n.api.clock.toFixed(3), n, d && (d.id || d.part || d.why || (d.good !== undefined ? 'good=' + d.good : '') || d.n || '')]));
    __n.api.on('say', d => SAID.push([+__n.api.clock.toFixed(2), d.n, +(__n.api.clock + d.d).toFixed(2), d.by || '']));
    window.runUntil = (cond, cap, more = 0) => { const f = new Function('return ' + cond), T1 = TT + cap; __n.renderer.render = () => { }; let ok = false;
      while (TT < T1 && P.n !== 'done') { step(1 / 30); TT += 1 / 30; if (f()) { ok = true; break; } }
      if (ok) for (let i = 0; i < Math.round(more * 60); i++) { step(1 / 60); TT += 1 / 60; } __n.renderer.render = R0; step(1e-4); return ok; };
  }, [spec, kind]);
}
const grab = async (p, file) => { await p.screenshot({ path: file + '.jpg', type: 'jpeg', quality: 88 }); };
async function shots(name, out, site) {
  const spec = PLAYERS[name], res = { player: name, note: spec.note, site, moments: {} };
  for (const [kind, moms] of Object.entries(MOM[GAME])) {
    if (kind !== Object.keys(MOM[GAME])[0] && !['stand', 'desk169'].includes(name)) continue;       // the second kind of player (moves an arm / moves softly): two views are enough
    const { b, p, errs } = await open(spec.view, site);
    try { await start(p, spec, kind);
      for (const [m, cond, more] of moms) { const ok = await p.evaluate(([c, m]) => runUntil(c, 200, m), [cond, more]); if (!ok) { res.moments[m] = null; continue; }
        await grab(p, path.join(out, `${GAME}_${name}_${m}`)); res.moments[m] = await p.evaluate('CUEM2.measure()'); }
      res['errs_' + kind] = errs; res['holds_' + kind] = await p.evaluate('window.CUES2 ? CUES2.holds : (window.FRZ || null)');
    } finally { await b.close().catch(() => { }); }
  }
  fs.writeFileSync(path.join(out, `${GAME}_${name}.json`), JSON.stringify(res));
  console.log(`== ${GAME} ${name} (${spec.note}) [${site}]\n   ` + Object.entries(res.moments).map(([m, v]) => !v ? m + ' NOT REACHED' : `${m} body ${v.you.bodyPx}px you:` + (Object.entries(v.you.lights).map(([k, l]) => `${k} ${l.pct}%`).join(' ') || '(no light on the body)') + ' | nova:' + (Object.entries(v.nova.lights).map(([k, l]) => `${k} ${l.pct}%`).join(' ') || '(none)') + (Object.keys(v.far).length ? ' | cue far from the player: ' + JSON.stringify(v.far) + '% of body height' : '') + (v.you.sign ? ' | sign: ' + v.you.sign : '')).join('\n   ') + `\n   page errors ${JSON.stringify(Object.entries(res).filter(([k, v]) => k.startsWith('errs') && v.length))}`);
}
async function timing(kind) {
  const spec = PLAYERS.stand, { b, p, errs } = await open(spec.view), F = 1 / 60;
  try { await start(p, spec, kind || (GAME === 'freeze' ? 'good' : 'big'));
    if (GAME === 'freeze') {
      const out = []; for (const i of [1, 2]) {
        await p.evaluate(i => runUntil(`P.n==='dance'&&P.i===${i}&&P.t>FRD[${i}]-1.6`, 200), i);
        out.push(await p.evaluate(() => { const L = []; __n.renderer.render = () => { }; let n0 = EVL.length;
          for (let k = 0; k < 60 * 7.5; k++) { step(1 / 60); TT += 1 / 60; const ev = EVL.slice(n0).map(e => e[1]); n0 = EVL.length; const r = CUEM2.rings(), S = CUES2.S;
            L.push({ ev, you: r.you, nova: r.nova, flash: !!(window.CUE && CUE.flash), hands: (S.rise.hands || 0) > 0 && CUES2.phase === 'hold', armOn: !!DANCER.arm, arm: DANCER.kind === 'arm' && window.LABARM, phase: CUES2.phase, dots: CUES2.dots, word: __n.api.clock - CUES2.wordT < .05 ? CUES2.word : '' }); }
          __n.renderer.render = R0; const at = n => L.findIndex(x => x.ev.includes(n)), fz = at('freeze'), hd = at('held'); let fz0 = fz; let j = -1; for (let k = Math.max(0, fz - 12); k <= fz + 8 && j < 0; k++) if (L[k].you === 0) j = k;   /* the picture on which the ring has landed (0), near the freeze */
          let jn = -1; for (let k = Math.max(0, fz - 12); k <= fz + 8 && jn < 0; k++) if (L[k].nova === 0) jn = k; const before = [L[fz - 2] && L[fz - 2].you, L[fz - 1] && L[fz - 1].you].map(x => x == null ? null : +x.toFixed(3));
          const fl = L.findIndex((x, k) => k >= hd && x.flash), wd = L.findIndex((x, k) => k >= fz && x.word === 'FREEZE!'), d3 = L.findIndex(x => x.dots === 3), lit = L.findIndex((x, k) => k > fz && x.hands);
          const a0 = L.findIndex((x, k) => k > fz + 60 && x.armOn), a1 = L.findIndex((x, k) => k > a0 && !x.armOn), l0 = L.findIndex((x, k) => k >= a0 && x.hands), l1 = L.findIndex((x, k) => k >= a1 && !x.hands); const calm = a0 < 0 ? -1 : l1, moveToLight = a0 < 0 || l0 < 0 ? null : +((l0 - a0) / 60).toFixed(2); if (a0 >= 0) fz0 = a1; return { ringBefore: before, moveToLight, stopToCalm: calm < 0 ? null : +((calm - fz0) / 60).toFixed(2), ringYou: j - fz, ringNova: jn - fz, dot3: d3 - fz, wordFreeze: wd - fz, heldToFlash: fl < 0 ? null : fl - hd, heldWord: L[hd] && L.slice(hd, hd + 3).map(x => x.word).find(Boolean), holds: CUES2.holds.slice(-1)[0] }; }));
      }
      console.log(`timing freeze (${kind || 'good'}), pictures of 1/60 s, minus = before: ` + JSON.stringify(out) + ' errs ' + errs.length);
    } else {
      await p.evaluate(() => runUntil('ENERGY.on', 100));
      const r = await p.evaluate(() => { const L = []; __n.renderer.render = () => { }; let n0 = EVL.length, lb = __n.api.beat();
        for (let k = 0; k < 60 * 40 && ENERGY.on; k++) { step(1 / 60); TT += 1 / 60; const ev = EVL.slice(n0).map(e => e[1]); n0 = EVL.length; const b = __n.api.beat(), r = CUEM2.rings();
          L.push({ ev, click: Math.floor(b) !== Math.floor(lb), you: r.you, nova: r.nova, flash: !!CUE.flash, rise: CUES2.S.rise.hands || 0, sp: DANCER.sp, due: ENERGY.due ? 1 : 0, word: __n.api.clock - CUES2.wordT < .05 ? CUES2.word : '' }); lb = b; }
        __n.renderer.render = R0; const lv = L.map((x, k) => x.ev.includes('level') ? k : -1).filter(k => k >= 0), out = { levelOnBeat: [], ringYou: [], ringNova: [], flash: [], word: [], waitedForBeat: [] };
        for (const k of lv) { out.levelOnBeat.push(L[k].click ? 0 : 'off'); for (const key of ['you', 'nova']) { let mn = 1e9, j = -1; for (let q = Math.max(0, k - 20); q <= k + 6; q++) if (L[q] && L[q][key] != null && L[q][key] < mn - 1e-9) { mn = L[q][key]; j = q; } out[key === 'you' ? 'ringYou' : 'ringNova'].push(j < 0 ? null : j - k); }
          const f = L.findIndex((x, q) => q >= k && x.flash); out.flash.push(f - k); out.word.push(L.slice(k, k + 3).map(x => x.word).find(Boolean)); let d = 0; for (let q = k - 1; q >= 0 && L[q].due; q--) d++; out.waitedForBeat.push(+(d / 60).toFixed(2)); }
        const s0 = L.findIndex(x => x.sp > 0), r0 = L.findIndex((x, k) => k >= s0 && x.rise > .2); out.moveToBandGrows = s0 < 0 || r0 < 0 ? null : +((r0 - s0) / 60).toFixed(2); return out; });
      console.log(`timing energy (${kind || 'big'}), pictures of 1/60 s: ` + JSON.stringify(r) + ' errs ' + errs.length);
    }
  } finally { await b.close().catch(() => { }); }
}
const stand = PLAYERS.stand, FALL = {
  finger: [PHONE, null], nobody: [PHONE, { ...stand, gone: [[0, 1e9]] }], left: [PHONE, { ...stand, gone: [[24, 40]] }], dark: [PHONE, { ...stand, vis: 'veryDark' }],
  close: [PHONE, { ...stand, sw: .75, shY: .95, vview: 'desk' }], tooFar: [PHONE, { ...stand, sw: .028, shY: .46 }], desk: [LAP, PLAYERS.desk43], deskPhone: [PHONE, { ...stand, sw: .30, shY: .60, vview: 'desk' }]
};
async function fall(name, out) {
  const [view, spec] = FALL[name], { b, p, errs } = await open(view), kind = GAME === 'freeze' ? 'good' : 'big';
  try { await start(p, spec, kind); const seen = {}; let shot = 0;
    for (let t = 1; t <= 200; t++) { const done = await p.evaluate(t => { runUntil('false', t - TT); return P.n === 'done'; }, t);
      const s = await p.evaluate(() => { const e = document.getElementById('c2sign'); return { sign: e && !e.hidden ? e.textContent : '', n: CUES2.said.length }; }); if (s.sign && !seen[s.sign]) seen[s.sign] = t;
      if ((s.n > shot || t === 30) && shot < 2) { shot++; await p.evaluate(() => runUntil('false', .6)); await grab(p, path.join(out, `fall_${GAME}_${name}_${shot}`)); }
      if (done) break; }
    const r = await p.evaluate(() => { let over = 0; for (let i = 1; i < SAID.length; i++) if (SAID[i][0] < SAID[i - 1][2] - .02 && (SAID[i][3] === 'sign')) over++; let cut = 0; for (let i = 1; i < SAID.length; i++) if (SAID[i][0] < SAID[i - 1][2] - .02 && SAID[i - 1][3] === 'sign') cut++;
      return { end: +TT.toFixed(0), part: P.n, said: SAID.map(x => x.slice(0, 2).join(' ') + (x[3] ? '*' : '')).join(' | '), signOverLine: over, signCutByLine: cut, ev: EVL.filter(e => !['streak', 'cue', 'step'].includes(e[1])).map(e => e.slice(0, 3).join(' ')).join(', '), FRZ: window.FRZ, EN: window.ENERGY && ENERGY.result, holds: CUES2.holds, banner: (document.getElementById('xerr') || {}).textContent || '' }; });
    console.log(`== fall ${GAME} ${name}: ends ${r.end}s at "${r.part}" · signs (first second) ${JSON.stringify(seen)}\n   said (* = sign line) ${r.said}\n   sign line over another line: ${r.signOverLine} · sign line cut by a game line: ${r.signCutByLine} · banner "${r.banner}" · judge ${JSON.stringify(r.FRZ || r.EN)}\n   events ${r.ev}\n   page errors ${errs.length} ${errs[0] || ''}`);
    fs.writeFileSync(path.join(out, `fall_${GAME}_${name}.json`), JSON.stringify({ seen, r }));
  } finally { await b.close().catch(() => { }); }
}
async function perf(size, site) {
  const view = (size || '390x844').split('x').map(Number), { b, p } = await open(view, site || 'site');
  try { await start(p, PLAYERS[view[0] > view[1] ? 'desk43' : 'stand'], GAME === 'freeze' ? 'good' : 'big');
    await p.evaluate(g => runUntil(g === 'freeze' ? `P.n==='dance'&&P.t>1` : `ENERGY.on&&ENERGY.t>2`, 150), GAME);
    const r = await p.evaluate(() => { const I = __n.renderer.info; let calls = 0, tri = 0, n = 0; __n.renderer.render = () => { }; const t0 = performance.now(); for (let i = 0; i < 240; i++) step(1 / 60); const ms = (performance.now() - t0) / 240;
      __n.renderer.render = function (...a) { R0.apply(this, a); calls += I.render.calls; tri += I.render.triangles; }; for (let i = 0; i < 5; i++) { step(1 / 60); n++; } __n.renderer.render = R0;
      /* the add-on's own time a picture (its after-hook, which also paints the You box): measured alone, because the whole step time swings with the machine's load */
      const m = __n.MODS.find(q => q.after && /kit\.update/.test(String(q.after))); let own = null; if (m) { const f0 = m.after; let sum = 0; m.after = function (...a) { const t = performance.now(); const r = f0.apply(this, a); sum += performance.now() - t; return r; }; __n.renderer.render = () => { }; for (let i = 0; i < 300; i++) step(1 / 60); __n.renderer.render = R0; m.after = f0; own = +(sum / 300).toFixed(3); }
      return { calls: calls / n, tri: Math.round(tri / n), msNoDraw: +ms.toFixed(2), cuesAddOnMs: own, part: P.n }; });
    console.log('perf', GAME, site || 'site', view.join('x'), JSON.stringify(r)); } finally { await b.close().catch(() => { }); }
}
async function clip(name, out, secs = 14) {
  const spec = PLAYERS[name], { b, p, errs } = await open(spec.view), dir = out.replace(/\.mp4$/, '') + '_frames'; fs.mkdirSync(dir, { recursive: true });
  try { await start(p, spec, GAME === 'freeze' ? 'good' : 'big');
    await p.evaluate(g => runUntil(g === 'freeze' ? `P.n==='dance'&&P.i===1&&P.t>FRD[1]-4.2` : `ENERGY.on&&ENERGY.charge>.45`, 200), GAME);
    for (let i = 0; i < secs * 30; i++) { await p.evaluate(() => { step(1 / 30); TT += 1 / 30; }); await p.screenshot({ path: path.join(dir, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 86 }); }
  } finally { await b.close().catch(() => { }); }
  require('child_process').execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${dir}/%04d.jpg -vf "pad=ceil(iw/2)*2:ceil(ih/2)*2" -c:v libx264 -pix_fmt yuv420p -crf 21 ${out}`); fs.rmSync(dir, { recursive: true });
  console.log('clip', out, fs.statSync(out).size, 'bytes, page errors', errs.length, errs[0] || '');
}
(async () => {
  if (cmd === 'shots') { fs.mkdirSync(a3, { recursive: true }); for (const n of a2 === 'all' ? Object.keys(PLAYERS) : a2.split(',')) await shots(n, a3, a4 || 'site'); }
  else if (cmd === 'timing') await timing(a2 === 'all' ? '' : a2);
  else if (cmd === 'fall') { fs.mkdirSync(a3, { recursive: true }); for (const n of a2 === 'all' ? Object.keys(FALL) : a2.split(',')) await fall(n, a3); }
  else if (cmd === 'perf') await perf(a2, a3 === '/dev/shm/out/cues2/run' ? 'site' : a3);
  else if (cmd === 'clip') await clip(a2, a3, +(a4 || 14));
})().catch(e => { console.error(e); process.exit(1); });
