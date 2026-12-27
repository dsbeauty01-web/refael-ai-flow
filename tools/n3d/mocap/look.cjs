// stills or a clip of one move: node look.cjs out move beats fps(0=stills) [cfg]
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs'), { spawn } = require('child_process');
const [out, mv, beats, fps, cfg = 'mocap', bps = '1.7'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 432, height: 776 }, deviceScaleFactor: 1.25 });
  p.on('pageerror', e => console.log('PAGE', e.message, (e.stack || '').slice(0, 300)));
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto('http://127.0.0.1:' + (process.env.PORT || 8978) + '/site/live.html?film=1&bot=1&voice=off&c=' + cfg); await p.waitForFunction('window.ready', null, { timeout: 90000 });
  await p.addStyleTag({ content: '*{transition:none!important} #you,#ui,#hud,button{visibility:hidden!important}' });
  await p.evaluate(m => { __n.renderer.setPixelRatio(1.25); dispatchEvent(new Event('resize')); window.BB = 0; __n.MV.idle = m === 'idle' ? __n.MV.idle : () => __n.dance(m, window.BB); if (m !== 'idle') __n.pl.seen = false; }, mv);
  const F = +fps || 8, n = Math.round(beats / bps * F); let f; if (+fps) f = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', fps, '-i', '-', '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', out + '.mp4']);
  for (let i = 0; i < 24; i++) await p.evaluate('step(1/24)'); let rows = [];
  for (let i = 0; i < n; i++) { await p.evaluate(`BB=${i / F * bps};for(let k=0;k<${+fps ? 1 : 3};k++)step(1/${+fps ? F : 24})`); const j = await p.screenshot({ type: 'jpeg', quality: 92 }); if (f) { if (!f.stdin.write(j)) await new Promise(r => f.stdin.once('drain', r)); } else fs.writeFileSync(`${out}_${String(i).padStart(2, '0')}.jpg`, j); }
  if (f) { f.stdin.end(); await new Promise(r => f.on('close', r)); } console.log('DONE', n); await b.close();
})();
