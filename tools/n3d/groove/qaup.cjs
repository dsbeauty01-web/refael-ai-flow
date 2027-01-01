// film original Nova on a t-up page from the film's camera: node qaup.cjs PAGE before|groove out.mp4 out.bones.json [n] [rate]
const { open } = require('./lib.cjs'), fs = require('fs'), { spawn } = require('child_process'); const [c, mode, out, bj, nn, rr] = process.argv.slice(2); const n = +(nn || 690), rate = +(rr || 30);
const NAMES = ['Hips', 'Spine2', 'Neck', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftHandMiddle1', 'RightArm', 'RightForeArm', 'RightHand', 'RightHandMiddle1', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase'];
(async () => { const { p, close, errors } = await open(c, { size: process.env.SIZE || '404x716', extra: '&px=' + (process.env.PX || 1.5) });
  await p.addStyleTag({ content: '*{transition:none!important}body>*:not(#c){display:none!important}#c{position:fixed!important;inset:0!important;width:100%!important;height:100%!important}' });
  const cm = process.env.CAM ? JSON.parse(process.env.CAM) : null;
  await p.evaluate(([cm, mode]) => { const A = __n.api; window.__half0 = A.HALF; 
    if (cm) { const [D, h, t] = cm, c = __n.cam, T = __n.T; c.fov = 58; c.position.set(0, h, D); c.lookAt(0, h - Math.tan(t) * D, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(true); const k = c.clone(); k.clearViewOffset(); k.updateProjectionMatrix(); k.updateMatrixWorld(true);
      const a = new T.Vector3(0, 1.36, 0).project(k), b = new T.Vector3(0, 0, 0).project(k), py = v => (1 - v.y) / 2 * 1500; window.__shot = [(a.x + 1) / 2 * 1707 - 838.5, (py(a) + py(b)) / 2, (py(b) - py(a)) * 1.34, 300]; } else window.__shot = [0, 760, 1000, 500];
    A.nX = A.nZ = 0; const r = __n.renderer, o = r.render; r.render = () => { }; 
    for (let i = 0; i < 20; i++) step(1 / 30);
    A.P('dance'); if (mode === 'before') { A.useSong({ id: 'u-jam', off: 0, len: 19.2, bps: 100 / 60 }); A.play(); const L = ['base', 'hype', 'baseM', 'hypeM'], MO = __n.MO, N = L.map(x => MO[x].beats), tot = N.reduce((a, b) => a + b); A.go(() => { let x = A.beat() % tot, i = 0; while (x >= N[i]) x -= N[i++]; const q = A.dance(L[i], x); return q; }, .01); }
    else { window.GROOVE.film(true); }
    for (let i = 0; i < 3; i++) step(.0001); r.render = o; }, [cm, mode]);
  const f = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(rate), '-i', '-', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', out]), bones = [], t0 = Date.now();
  for (let i = 0; i < n; i++) { const r = await p.evaluate(([i, rate, N, mode]) => { if (mode !== 'before') GROOVE.t = i / rate; step(1 / rate); const v = new __n.T.Vector3(), B = __n.B; return { b: N.map(n => B[n] ? B[n].getWorldPosition(v).toArray().map(x => +x.toFixed(4)) : null), j: document.getElementById('c').toDataURL('image/jpeg', .92) }; }, [i, rate, NAMES, mode]);
    bones.push(r.b); const j = Buffer.from(r.j.split(',')[1], 'base64'); if (!f.stdin.write(j)) await new Promise(r => f.stdin.once('drain', r)); }
  f.stdin.end(); await new Promise(r => f.on('close', r)); fs.writeFileSync(bj, JSON.stringify({ names: NAMES, rate, p: bones })); console.log(out, n, 'pictures', ((Date.now() - t0) / n).toFixed(0), 'ms each', errors.slice(0, 3)); await close(); })();
