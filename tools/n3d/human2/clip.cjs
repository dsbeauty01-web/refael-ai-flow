// A filmed clip of a page WITH her recorded voice: page frames at a fixed clock + the line files laid at the times she started them.
// node tools/n3d/human2/clip.cjs <page> <WxH> <out.mp4> [seconds = 20] [fps = 25] [shot "x,y,h,minw" = the page's own]
// Prints the time one picture took to draw here (software drawing: compare pages with each other, do not read it as phone speed).
const L = require('../test/lib.cjs'), fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const [c = 'nova-h2', size = '390x844', out = '/dev/shm/tmp-qa/human.mp4', secs = 20, fps = 25, shot = ''] = process.argv.slice(2);
(async () => { const fd = out + '.frames'; fs.rmSync(fd, { recursive: true, force: true }); fs.mkdirSync(fd, { recursive: true });
  const s = await L.serve(0), P = await L.open({ c, size, port: s.port, bot: false, wb: '', voice: '' }); await L.begin(P, false);
  await P.p.evaluate(() => { const g = document.getElementById('go'); if (g) g.style.display = 'none'; });
  if (shot) await P.p.evaluate(sh => { window.__shot = sh; }, shot.split(',').map(Number));
  const N = Math.round(secs * fps); let ms = 0;
  for (let i = 0; i < N; i++) { ms += await P.p.evaluate(dt => { const t = performance.now(); step(dt); const gl = __n.renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return performance.now() - t; }, 1 / fps); await P.p.screenshot({ path: `${fd}/f${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 }); }
  const info = await P.p.evaluate(() => ({ log: window.LOG, voice: new URL(__n.CFG.voice || './voice/', location.href.replace(/[^/]*$/, 'live/')).pathname, stats: window.stats, said: window.HUMAN && window.HUMAN.said }));
  const lines = info.log.filter(l => typeof l[1] === 'string' && !/[+\-]$/.test(l[1])), dir = path.join(__dirname, '../../../public/n3d', info.voice.replace(/^\/site\//, '')), a = ['-y', '-v', 'error', '-framerate', String(fps), '-i', `${fd}/f%04d.jpg`];
  const have = lines.filter(l => fs.existsSync(path.join(dir, l[1] + '.mp3'))); for (const l of have) a.push('-i', path.join(dir, l[1] + '.mp3'));
  const fl = have.map((l, i) => `[${i + 1}:a]adelay=${Math.round(l[0] * 1000)}:all=1[a${i}]`).join(';') + (have.length ? ';' + have.map((l, i) => `[a${i}]`).join('') + `amix=inputs=${have.length}:normalize=0[a]` : '');
  if (have.length) a.push('-filter_complex', fl, '-map', '0:v', '-map', '[a]', '-c:a', 'aac', '-b:a', '128k'); a.push('-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-t', String(secs), out);
  const r = spawnSync('ffmpeg', a); fs.rmSync(fd, { recursive: true, force: true });
  console.log(JSON.stringify({ page: c, size, out, ok: r.status === 0 || String(r.stderr).slice(0, 300), msPerPicture: +(ms / N).toFixed(1), stats: info.stats, lines: have.map(l => [l[0], l[1]]), errors: P.log.errors.slice(0, 4), bad: P.log.bad.slice(0, 4) }));
  await P.close(); await L.closeBrowser(); await s.close(); })().catch(e => { console.error('ERR', e); process.exit(1); });
