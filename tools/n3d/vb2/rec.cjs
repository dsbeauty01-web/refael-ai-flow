// Headless phone-size run of versionB.html with a fake camera + fake kid mic; records the page and dumps her audio.
const { chromium } = require('playwright'); const fs = require('fs');
const [url, outDir, cam, mic, secs] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
    `--use-file-for-fake-video-capture=${cam}`, `--use-file-for-fake-audio-capture=${mic}`, '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 780, height: 1688 }, deviceScaleFactor: 1, recordVideo: { dir: outDir, size: { width: 780, height: 1688 } }, permissions: ['camera', 'microphone'] });
  const p = await ctx.newPage(); const t0 = Date.now(); const log = [];
  p.on('console', m => log.push(m.type() + ' ' + m.text())); p.on('pageerror', e => log.push('PAGEERR ' + e.message));
  await p.goto(url);
  await p.waitForFunction(() => !document.getElementById('play').disabled, null, { timeout: 60000 });
  const loadMs = await p.evaluate(() => window.__vb.loadMs);
  const playAt = Date.now() - t0;
  await p.evaluate(()=>{ window.__samp=[]; setInterval(()=>{ if(window.__LP) window.__samp.push([performance.now(), window.__LP.o]); },40); });
  await p.click('#play');
  const end = Date.now() + (+secs) * 1000; const shots = [];
  while (Date.now() < end) {
    await p.waitForTimeout(1000);
    const s = await p.evaluate(() => ({ st: window.__vb.state, fps: window.__vb.fps, lines: window.__vb.lines, res: window.__vb.result }));
    shots.push(s);
    if (s.st === 'outro' && s.lines >= 5 && Date.now() > end - 1000) break;
  }
  const st = await p.evaluate(() => { const v = window.__vb; return { said: v.said, heard: v.heard, result: v.result, fps: v.fps, loadMs: v.loadMs, mb: v.mb,
    actxPerf: v.actxPerf, songAt: v.songAt, songStop: v.songStop, rec: v.rec, voiceError: v.voiceError, samp: window.__samp, timeOrigin: performance.timeOrigin }; });
  st.pageCreated = t0; st.playAt = playAt; st.loadMsPage = loadMs; st.shots = shots;
  fs.writeFileSync(outDir + '/run.json', JSON.stringify(st)); fs.writeFileSync(outDir + '/console.txt', log.join('\n'));
  await ctx.close(); await b.close();
  console.log(JSON.stringify({ said: st.said, heard: st.heard, result: st.result, fps: st.fps, loadMs: st.loadMs, mb: st.mb, chunks: (st.rec || []).length, err: st.voiceError }));
})();
