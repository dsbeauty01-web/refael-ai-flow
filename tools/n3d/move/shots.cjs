// Stills and filmed clips of Nova's body (move add-on). The page clock is stepped by hand at 30 pictures a second, so two runs are the same.
//   NODE_PATH=/opt/npm-tools/node_modules PORT=8982 node tools/n3d/move/shots.cjs <page json> <WxH> <out prefix> stills 2,4.5,9 [extra address text]
//   ... film 0 12 [extra address text]      -> <out prefix>_%04d.jpg (canvas only), then ffmpeg makes the clip (see clip.sh)
//   extra address text: e.g. "&move=off" (the page as it was before the add-on), "&wb=good", "&calm=1" (pretend the phone asks for less motion)
//   env PRE="js" runs in the page after the start (pose experiments), env CLIP="x,y,w,h" cuts the stills, env PAGE=live.html
// Prints for every still: time, part, deepest hand-in-body value since the last still (engine's HD, metres), how far each foot moved on the floor
// while she rested, and the time the add-on's pose work took.
const { chromium } = require('playwright'), fs = require('fs');
const [cfg = 't-up', size = '1280x720', out = '/dev/shm/o/mv', mode = 'stills', a1 = '3', a2 = '', a3 = ''] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number), PORT = process.env.PORT || 8982, qs = mode === 'film' ? a3 : a2; // gest: <start second> <extra address text>
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: /calm=1/.test(qs) ? 'reduce' : 'no-preference' }), p = await ctx.newPage();
  p.on('pageerror', e => console.log('PAGE', e.message, (e.stack || '').slice(0, 300)));
  p.on('console', m => m.type() === 'error' && !/GL Driver/.test(m.text()) && console.log('CONSOLE', m.text().slice(0, 300)));
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto(`http://127.0.0.1:${PORT}/site/${process.env.PAGE || 'play.html'}?film=1&bot=1&voice=off&c=${cfg}${qs}`);
  await p.waitForFunction('window.ready', null, { timeout: 120000 }); await p.addStyleTag({ content: '*{transition:none!important}' });
  await p.evaluate('begin(false)'); await p.waitForTimeout(300);
  await p.evaluate(() => {
    window.TT = 0; window.R0 = __n.renderer.render; window.M = { hd: [0, 0], slide: [0, 0], ms: 0, n: 0, foot: null, hand: 9 };
    const B = __n.B, T = __n.T, v = new T.Vector3(), u = new T.Vector3(), a = new T.Vector3(), c = new T.Vector3();
    const hook = () => { const A = __n.api; if (A.poseHook && !A.poseHook.__t) { const f = A.poseHook; A.poseHook = (q, d) => { const t = performance.now(); const r = f(q, d); M.ms += performance.now() - t; M.n++; return r; }; A.poseHook.__t = 1; } };
    const seg = (P, A, C) => { a.copy(C).sub(A); const k = Math.min(1, Math.max(0, u.copy(P).sub(A).dot(a) / a.lengthSq())); return u.copy(A).addScaledVector(a, k).distanceTo(P); };
    window.one = draw => { hook(); if (draw) __n.renderer.render = R0; else __n.renderer.render = () => { }; step(1 / 30); TT += 1 / 30; __n.renderer.render = R0;
      M.hd[0] = Math.max(M.hd[0], HD[0]); M.hd[1] = Math.max(M.hd[1], HD[1]);
      /* feet: world place of both foot bones; counted only while she rests or talks (a dance may step) */
      const rest = !['dance', 'jam', 'reply', 'low', 'swing', 'sky', 'end', 'hold'].includes(P.n), f = ['LeftFoot', 'RightFoot'].map(n => B[n].getWorldPosition(new T.Vector3()));
      if (M.foot && rest && M.rest) f.forEach((q, i) => { M.slide[i] = Math.max(M.slide[i], Math.hypot(q.x - M.foot[i].x - (M.rootx - __n.api.root.position.x) * -1, q.z - M.foot[i].z)); }); else { M.foot = f; M.rootx = __n.api.root.position.x; } M.rest = rest; if (!rest) M.foot = null;
      /* hands against the thighs: nearest distance of a hand to the line hip joint -> knee -> ankle (the engine's guard stops at the hips) */
      for (const S of ['Left', 'Right']) { for (const hn of ['Hand', 'HandMiddle1', 'HandMiddle3']) { if (!B[S + hn]) continue; B[S + hn].getWorldPosition(v); for (const T2 of ['Left', 'Right']) { const d = Math.min(seg(v, B[T2 + 'UpLeg'].getWorldPosition(c), B[T2 + 'Leg'].getWorldPosition(new T.Vector3())), seg(v, B[T2 + 'Leg'].getWorldPosition(c), B[T2 + 'Foot'].getWorldPosition(new T.Vector3()))); M.hand = Math.min(M.hand, d); } } } };
    window.runTo = to => { while (TT < to - 1e-6) one(false); __n.renderer.render = R0; step(1e-6); };
    window.take = () => { const m = JSON.parse(JSON.stringify(M)); M.hd = [0, 0]; M.slide = [0, 0]; M.ms = 0; M.n = 0; M.hand = 9; M.foot = null; return { t: +TT.toFixed(2), part: P.n, talk: __n.api.talking, hd: m.hd.map(x => +x.toFixed(4)), slide: m.slide.map(x => +x.toFixed(4)), handToLeg: +m.hand.toFixed(3), hookMs: m.n ? +(m.ms / m.n).toFixed(3) : 0, calls: window.stats && stats.calls, move: window.MOVE ? MOVE.dbg() : null }; };
  });
  if (process.env.PRE) await p.evaluate(process.env.PRE);
  const clip = process.env.CLIP ? (([x, y, ww, hh]) => ({ x, y, width: ww, height: hh }))(process.env.CLIP.split(',').map(Number)) : undefined;
  if (mode === 'stills') for (const t of a1.split(',').map(Number)) { await p.evaluate(x => runTo(x), t); await p.screenshot({ path: `${out}_${String(t).replace('.', '_')}.jpg`, type: 'jpeg', quality: 86, clip }); console.log(JSON.stringify(await p.evaluate('take()'))); }
  else if (mode === 'gest') { /* every gesture of the library held still, both hands: <out>_<name>_<L|R>.jpg */ await p.evaluate(x => runTo(x), +a1 || 5);
    for (const g of await p.evaluate('Object.keys(MOVE.GS)')) for (const L of [1, 0]) { await p.evaluate(([g, L]) => { MOVE.S.acts.length = 0; MOVE.test = { g, L }; runTo(TT + 1.3); }, [g, L]); await p.screenshot({ path: `${out}_${g}_${L ? 'L' : 'R'}.jpg`, type: 'jpeg', quality: 86, clip }); const t = await p.evaluate('take()'); console.log(g, L, JSON.stringify(t.hd), t.handToLeg); } }
  else { const t0 = +a1, t1 = +a2; await p.evaluate(x => runTo(x), t0); let i = 0;
    while (true) { const d = await p.evaluate(() => { one(true); return [TT, document.getElementById('c').toDataURL('image/jpeg', .88)]; }); fs.writeFileSync(`${out}_${String(i++).padStart(4, '0')}.jpg`, Buffer.from(d[1].split(',')[1], 'base64')); if (d[0] >= t1) break; }
    console.log(JSON.stringify(await p.evaluate('take()')), 'frames', i); }
  await b.close();
})();
