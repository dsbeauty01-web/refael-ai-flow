// Stills of the Up Groove cues at 390x844, with a pretend child through the real camera path (bench_page.js).
//   NODE_PATH=/opt/npm-tools/node_modules PORT=8991 CFG=t-up node stills.cjs <out folder> [page=live.html]
// Each still = a player from the list below, run until a moment is true, then drawn once.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const HERE = __dirname, LM = path.join(HERE, 'lm'), OUT = process.argv[2] || '/dev/shm/out/detect', PAGE = process.argv[3] || 'live.html';
const CFG = process.env.CFG || 'groove2', PORT = process.env.PORT || 8991;
const kid = { src: 'model', bias: .03, sd: .06, amp: .9, leak: .3, seed: 108 }, W = '__n.wv', frac = `(${W}.beat-Math.floor(${W}.beat))`;
const SHOTS = [
  ['1-count-in', kid, `${W}.st.task&&${W}.st.from>1e8&&document.getElementById('big').textContent==='READY'`, .12],
  ['2-ring-closing', kid, `${W}.st.task&&${W}.st.task.mode==='with'&&${W}.st.from<1e8&&${W}.st.n>=1&&${frac}>.55&&${frac}<.62`, 0],
  ['3-lift-word', kid, `${W}.st.task&&${W}.st.n>=2&&${W}.clock-${W}.st.flash<.02`, .1],
  ['4-your-turn-far', { ...kid, view: 'far' }, `${W}.st.task&&${W}.st.task.mode==='alone'&&${W}.st.n>=2&&${W}.clock-${W}.st.flash<.02`, .08],
  ['5-shoulders', kid, `${W}.st.task&&${W}.st.task.parts[0]==='shoulders'&&${W}.st.from<1e8&&${frac}>.7&&${frac}<.78`, 0],
  ['6-she-helps', { ...kid, parts: 'none' }, `${W}.st.help&&${frac}>.6&&${frac}<.68`, 0],
  ['7-whole-body', kid, `${W}.st.task&&${W}.st.task.parts==='all'&&${W}.st.n>=3&&${W}.clock-${W}.st.flash<.02`, .1],
  ['8-ankles-hidden', { ...kid, view: 'feet' }, `${W}.st.task&&${W}.st.n>=2&&${W}.clock-${W}.st.flash<.02`, .1],
];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const [name, spec, cond, more] of SHOTS.filter(s => !process.env.ONLY || process.env.ONLY.split(',').some(o => s[0].includes(o)))) {
    const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    try {
      const p = await b.newPage({ viewport: { width: 390, height: 844 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(300000);
      await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
      await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
      await p.goto(`http://127.0.0.1:${PORT}/site/${PAGE}?film=1&voice=off&c=${CFG}`);
      await p.waitForFunction('window.ready', null, { timeout: 240000 }); await p.addStyleTag({ content: '*{transition:none!important}' });
      await p.addScriptTag({ path: path.join(HERE, 'bench_page.js') });
      const need = [`sway-${spec.view || 'mid'}`], data = {}; for (const n of need) data[n] = JSON.parse(fs.readFileSync(path.join(LM, n + '.json'), 'utf8'));
      await p.evaluate('begin(false)'); await p.waitForTimeout(300);
      const t = await p.evaluate(([spec, data, cond, more]) => {
        const B = window.BP = makeBench(spec, data); __n.fake(B.video, B.landmarker);
        const R0 = __n.renderer.render, f = new Function('return ' + cond), dt = 1 / 30; let T = 0;
        __n.renderer.render = () => { }; while (T < 330 && P.n !== 'done' && !f()) { step(dt); T += dt; B.tick(); if (((T * 30) | 0) % 3 === 0) B.paint(); }
        for (let i = 0; i < more * 60; i++) { step(1 / 60); B.paint(); }
        __n.renderer.render = R0; B.paint(); step(1e-4); return +T.toFixed(1);
      }, [spec, data, cond, more]);
      await p.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 88 });
      console.log(name, 'at', t, 's', errs.length ? 'PAGE ERROR ' + errs[0] : '');
    } finally { await b.close().catch(() => { }); }
  }
})();
