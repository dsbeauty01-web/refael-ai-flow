// MOTION QA, part 1: the character plays a clip on its REAL page, filmed picture by picture from the front (the film's view).
// node qa.cjs PAGE CLIP out.mp4 out.bones.json   (PAGE = motion-nova | motion-rio). env SHOT='[x,middle,height,least width]', PX=1.5, SIZE=404x716
const { open } = require('./lib.cjs'), fs = require('fs'), { spawn } = require('child_process'); const [c, clip, out, bj] = process.argv.slice(2);
const NAMES = ['Hips', 'Spine2', 'Neck', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftHandMiddle1', 'RightArm', 'RightForeArm', 'RightHand', 'RightHandMiddle1', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase'];
(async () => { const { p, close, errors } = await open(c, { size: process.env.SIZE || '404x716', extra: '&px=' + (process.env.PX || 1.5) });
  await p.addStyleTag({ content: '*{transition:none!important}#say,#big,#cr,#go,#you,#mo,#rb,#rt,#rn{display:none!important}' });
  const shot = JSON.parse(process.env.SHOT || (c.includes('rio') ? '[0,560,1180,600]' : '[-12,640,1330,665]')); await p.evaluate(s => { window.__shot = s; }, shot);
  const m = await p.evaluate(n => { if (!window.MOTION) return null; const r = __n.renderer, o = r.render; r.render = () => { }; for (let i = 0; i < 40; i++) step(1 / 30); MOTION.play(n); MOTION.hold = true; MOTION.t = 0; for (let i = 0; i < 30; i++) step(1 / 30); r.render = o; return MOTION.META[n]; }, clip);
  if (!m) { console.log('NO MOTION', errors); await close(); process.exit(1); }
  const f = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(m.rate), '-i', '-', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', out]), bones = [], t0 = Date.now();
  for (let i = 0; i < m.n; i++) { const r = await p.evaluate(([i, rate, N]) => { MOTION.t = i / rate; step(1 / rate); const v = new __n.T.Vector3(), B = __n.B; return { b: N.map(n => B[n] ? B[n].getWorldPosition(v).toArray().map(x => +x.toFixed(4)) : null), j: document.getElementById('c').toDataURL('image/jpeg', .93) }; }, [i, m.rate, NAMES]);
    bones.push(r.b); const j = Buffer.from(r.j.split(',')[1], 'base64'); if (!f.stdin.write(j)) await new Promise(r => f.stdin.once('drain', r)); }
  f.stdin.end(); await new Promise(r => f.on('close', r)); fs.writeFileSync(bj, JSON.stringify({ names: NAMES, rate: m.rate, p: bones })); console.log(out, m.n, 'pictures', ((Date.now() - t0) / m.n).toFixed(0), 'ms each', errors.slice(0, 3)); await close(); })();
