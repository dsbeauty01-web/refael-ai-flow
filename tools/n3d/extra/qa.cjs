// Independent QA of the extras (27 Dec 2026). Own runs, own stills. PORT=8986 OUT=/dev/shm/out/extra-qa node tools/n3d/extra/qa.cjs <mode> ...
//   seq <page> <wb> "<js start test>" <name> [n=6] [gap s=.3] [lead s=0] [cam]   -> n stills + one strip OUT/qa/<name>.jpg   (env FRIENDS='{"bop":{"n":2}}', QS='&xlv=2')
//   cover <page> <wb> [cam]   -> whole game: does the friend, its name tag or the shelf ever touch Nova's face, her hands, the "You" box, a button, the speech bubble, the big word?
//   leak <page> [n=2000]      -> n drawn pictures through the extras: geometries and textures at the start and the end
//   store                     -> shelf after a reload, and with a phone that refuses to save (private mode)
//   cost                      -> draw calls and triangles: friend off / on, for every -x page and phone level
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs'), { execFileSync } = require('child_process');
const [mode, ...ARG] = process.argv.slice(2), OUT = process.env.OUT || '/dev/shm/out/extra-qa', PORT = process.env.PORT || 8986; fs.mkdirSync(OUT + '/qa', { recursive: true });
async function open(cfg, wb = 'good', o = {}) {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(); p.setDefaultTimeout(300000);
  const errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('PAGE', e.message, (e.stack || '').slice(0, 300)); });
  p.on('console', m => /error|warn/i.test(m.type()) && !/GL Driver|GPU stall|KHR_parallel|ReadPixels/.test(m.text()) && (errs.push(m.text()), console.log('CON', m.text().slice(0, 300))));
  await ctx.addInitScript(([f, deny]) => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    if (deny === 'write') Storage.prototype.setItem = () => { throw new DOMException('QuotaExceededError'); };
    if (deny === 'all') Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('SecurityError'); } });
    if (f) try { localStorage.setItem('nova.friends.v1', f); } catch (e) { } }, [o.friends || process.env.FRIENDS || '', o.deny || '']);
  await ctx.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  const url = `http://127.0.0.1:${PORT}/site/live.html?film=1${process.env.QS || ''}${o.nobot ? '' : '&bot=1'}&voice=off&c=${cfg}&wb=${wb}${o.q || ''}`;
  const boot = async () => { await p.waitForFunction('window.ready', null, { timeout: 300000 }); await p.addStyleTag({ content: '*{transition:none!important}' }); await p.evaluate(() => {
    const n = __n, R0 = n.renderer.render.bind(n.renderer);
    window.D = { t: 0, stop: null, each: null, tick(dt) { step(dt); this.t += dt; if (this.each) this.each(); }, run(sec, dt = 1 / 30) { n.renderer.render = () => { }; const end = this.t + sec - 1e-6; while (this.t < end && !(this.stop && this.stop())) this.tick(dt); n.renderer.render = R0; },
      draw() { n.renderer.render = R0; step(1e-5); }, until(f, max = 420) { this.stop = f; this.run(max); this.stop = null; return this.t; } }; }); };
  await p.goto(url); await boot(); return { b, p, errs, boot };
}
const fakeCam = (p, kind) => p.evaluate(kind => {
  const c = document.createElement('canvas'); c.width = 480; c.height = 640; c.getContext('2d').fillRect(0, 0, 480, 640); for (const [k, v] of [['videoWidth', 480], ['videoHeight', 640], ['readyState', 4]]) Object.defineProperty(c, k, { value: v });
  const at = (x, y) => ({ x: .5 + x, y, z: 0, visibility: .9 });
  __n.fake(c, { detectForVideo(v, now) { const t = now / 1000, w = kind === 'shake' ? Math.sin(t * 7) : 0, j = () => (Math.random() - .5) * .002, k = Array.from({ length: 33 }, () => at(0, .5));
      k[0] = at(0, .22); k[7] = at(-.03, .21); k[8] = at(.03, .21); k[11] = at(-.09, .32); k[12] = at(.09, .32); k[13] = at(-.17, .30 - .05 * w); k[14] = at(.17, .30 + .05 * w); k[15] = at(-.20, .18 + .06 * w); k[16] = at(.24, .36 - .08 * w);
      k[23] = at(-.06, .56); k[24] = at(.06, .56); k[25] = at(-.06, .72); k[26] = at(.06, .72); k[27] = at(-.06, .88); k[28] = at(.06, .88); for (const q of k) { q.x += j(); q.y += j(); } return { landmarks: [k] }; } });
}, kind);
const begin = async (p, cam) => { await p.evaluate('begin(false)'); await p.waitForTimeout(350); if (cam && cam !== 'none' && cam !== 'finger') await fakeCam(p, cam); };
const xlog = p => p.evaluate("(window.EXTRA&&EXTRA.log||[]).map(x=>x.join(' ')).join(' | ')");

(async () => {
  if (mode === 'seq') {
    const [cfg, wb, cond, name, n = '6', gap = '.3', lead = '0', cam = 'none'] = ARG, { b, p, errs } = await open(cfg, wb, { nobot: cam !== 'none' }); await begin(p, cam);
    if (+lead) { const t0 = await p.evaluate(c => D.until(new Function('return ' + c), 420), cond); await b.close(); const o = await open(cfg, wb, { nobot: cam !== 'none' }); await begin(o.p, cam); await o.p.evaluate(t => D.until(() => D.t >= t, 420), t0 - lead); return await film(o.b, o.p, o.errs); }
    await p.evaluate(c => D.until(new Function('return ' + c), 420), cond); await film(b, p, errs);
    async function film(b, p, errs) { const fl = [];
      for (let i = 0; i < +n; i++) { if (i) await p.evaluate(g => D.run(g, 1 / 60), +gap); await p.evaluate('D.draw()'); const f = `${OUT}/qa/${name}-${i}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 90 }); fl.push(f); console.log(name, i, JSON.stringify(await p.evaluate('({t:+D.t.toFixed(2),part:P.n,calls:stats.calls,tri:stats.tri,geo:stats.geo,tex:stats.tex,on:!!(window.EXTRA&&EXTRA.A.on)})'))); }
      console.log('log:', await xlog(p), '| errors', errs.length); await b.close();
      if (+n > 1) execFileSync('ffmpeg', ['-y', '-v', 'error', ...fl.flatMap(f => ['-i', f]), '-filter_complex', `hstack=inputs=${fl.length}`, '-q:v', '3', `${OUT}/qa/${name}.jpg`]); }
  }
  if (mode === 'cover') {
    const [cfg, wb = 'good', cam = 'none'] = ARG, { b, p, errs } = await open(cfg, wb, { nobot: cam !== 'none' }); await begin(p, cam);
    const r = await p.evaluate(() => {
      const n = __n, T = n.T, v = new T.Vector3(), W = innerWidth, H = innerHeight, px = (x, y, z) => { v.set(x, y, z).project(n.cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }, wp = k => n.B[k] ? n.B[k].getWorldPosition(new T.Vector3()) : null;
      const hit = (a, b) => a && b && a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], rect = e => { if (!e) return null; const s = getComputedStyle(e), r = e.getBoundingClientRect(); return +s.opacity > .05 && s.visibility !== 'hidden' && s.display !== 'none' && r.width > 2 && !e.hidden && e.offsetParent !== null | s.position === 'fixed' ? [r.left, r.top, r.right, r.bottom] : null; };
      const C = {}, seen = { frames: 0, on: 0, minHand: 1e9, minHandAt: '', off: 0 }, add = (k) => { C[k] = (C[k] || 0) + 1; if (C[k] === 1) C[k + '@'] = D.t.toFixed(1) + ' ' + P.n; };
      D.each = () => {
        seen.frames++; n.cam.updateMatrixWorld(); const X = window.EXTRA; if (!X) return; const A = X.A, ui = [...document.querySelectorAll('button')].map(rect).filter(Boolean), you = rect(document.getElementById('you')), say = rect(document.getElementById('say')), big = rect(document.getElementById('big')), tag = rect(document.getElementById('xtag')), shelf = rect(document.getElementById('xsh')), bar = rect(document.getElementById('xen'));
        const h = wp('Head'), f0 = h && px(h.x, h.y + .16, h.z + .08), f1 = h && px(h.x + .11, h.y + .16, h.z + .08), fr = h ? Math.abs(f1[0] - f0[0]) * 1.25 : 0, face = h ? [f0[0] - fr, f0[1] - fr * 1.2, f0[0] + fr, f0[1] + fr * 1.2] : null;
        for (const [nm, r] of [['shelf', shelf], ['tag', tag], ['bar', bar]]) { if (!r) continue; if (hit(r, face)) add(nm + ' on FACE'); if (hit(r, you)) add(nm + ' on YOU'); if (ui.some(u => hit(r, u))) add(nm + ' on BUTTON'); if (hit(r, say)) add(nm + ' on speech bubble'); if (nm !== 'tag' && hit(r, big)) add(nm + ' on big word'); }
        if (!A.on || A.leave > 0) return; seen.on++; const s = A.size * A.grow, R = X.friend.root.position, pts = [[-.3, 0], [.3, 0], [-.3, 1.0], [.3, 1.0]].map(([x, y]) => px(R.x + x * s, y * s + (A.j || 0), R.z)), fb = [Math.min(...pts.map(q => q[0])), Math.min(...pts.map(q => q[1])), Math.max(...pts.map(q => q[0])), Math.max(...pts.map(q => q[1]))];
        if (hit(fb, face)) add('friend on FACE'); if (hit(fb, you)) add('friend on YOU'); if (ui.some(u => hit(fb, u))) add('friend on BUTTON'); if (fb[0] < -4 || fb[2] > W + 4) { add('friend off the screen edge'); seen.off = Math.max(seen.off, -fb[0], fb[2] - W); }
        for (const k of ['LeftHand', 'RightHand', 'LeftHandMiddle1', 'RightHandMiddle1', 'LeftForeArm', 'RightForeArm']) { const w = wp(k); if (!w) continue; const q = px(w.x, w.y, w.z), d = Math.max(fb[0] - q[0], q[0] - fb[2], fb[1] - q[1], q[1] - fb[3]); if (d < seen.minHand) { seen.minHand = d; seen.minHandAt = D.t.toFixed(1) + ' ' + P.n + ' ' + k; } if (d < 6) add('Nova hand on friend'); }
      };
      D.until(() => P.n === 'done', 420); D.run(1.5); D.each = null; return { C, seen: { ...seen, minHand: +seen.minHand.toFixed(0), off: +seen.off.toFixed(0) }, end: +D.t.toFixed(1), at: P.n };
    });
    console.log('COVER', cfg, wb, cam, JSON.stringify(r), '| errors', errs.length, '|', (await xlog(p)).slice(0, 600)); await b.close();
  }
  if (mode === 'reach') {                          // where Nova's hands and arms go on the screen (per part of the game), in 40-point bands: [left-most x, right-most x]
    const [cfg, wb = 'good', cam = 'none'] = ARG, { b, p } = await open(cfg, wb, { nobot: cam !== 'none' }); await begin(p, cam);
    const r = await p.evaluate(() => { const n = __n, T = n.T, v = new T.Vector3(), W = innerWidth, H = innerHeight, R = {};
      D.each = () => { if (P.n === 'wait' || P.n === 'done') return; n.cam.updateMatrixWorld(); const o = R[P.n] = R[P.n] || { n: 0, band: {}, head: [1e9, 0, 0, 0] }; o.n++;
        for (const k of ['LeftHand', 'RightHand', 'LeftHandMiddle1', 'RightHandMiddle1', 'LeftForeArm', 'RightForeArm', 'LeftHandMiddle3', 'RightHandMiddle3']) { if (!n.B[k]) continue; n.B[k].getWorldPosition(v).project(n.cam); const x = Math.round((v.x + 1) / 2 * W), y = (1 - v.y) / 2 * H, bn = Math.floor(y / 40) * 40, q = o.band[bn] = o.band[bn] || [1e9, -1e9]; q[0] = Math.min(q[0], x); q[1] = Math.max(q[1], x); }
        n.B.Head.getWorldPosition(v); v.y += .16; v.project(n.cam); const hx = Math.round((v.x + 1) / 2 * W), hy = Math.round((1 - v.y) / 2 * H); o.head = [Math.min(o.head[0], hx), Math.max(o.head[1], hx), Math.min(o.head[2] || 1e9, hy), Math.max(o.head[3], hy)]; };
      D.until(() => P.n === 'done', 420); D.each = null; return R; });
    for (const k in r) console.log('REACH', cfg, k.padEnd(8), 'pictures', r[k].n, 'head x', r[k].head.slice(0, 2).join('..'), 'y', r[k].head.slice(2).join('..'), '| hands by height:', Object.keys(r[k].band).sort((a, b) => a - b).map(y => y + ':' + r[k].band[y].join('-')).join('  ')); await b.close();
  }
  if (mode === 'leak') {
    const [cfg, N = '2000'] = ARG, { b, p, errs } = await open(cfg, 'good'); await begin(p);
    const r = await p.evaluate(N => { const S = []; let on = 0, ent = 0, was = false; for (let i = 0; i < N; i++) { D.draw(); D.tick(P.n === 'done' ? 1 / 30 : 1 / 15); const o = EXTRA.A.on; if (o) on++; if (o && !was) ent++; was = o; if (i % 250 === 0 || i === N - 1) S.push([i, stats.geo, stats.tex, stats.calls, stats.tri, +D.t.toFixed(0), P.n]); } return { S, on, ent, prog: __n.renderer.info.programs.length }; }, +N);
    console.log('LEAK', cfg, 'pictures', N, 'with a friend on screen', r.on, 'entrances', r.ent, 'shader programs', r.prog, '\n' + r.S.map(x => x.join('\t')).join('\n'), '\nerrors', errs.length); await b.close();
  }
  if (mode === 'store') {
    const sh = p => p.evaluate("({shelf:document.getElementById('xsh').innerText.replace(/\\s+/g,' '),store:(()=>{try{return localStorage.getItem('nova.friends.v1')}catch(e){return 'REFUSED'}})(),banner:!!document.getElementById('xerr')||!!document.getElementById('fxerr'),log:EXTRA.log.map(x=>x.join(' ')).filter(x=>/friend|enter/.test(x)).join(' | ')})");
    let { b, p, errs, boot } = await open('uppulse-x'); console.log('1 first visit, start screen ', JSON.stringify(await sh(p))); await begin(p); await p.evaluate("D.until(()=>EXTRA.A.on,200);D.run(1)"); console.log('2 Bop earned             ', JSON.stringify(await sh(p)));
    await p.reload(); await boot(); console.log('3 after RELOAD, start     ', JSON.stringify(await sh(p))); await begin(p); await p.evaluate("D.until(()=>EXTRA.A.on,200);D.run(1)"); console.log('4 earned again (visit 2)  ', JSON.stringify(await sh(p))); await p.evaluate("D.draw()"); await p.screenshot({ path: OUT + '/qa/store-visit2.jpg', type: 'jpeg', quality: 90 }); console.log('errors', errs.length); await b.close();
    for (const deny of ['write', 'all']) { ({ b, p, errs } = await open('uppulse-x', 'good', { deny })); console.log(deny, 'refused: start       ', JSON.stringify(await sh(p))); await begin(p); await p.evaluate("D.until(()=>EXTRA.A.on,200);D.run(1)"); console.log(deny, 'refused: Bop earned  ', JSON.stringify(await sh(p)));
      await p.evaluate("D.until(()=>P.n==='done',420);D.run(1);D.draw()"); console.log(deny, 'refused: end screen  ', JSON.stringify(await sh(p)), 'errors', errs.length, 'finished', await p.evaluate('P.n')); await p.screenshot({ path: `${OUT}/qa/store-${deny}.jpg`, type: 'jpeg', quality: 90 }); await b.close(); }
  }
  if (mode === 'cost') {
    for (const [cfg, off, lv] of [['uppulse-x', "P.n==='show'&&D.t>12", 0], ['uppulse-x', "P.n==='show'&&D.t>12", 1], ['uppulse-x', "P.n==='show'&&D.t>12", 2], ['groove2-x', "P.n==='show'&&D.t>12", 0], ['wave-x', "P.n==='turn'&&__n.wv.st.animal", 0], ['nova-x', "P.n==='hold'", 0], ['energy-x', "P.n==='dance'", 0]]) {
      process.env.QS = '&xlv=' + lv; const { b, p, errs } = await open(cfg); await begin(p);
      const r = await p.evaluate(off => { D.until(new Function('return ' + off + '&&!EXTRA.A.on'), 420); D.draw(); const a = { ...stats }; D.until(() => EXTRA.A.on && EXTRA.A.t > .9, 420); D.draw(); const c = { ...stats }; return { off: [a.calls, a.tri], on: [c.calls, c.tri], extraCalls: c.calls - a.calls, extraTri: c.tri - a.tri, friendTri: EXTRA.friend.tris ? EXTRA.friend.tris() : null }; }, off);
      console.log('COST', cfg.padEnd(10), 'level', lv, JSON.stringify(r), 'errors', errs.length); await b.close(); }
  }
})();
