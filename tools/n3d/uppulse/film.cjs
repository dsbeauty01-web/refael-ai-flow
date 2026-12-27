// Film a robot run of the up-pulse game frame by frame (25 a second), no cuts: node film.cjs out.mp4 [mode]
// Sound is added afterwards from the run's log: tools/n3d/wave/mix.py out.mp4 final.mp4 <live folder> uppulse.json
const { chromium } = require('playwright'), fs = require('fs'), { spawn } = require('child_process');
const out = process.argv[2], mode = process.argv[3] || 'good', FPS = 25;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 432, height: 936 }, deviceScaleFactor: 1.25 });
  p.on('pageerror', e => console.log('PAGE', e.message));
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({
    contentType: 'text/javascript', body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1])
  }));
  await p.goto('http://127.0.0.1:' + (process.env.PORT || 8978) + '/site/live.html?film=1&bot=1&c=' + (process.env.CFG || 'uppulse') + '&wb=' + mode);
  await p.waitForFunction('window.ready', null, { timeout: 90000 });
  await p.evaluate('__n.renderer.setPixelRatio(1.25);dispatchEvent(new Event("resize"));begin(false)');
  await p.waitForTimeout(800); await p.addStyleTag({ content: '*{transition:none!important}' });
  const f = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '' + FPS, '-i', '-',
    '-c:v', 'libx264', '-crf', '22', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', out]);
  const t0 = Date.now(); let i = 0, end = 0, clock = 0;
  while (i < 150 * FPS && end < 20) {
    const [done, c] = await p.evaluate('step(1/25);[P.n==="done",__n.wv.clock]'); if (done) end++; clock = c;
    const j = await p.screenshot({ type: 'jpeg', quality: 92 });
    if (!f.stdin.write(j)) await new Promise(r => f.stdin.once('drain', r));
    if (i++ % 250 === 0) console.log(i, ((Date.now() - t0) / 1000 / i).toFixed(2));
  }
  f.stdin.end(); await new Promise(r => f.on('close', r));
  fs.writeFileSync(out + '.log.json', JSON.stringify(await p.evaluate('LOG')));
  fs.writeFileSync(out + '.segs.json', JSON.stringify([[clock - i / FPS, clock]]));
  console.log('DONE', i / FPS); await b.close();
})();
