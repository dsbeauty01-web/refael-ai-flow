// node film.cjs out.mp4 cfg w h talk(1/0) beats   : she says hello (talk) and then dances Refael's dance, 25 pictures a second
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs'), { spawn } = require('child_process');
const [out, cfg, w, h, talk, beats, stills] = process.argv.slice(2), BPS = 100 / 60, FPS = 25;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: w / 2, height: h / 2 }, deviceScaleFactor: 2 });
  p.on('pageerror', e => console.log('PAGE', e.stack.slice(0, 300)));
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto('http://127.0.0.1:' + (process.env.PORT || 8978) + '/site/live.html?film=1&bot=1&voice=off&c=' + cfg); await p.waitForFunction('window.ready', null, { timeout: 90000 });
  await p.addStyleTag({ content: '*{transition:none!important} #you,#ui,#hud,#go,#cr,#say{visibility:hidden!important}' });
  await p.evaluate(() => { const n = __n; n.renderer.setPixelRatio(2); dispatchEvent(new Event('resize')); n.pl.seen = false; window.BB = -1; window.DS = [-12, 690, 1010, 440]; const id = n.MV.idle; n.MV.idle = t => { if (BB < -.9) return id(t); const d = n.dance('hype', Math.max(0, BB)); return d; }; });
  const T0 = +talk ? 4.7 : 0, n = Math.round((T0 + beats / BPS) * FPS), f = stills ? null : spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '' + FPS, '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', out]);
  if (+talk) await p.evaluate('window.__shot=[10,600,560,310]'); if (!+talk) await p.evaluate('BB=0;window.__shot=DS'); for (let i = 0; i < 45; i++) await p.evaluate('step(1/25)');
  for (let i = 0; i < n; i++) { const t = i / FPS; await p.evaluate(([t, T0]) => { if (T0) { if (t === .2) { __n.sayIt('u_hi'); const n = __n; const tk = n.now; n.go(() => { const t = n.now, k = Math.min(1, (t - tk) / .5); return n.mixPose(n.MV.idle(t), n.MV.talk(t), k); }, .35); } if (t > T0 - .45 && !window.go1) { window.go1 = 1; window.__shot = DS; const n = __n; n.go(() => n.dance('hype', Math.max(0, BB)), .45); } } if (t >= T0) BB = (t - T0) * 100 / 60; step(1 / 25); }, [t, T0]);
    if (stills && i % +stills) continue; const j = await p.screenshot({ type: 'jpeg', quality: 93 }); if (f) { if (!f.stdin.write(j)) await new Promise(r => f.stdin.once('drain', r)); } else fs.writeFileSync(out + '_' + String(i).padStart(4, '0') + '.jpg', j); }
  if (f) { f.stdin.end(); await new Promise(r => f.on('close', r)); } console.log('DONE', n); await b.close();
})();
