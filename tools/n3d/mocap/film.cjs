const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs'), { spawn } = require('child_process');
const [out, binf, FPS, mode] = [process.argv[2], process.argv[3], +process.argv[4], process.argv[5] || ''];
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 432, height: 776 }, deviceScaleFactor: 1.25 });
  p.on('pageerror', e => console.log('PAGE', e.message));
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto('http://127.0.0.1:' + (process.env.PORT || 8978) + '/site/live.html?film=1&bot=1&voice=off&c=mocap');
  await p.waitForFunction('window.ready', null, { timeout: 90000 });
  const rest = await p.evaluate(`(()=>{const w=n=>{const v=new __n.T.Vector3();__n.B[n].getWorldPosition(v);return [v.x,v.y,v.z]};return {Hips:w('Hips'),LF:w('LeftFoot'),LU:w('LeftUpLeg'),LL:w('LeftLeg'),LA:w('LeftArm'),RA:w('RightArm'),Head:w('Head')}})()`);
  console.log(JSON.stringify(rest)); if (mode === 'rest') { await b.close(); return; }
  const data = [...new Int16Array(fs.readFileSync(binf).buffer)];
  await p.evaluate(([d, fps]) => { const a = Float32Array.from(d), n = a.length / 65; window.MF = 0; __n.MV.idle = () => { const p = __n.pose(), i = Math.min(n - 1, Math.round(window.MF)) * 65; for (let j = 0; j < 56; j += 4) { const q = Math.hypot(a[i + j], a[i + j + 1], a[i + j + 2], a[i + j + 3]); for (let k = 0; k < 4; k++) p[j + k] = a[i + j + k] / q; } for (let j = 56; j < 65; j++) p[j] = a[i + j] / 16000; p[65] = p[66] = .22; return p; }; }, [data, FPS]);
  await p.evaluate('__n.renderer.setPixelRatio(1.25);dispatchEvent(new Event("resize"))'); await p.addStyleTag({ content: '*{transition:none!important} #ui,#hud,button{visibility:hidden!important}' });
  const n = data.length / 65, f = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '' + FPS, '-i', '-', '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', out]);
  for (let i = 0; i < 20; i++) await p.evaluate('step(1/24)');
  for (let i = 0; i < n; i++) { await p.evaluate(`window.MF=${i};step(${1 / FPS})`); const j = await p.screenshot({ type: 'jpeg', quality: 92 }); if (!f.stdin.write(j)) await new Promise(r => f.stdin.once('drain', r)); }
  f.stdin.end(); await new Promise(r => f.on('close', r)); console.log('DONE', n); await b.close();
})();
