// Legs of Nova, measured and filmed (move add-on, part E). The page clock is stepped by hand at 60 pictures a second.
//   NODE_PATH=/opt/npm-tools/node_modules node tools/n3d/move/legs.cjs <page json> <WxH> <out dir> [from] [to] [extra address text, e.g. "&move=off" or "&legs=off"]
// Own web server (this checkout). One robot plays. Prints one line per kind of moment (rest, dance, lesson):
//   knee    = bend of each knee in degrees: smallest / middle / largest (0 = a straight stick)
//   weight  = how far the hips stand over one foot, share of the way from the middle to the foot: middle and largest
//   slide   = centimetres a foot travelled on the floor WHILE it carried weight or lay flat, per second (the ball of the foot; a lifted foot does not count)
//   steps   = how often a foot really left the floor, per 10 s · lift = highest ball of the foot, cm · jump = largest move of a foot between two pictures, cm
// env FILM="t0,t1,step" also writes canvas pictures for a contact sheet; env FAKE=pageScript runs after the start.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [cfg = 't-energy', size = '390x844', out = '/dev/shm/w/legs', from = '0', to = '40', qs = ''] = process.argv.slice(2), [w, h] = size.split('x').map(Number);
const ROOT = path.resolve(__dirname, '../../../public/n3d'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/site/, '')); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const pc = (a, q) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };
srv.listen(0, async () => {
  const PORT = srv.address().port, b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); let errs = 0;
  p.on('pageerror', e => { errs++; console.log('PAGE', e.message, (e.stack || '').slice(0, 300)); });
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync((process.env.THREE_DIR || '/dev/shm/t/package') + '/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto(`http://127.0.0.1:${PORT}/site/play.html?film=1&bot=1&voice=off&c=${cfg}${qs}`);
  await p.waitForFunction('window.ready', null, { timeout: 120000 }); await p.evaluate('begin(false)'); await p.waitForTimeout(300);
  await p.evaluate(() => { window.TT = 0; window.R0 = __n.renderer.render; window.ROW = []; const B = __n.B, V = __n.T.Vector3, g = n => B[n].getWorldPosition(new V()), u = new V(), v = new V();
    window.one = draw => { __n.renderer.render = draw ? R0 : () => { }; step(1 / 60); TT += 1 / 60; __n.renderer.render = R0; const hip = g('Hips'), o = { t: +TT.toFixed(3), n: P.n, les: window.MOVE && MOVE.les ? MOVE.les() : 0, k: [], f: [] };
      for (const S of ['Left', 'Right']) { const a = g(S + 'UpLeg'), k = g(S + 'Leg'), f = g(S + 'Foot'), t = B[S + 'ToeBase'] ? g(S + 'ToeBase') : f; u.copy(a).sub(k).normalize(); v.copy(f).sub(k).normalize(); o.k.push(180 - Math.acos(Math.max(-1, Math.min(1, u.dot(v)))) * 57.296); o.f.push([t.x, t.y, t.z, f.x, f.y, f.z]); }
      const m = (o.f[0][3] + o.f[1][3]) / 2, hf = Math.max(.03, (o.f[0][3] - o.f[1][3]) / 2); o.w = (hip.x - m) / hf; o.hy = hip.y; ROW.push(o); };
    window.runTo = x => { while (TT < x - 1e-6) one(false); }; });
  await p.evaluate(x => runTo(x), +from); await p.evaluate('ROW.length = 0');
  if (process.env.FAKE) await p.evaluate(process.env.FAKE);
  if (process.env.FILM) { fs.mkdirSync(out, { recursive: true }); const [t0, t1, st] = process.env.FILM.split(',').map(Number); let i = 0; for (let t = t0; t <= t1 + 1e-6; t += st) { await p.evaluate(x => { runTo(x); one(true); }, t); const d = await p.evaluate(() => { __n.renderer.render(__n.scene, __n.cam); step(1e-7); return document.getElementById('c').toDataURL('image/jpeg', .9); }); fs.writeFileSync(`${out}/${cfg}_${String(i++).padStart(3, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); } }
  await p.evaluate(x => runTo(x), +to); const R = await p.evaluate('ROW'); if (process.env.SHOW) console.log((await p.evaluate(process.env.SHOW))); if (process.env.RAW) fs.writeFileSync(process.env.RAW, JSON.stringify(R));
  const DANCE = ['dance', 'jam', 'reply', 'low', 'swing', 'sky', 'end'], kind = r => r.n === 'hold' ? 'hold' : DANCE.includes(r.n) ? 'dance' : r.les > .3 ? 'lesson' : 'rest', floor = [0, 1].map(s => pc(R.map(r => r.f[s][1]), .1)), fa = [0, 1].map(s => pc(R.map(r => r.f[s][4]), .1));
  const K = {}; for (let i = 1; i < R.length; i++) { const r = R[i], q = R[i - 1], k = K[kind(r)] = K[kind(r)] || { n: 0, kn: [], w: [], sl: 0, fl: 0, st: 0, lift: 0, jump: 0 }; k.n++; k.kn.push(r.k[0], r.k[1]); k.w.push(Math.abs(r.w));
    for (const s of [0, 1]) { const up = r.f[s][1] - floor[s], d = Math.hypot(r.f[s][0] - q.f[s][0], r.f[s][2] - q.f[s][2]) * 100, was = q.f[s][1] - floor[s]; if (up < .008 && was < .008) { k.sl += d; k.fl++; } if (up >= .012 && was < .012) k.st++; k.lift = Math.max(k.lift, up * 100); k.jump = Math.max(k.jump, Math.hypot(d, (up - was) * 100)); } }
  for (const n in K) { const k = K[n], s = k.n / 60; console.log(`${cfg} ${n.padEnd(6)} ${s.toFixed(0).padStart(3)} s · knee ${pc(k.kn, .02).toFixed(0)}/${pc(k.kn, .5).toFixed(0)}/${pc(k.kn, .98).toFixed(0)} · weight ${pc(k.w, .5).toFixed(2)}/${pc(k.w, .95).toFixed(2)} · slide ${(k.sl / Math.max(1, k.fl) * 60).toFixed(2)} cm/s · steps ${(k.st / s * 10).toFixed(1)}/10s · lift ${k.lift.toFixed(1)} · jump ${k.jump.toFixed(1)} cm`); }
  if (errs) console.log('PAGE ERRORS', errs); await b.close(); srv.close();
});
