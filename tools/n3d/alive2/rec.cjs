#!/usr/bin/env node
/* n10 "alive" lane, 28 Dec 2026. Films or stills of the real pages with the drawn pretend player in front of the camera (half-screen layout).
   NODE_PATH=/opt/npm-tools/node_modules node tools/n3d/alive2/rec.cjs <out dir> <pages> <sizes> <from sec> <seconds> <fps, 0 = stills only> [still seconds: 3,9,16] [extra address, e.g. &lite=1]
   Writes <out>/<page>-<size>.mp4 (when fps > 0), <out>/<page>-<size>-<sec>.jpg and prints draw calls and triangles. Game time is stepped, so the film is exact however slow the test machine is. */
const L = require('../test/lib.cjs'), fs = require('fs'), cp = require('child_process'), a = process.argv.slice(2), OUT = a[0] || '/dev/shm/out/rec', PG = (a[1] || 'home-talk,t-up,t-wave,t-freeze,t-energy').split(','), SZ = (a[2] || '390x844,1280x720').split(','), FROM = +(a[3] || 0), SEC = +(a[4] || 20), FPS = +(a[5] || 0), ST = (a[6] || '3,9,16').split(',').map(Number), EXTRA = a[7] || '';
const G = { 't-up': 'up', 't-wave': 'wave', 't-freeze': 'freeze', 't-energy': 'energy' };
(async () => { fs.mkdirSync(OUT, { recursive: true }); const S = await L.serve(0);
  for (const c of PG) for (const size of SZ) { const P = await L.open({ c, size, port: S.port, bot: false, film: true, wb: '', extra: EXTRA }), tag = `${OUT}/${c}-${size}`;
    await L.person(P, { game: G[c] || 'any', how: 'good', view: G[c] ? 'mid' : 'desk' }); await L.begin(P, true);
    if (FROM > 0) await P.p.evaluate(t => QA.run(t), FROM);
    if (FPS > 0) { const dir = tag + '-f'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir); const n = Math.round(SEC * FPS), sub = Math.max(1, Math.round(30 / FPS));
      for (let i = 0; i < n; i++) { await P.p.evaluate(([dt, k]) => { if (k > 1) QA.run(dt * (k - 1), dt); QA.draw(); QA.tick(dt); }, [1 / FPS / sub, sub]); await P.p.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 88 });
        const t = FROM + (i + 1) / FPS; for (const s of ST) if (Math.abs(t - s) < .5 / FPS) fs.copyFileSync(`${dir}/${String(i).padStart(4, '0')}.jpg`, `${tag}-${s}.jpg`); }
      cp.execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', dir + '/%04d.jpg', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '21', tag + '.mp4']); fs.rmSync(dir, { recursive: true, force: true });
    } else for (const s of ST) { await P.p.evaluate(t => QA.run(Math.max(.05, t - QA.t)), s); await L.still(P, `${tag}-${s}.jpg`); }
    const st = await P.p.evaluate(() => ({ ...window.stats, part: P.n, cov: QA.covers(QA.boxes()), ban: QA.banners() })); console.log(c, size, JSON.stringify(st), P.log.errors.length ? 'ERR ' + P.log.errors.slice(0, 2).join(' | ') : ''); await P.close(); }
  await L.closeBrowser(); await S.close(); process.exit(0); })().catch(e => { console.error(e); process.exit(1); });
