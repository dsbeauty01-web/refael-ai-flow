// JOB A checks for Up Groove (cues-2 lane, 27 Dec 2026). One browser at a time.
//   NODE_PATH=/opt/npm-tools/node_modules PORT=8987 node tools/n3d/cues2/a.cjs stills <out> [site|before]   -> desk play + standing at a laptop: the head ring, the friend on screen
//   ... a.cjs signs <out>                                                                                  -> every fallback: which sign, which spoken line, when; no two lines at once
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const LAB = path.join(__dirname, '..', 'cues'), PORT = process.env.PORT || 8987, [cmd = 'stills', out = '/dev/shm/out/cues2/a', SITE = 'site'] = process.argv.slice(2);
const PHONE = [390, 844], LAP = [1280, 720], stand = { vw: 480, vh: 640, sw: .100, shY: .54, build: 'adult' };
async function open(view, cfg, query = '') {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: view[0], height: view[1] } }), errs = []; p.setDefaultTimeout(300000);
  p.on('pageerror', e => errs.push(e.message.slice(0, 300))); p.on('console', m => m.type() === 'error' && !/GL Driver|404/.test(m.text()) && errs.push(m.text().slice(0, 300)));
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto(`http://127.0.0.1:${PORT}/${SITE}/play.html?film=1&voice=off&c=${cfg}${query}`);
  await p.waitForFunction('window.ready', null, { timeout: 240000 }); await p.addStyleTag({ content: '*{transition:none!important}' });
  await p.addScriptTag({ path: path.join(LAB, 'player.js') });
  return { b, p, errs };
}
async function start(p, spec) {
  await p.evaluate('begin(false)'); await p.waitForTimeout(300);
  await p.evaluate(spec => {
    if (spec) { const M = window.PLY = makePlayer({ ...spec, view: spec.vview || 'full' }); __n.fake(M.video, { detectForVideo() { const r = M.landmarker.detectForVideo(); M.paint(); return r; } }); }
    window.TT = 0; window.R0 = __n.renderer.render; window.SAID = []; window.EVL = [];
    __n.api.on('say', d => SAID.push([+__n.wv.clock.toFixed(2), d.n, d.d])); for (const n of ['lost', 'found', 'win', 'stepdone']) __n.api.on(n, d => EVL.push([+__n.wv.clock.toFixed(1), n, d && (d.why || d.part || d.id) || '']));
    window.runUntil = (cond, cap, more = 0) => { const f = new Function('return ' + cond), T1 = TT + cap; __n.renderer.render = () => { }; let ok = false;
      while (TT < T1 && P.n !== 'done') { step(1 / 30); TT += 1 / 30; if (f()) { ok = true; break; } }
      if (ok) for (let i = 0; i < Math.round(more * 60); i++) { step(1 / 60); TT += 1 / 60; } __n.renderer.render = R0; step(1e-4); return ok; };
  }, spec);
}
const W = '__n.wv', frac = `(${W}.beat-Math.floor(${W}.beat))`;
async function stills() {
  fs.mkdirSync(out, { recursive: true });
  for (const [name, spec] of [['desk', { vw: 1280, vh: 720, sw: .46, shY: .74, vview: 'desk', build: 'adult' }], ['standLap', { vw: 1280, vh: 720, sw: .170, shY: .30, build: 'adult' }]]) {
    const { b, p, errs } = await open(LAP, 't-up');
    try { await start(p, spec);
      for (const [m, cond, more] of [['friend', 'window.EXTRA&&EXTRA.A&&EXTRA.A.on&&EXTRA.A.t>1.2', 0], ['headring', `${W}.st.task&&${W}.st.task.parts[0]==='head'&&${W}.st.from<1e8&&${frac}>.5&&${frac}<.56`, 0], ['headhit', `${W}.st.task&&${W}.st.task.parts[0]==='head'&&${W}.st.n>=1&&${W}.clock-${W}.st.flash<.04`, .07], ['friendjam', `${W}.st.jam&&window.EXTRA&&EXTRA.A.on&&EXTRA.A.t>1.5`, 0]]) {
        const ok = await p.evaluate(([c, m]) => runUntil(c, 300, m), [cond, more]); if (!ok) { console.log(name, m, 'not reached'); continue; }
        await p.screenshot({ path: path.join(out, `${name}_${m}.jpg`), type: 'jpeg', quality: 90 });
        console.log(name, m, JSON.stringify(await p.evaluate(() => { const A = window.EXTRA && EXTRA.A; return { t: +TT.toFixed(1), friend: A && A.on ? { x: +A.x.toFixed(2), z: +A.z.toFixed(2), size: +A.size.toFixed(2) } : null, desk: !!__n.wv.st.desk }; })));
      }
      console.log(name, 'errors', errs.length, errs[0] || '');
    } finally { await b.close().catch(() => { }); }
  }
}
/* every fallback of CUES.md: the sign, the line she says for it, no line over another line (from the engine's own sound log) */
const CASES = {
  nobody: [PHONE, { ...stand, gone: [[0, 1e9]] }, 70], left: [PHONE, { ...stand, gone: [[30, 52]] }, 70], dark: [PHONE, { ...stand, vis: 'veryDark' }, 45],
  close: [PHONE, { ...stand, sw: .30, shY: .60, vview: 'desk' }, 45], tooFar: [PHONE, { ...stand, sw: .028, shY: .46 }, 45], noKnees: [PHONE, { ...stand, sw: .24, shY: .42 }, 45],
  desk: [LAP, { vw: 640, vh: 480, sw: .46, shY: .74, vview: 'desk', build: 'adult' }, 45], finger: [PHONE, null, 45], good: [PHONE, stand, 60]
};
async function signs() {
  fs.mkdirSync(out, { recursive: true }); const rows = [];
  for (const [name, [view, spec, secs]] of Object.entries(CASES)) {
    const { b, p, errs } = await open(view, 't-up');
    try { await start(p, spec); let shot = false; const seen = {};
      for (let t = 1; t <= secs; t++) { await p.evaluate(t => runUntil('false', t - TT), t);
        const s = await p.evaluate(() => ({ sign: (document.getElementById('usign') && !document.getElementById('usign').hidden && document.getElementById('usign').textContent) || '', n: SIGNV.log.length }));
        if (s.sign) seen[s.sign] = seen[s.sign] || t;
        if (!shot && s.n) { shot = true; await p.evaluate(() => runUntil('false', .5)); await p.screenshot({ path: path.join(out, `sign_${name}.jpg`), type: 'jpeg', quality: 88 }); } }
      const r = await p.evaluate(() => { const L = __n.api.LINES, said = SAID.map(([t, n, d]) => [t, n, +(t + d).toFixed(2)]); let over = 0; for (let i = 1; i < said.length; i++) if (said[i][0] < said[i - 1][2] - .02) over++;
        return { said, over, signv: SIGNV.log, banner: (document.getElementById('xerr') || {}).textContent || '', part: P.n, ev: EVL, text: SIGNV.log.map(x => L[x[2]].t) }; });
      rows.push([name, seen, r]);
      console.log(`== ${name}: signs seen (first second) ${JSON.stringify(seen)}\n   sign lines spoken ${JSON.stringify(r.signv)} ${JSON.stringify(r.text)}\n   all lines ${r.said.map(x => x.join(' ')).join(' | ')}\n   lines that start over another line: ${r.over} · red banner: "${r.banner}" · events ${r.ev.map(e => e.join(' ')).join(', ')} · page errors ${errs.length} ${errs[0] || ''}`);
    } finally { await b.close().catch(() => { }); }
  }
  fs.writeFileSync(path.join(out, 'signs.json'), JSON.stringify(rows));
}
(cmd === 'signs' ? signs() : stills()).catch(e => { console.error(e); process.exit(1); });
