// Human Nova test page: stills and a filmed clip with her recorded voice. 28 Dec 2026, lane n11.
// node tools/n3d/human/film.cjs <out dir> <WxH> still|clip|faces [page=nova-h] [seconds=20]
//   still = one picture of the waiting page + one while she talks; clip = <seconds> s at 25 pictures a second, sound mixed in at the logged start of every line;
//   faces = a close-up of every viseme, a blink and a smile, drawn by the real page (the engine's face is held still for it).
process.env.TMPDIR = process.env.TMPDIR || '/dev/shm/tmp-qa';
const fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process'), L = require('../test/lib.cjs');
const [out, size = '390x844', mode = 'still', page = 'nova-h', secs = '20'] = process.argv.slice(2), FPS = 25, SITE = path.resolve(__dirname, '../../../public/n3d');
(async () => {
  fs.mkdirSync(out, { recursive: true }); const srv = await L.serve(0), [w, h] = size.split('x').map(Number);
  const b = await L.browser(), ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: mode === 'clip' ? 1 : 2 }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/GL Driver|GPU stall/.test(m.text())) errs.push(m.text().slice(0, 200)); }); p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  const THREE = process.env.THREE_DIR || '/dev/shm/t/package/'; await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(THREE + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto(`http://127.0.0.1:${srv.port}/site/play.html?film=1&c=${page}`); await p.waitForFunction('window.ready === true', null, { timeout: 120000 });
  await p.addStyleTag({ content: '*{transition:none!important;animation:none!important}' });
  const shot = f => p.screenshot({ path: path.join(out, f), type: 'jpeg', quality: 92, timeout: 180000 }), stepN = n => p.evaluate(n => { for (let i = 0; i < n; i++) step(1 / 25); }, n);
  const info = await p.evaluate(() => { const n = __n, r = n.renderer.info.render; return { calls: r.calls, tris: r.triangles, bones: Object.keys(n.B).length, morphs: n.api.faces.length ? Object.keys(n.api.faces[0].morphTargetDictionary).length : 0, banners: [...document.querySelectorAll('div')].filter(d => d.style.background.includes('192, 24, 43')).map(d => d.textContent) }; });
  console.log(JSON.stringify(info));
  if (mode === 'still') { await stepN(50); await shot(`still_${size}_wait.jpg`); await p.evaluate(() => document.getElementById('c').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await p.waitForTimeout(600); await stepN(38); await shot(`still_${size}_talk.jpg`); await stepN(110); await shot(`still_${size}_talk2.jpg`); }
  if (mode === 'faces') {
    await stepN(40); await p.addStyleTag({ content: '#say,#cr,#go,#hbtn{visibility:hidden!important}' });
    const hold = n => p.evaluate(n => { const h = {}; if (n === 'BLINK') h.eyeBlinkLeft = h.eyeBlinkRight = 1; else if (n === 'SMILE') { h.smileSoft = 1; h.cheekSquintLeft = h.cheekSquintRight = .4; } else if (n !== 'rest') h[n] = 1; HUMAN.hold = h; window.__shot = window.__close; Object.assign(__n.view, { x: __close[0], y: __close[1], h: Math.max(__close[2], (__close[3] || 330) / (innerWidth / innerHeight)) }); for (let i = 0; i < 6; i++) step(1 / 25); }, n);
    const names = ['rest', ...'sil PP FF TH DD kk CH SS nn RR aa E I O U'.split(' ').map(v => 'viseme_' + v), 'BLINK', 'SMILE', 'jawOpen', 'browInnerUp'];
    await p.evaluate(() => { window.__close = __n.api.CFG.shots.face || [0, 470, 300, 100]; });
    for (const n of names) { await hold(n); await shot('face_' + n + '.jpg'); }
  }
  if (mode === 'clip') {
    const n = Math.round(+secs * FPS), mp4 = path.join(out, `raw_${size}.mp4`), f = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '' + FPS, '-i', '-', '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', mp4]);
    await p.addStyleTag({ content: '#go,#hbtn{visibility:hidden!important}' }); await p.evaluate('window.__filmClock0 = __n.now + 1 / 25');
    for (let i = 0; i < n; i++) { if (i === 50) { await p.evaluate(() => document.getElementById('c').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await p.waitForTimeout(500); }
      await p.evaluate('step(1/25)'); const j = await p.screenshot({ type: 'jpeg', quality: 93, timeout: 180000 }); if (!f.stdin.write(j)) await new Promise(r => f.stdin.once('drain', r)); }
    f.stdin.end(); await new Promise(r => f.on('close', r));
    const log = await p.evaluate(() => ({ LOG: window.LOG, voice: __n.api.CFG.voice })), lines = log.LOG.filter(e => /^[a-z]_/.test(e[1]));
    /* the page clock ran 1/25 s a picture from the first filmed picture: a line logged at clock c started at picture (c - clock of picture 0) */
    const clock0 = await p.evaluate('window.__filmClock0'); console.log('lines', JSON.stringify(lines), 'clock0', clock0);
    const args = ['-y', '-v', 'error', '-i', mp4]; lines.forEach(e => args.push('-i', path.join(SITE, 'live', log.voice, e[1] + '.mp3')));
    const fl = lines.map((e, i) => `[${i + 1}:a]adelay=${Math.round((e[0] - clock0) * 1000)}:all=1[a${i}]`).join(';') + ';' + lines.map((e, i) => `[a${i}]`).join('') + `amix=inputs=${lines.length}:normalize=0[a]`;
    if (lines.length) { execFileSync('ffmpeg', [...args, '-filter_complex', fl, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-t', secs, path.join(out, `nova-h_${size}.mp4`)]); console.log('WROTE', path.join(out, `nova-h_${size}.mp4`)); }
  }
  console.log('errors', JSON.stringify(errs)); await ctx.close(); await L.closeBrowser(); await srv.close();
})();
