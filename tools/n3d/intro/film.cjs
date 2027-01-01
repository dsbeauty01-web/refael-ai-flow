// Films the INTRO (lane n48): the wait, the entrance and the hello, in real time, WITH SOUND (the page's own sound is recorded inside the page and mixed under the picture).
//   node tools/n3d/intro/film.cjs <page> out=/dev/shm/w/out/name [key=value ...]
//   glbkbps=1500 (the body file arrives at this speed, in small pieces, so the percent moves as on a slow phone)
//   size=384x693 dpr=1 extra="&in=1"  net=1600 (kbit/s down, 0 = not slowed) lat=150 (ms)  glb=0 (extra seconds the body file takes)  cpu=1
//   taps="1.5:0.5:0.3,4:-1,5:-2" (second:x:y as parts of the window; -1 / -2 = tap the first / second animal)  after=4 (seconds filmed after her first word)  max=90  video=1  stills=1,3,5
//   site=/path/to/public/n3d (another checkout, for "before")  mem='json' (saved play put on the device first; demo pages: use &visit=back)
const L = require('../test/lib.cjs'), { fs, path } = L, { execFileSync } = require('child_process');
const A = Object.fromEntries(process.argv.slice(3).map(a => { const i = a.indexOf('='); return [a.slice(0, i), a.slice(i + 1)]; })), page = process.argv[2] || 'magic-demo';
if (A.site) process.env.SITE_DIR = A.site;
const [w, h] = (A.size || '384x693').split('x').map(Number), out = A.out || '/dev/shm/w/out/' + page, stills = (A.stills || '').split(',').filter(Boolean).map(Number);
const SND = () => { const recs = window.__recs = [], oc = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (d, ...a) { try { if (d instanceof AudioDestinationNode) { const c = d.context; if (!c.__tap) { c.__tap = c.createMediaStreamDestination(); const mr = new MediaRecorder(c.__tap.stream), r = { mr, ch: [], t0: Date.now() }; mr.ondataavailable = e => r.ch.push(e.data); mr.start(); recs.push(r); } oc.call(this, c.__tap); } } catch (e) { } return oc.call(this, d, ...a); };
  window.__stopRecs = () => Promise.all(recs.map(r => new Promise(ok => { r.mr.onstop = async () => { const u = new Uint8Array(await new Blob(r.ch).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); ok({ t0: r.t0, b64: btoa(s) }); }; try { r.mr.stop(); } catch (e) { ok({ t0: r.t0, b64: '' }); } }))); };
(async () => {
  fs.mkdirSync(path.dirname(out), { recursive: true }); const SITE = require('path').resolve(A.site || path.join(__dirname, '../../../public/n3d'));
  const srv = await (A.site ? serveDir(SITE) : L.serve(0)), b = await L.browser([]);
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +(A.dpr || 1), reducedMotion: A.calm ? 'reduce' : 'no-preference', hasTouch: w < 600, recordVideo: A.video ? { dir: out + '-v', size: { width: w, height: h } } : undefined });
  const p = await ctx.newPage(), tPage = Date.now(), log = { err: [], bad: [] };
  p.on('pageerror', e => log.err.push(e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error' && !/GL Driver|GPU stall|ReadPixels/.test(m.text())) log.err.push(m.text().slice(0, 200)); }); p.on('response', r => { if (r.status() >= 400) log.bad.push(r.status() + ' ' + r.url().slice(-60)); }); p.on('requestfailed', r => { if (!/mediapipe/.test(r.url())) log.bad.push('FAILED ' + r.url().slice(-70)); });
  await p.addInitScript(SND);
  await p.addInitScript(() => { const g = window.__gaps = []; let l = performance.now(); const f = t => { if (t - l > 250) g.push([Math.round(l), Math.round(t - l)]); l = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });   /* round 6: when the page's own thread stood still (ms since the page began, ms long): a still picture in the film at that moment is the 3D being built on this machine, not the recorder */
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync((process.env.THREE_DIR || '/dev/shm/w/t/package/') + r.request().url().split('three@0.188.0/')[1]) }));
  await p.route('**/npm/@mediapipe/**', r => r.abort());
  if (+A.glb) await p.route('**/*.glb', async r => { await L.sleep(+A.glb * 1000); r.continue(); });
  let slow = null; if (+A.glbkbps) { slow = require('http').createServer((q, r2) => { const f = path.join(SITE, 'puppet', path.basename(q.url.split('?')[0])); if (!fs.existsSync(f)) { r2.writeHead(404); return r2.end(); } const buf = fs.readFileSync(f), step = Math.round(+A.glbkbps * 125 / 10); let o = 0; r2.writeHead(200, { 'content-type': 'model/gltf-binary', 'content-length': buf.length, 'access-control-allow-origin': '*', 'cache-control': 'no-store' }); const iv = setInterval(() => { if (o >= buf.length) { clearInterval(iv); return r2.end(); } r2.write(buf.subarray(o, o + step)); o += step; }, 100); r2.on('close', () => clearInterval(iv)); }); await new Promise(ok => slow.listen(0, '127.0.0.1', ok)); const sp = slow.address().port; await p.route('**/*.glb', r => r.continue({ url: 'http://127.0.0.1:' + sp + '/' + path.basename(r.request().url().split('?')[0]) })); }
  if (A.mem) await p.addInitScript(([k, m]) => { try { localStorage.setItem(k, m); } catch (e) { } }, ['nova.memory.v1', A.mem]);
  const cdp = await ctx.newCDPSession(p); if (+A.net) { await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: +(A.lat || 150), downloadThroughput: +A.net * 125, uploadThroughput: 50000 }); }
  if (+A.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +A.cpu });
  const t0 = Date.now(), sec = () => (Date.now() - t0) / 1000, names = [], shot = async n => { const f = `${out}-${n}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 80 }).then(() => names.push(f)).catch(() => { }); };
  await p.goto(`http://127.0.0.1:${srv.port}/site/play.html?c=${page}${A.extra || ''}`, { waitUntil: 'commit' });
  const taps = (A.taps || '').split(',').filter(Boolean).map(s => s.split(':').map(Number)), todo = stills.slice(); let wordAt = 0, tapLag = [];
  for (;;) { const s = sec(); while (todo.length && s >= todo[0]) await shot('t' + String(todo.shift()).replace('.', '_'));
    while (taps.length && s >= taps[0][0]) { const t = taps.shift(); if (t[1] < 0) { const bb = await p.locator('.ina[data-i="' + (-t[1] - 1) + '"] .inb').boundingBox().catch(() => null); if (bb) await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height * .6); } else await p.mouse.click(w * t[1], h * t[2]); const r = await p.evaluate(() => window.INTRO && INTRO.lastTap || null).catch(() => null); if (r) tapLag.push(r); }
    const st = await p.evaluate(() => ({ a: window.ARRIVE ? ARRIVE.state : '', word: window.ARRIVE && ARRIVE.t.word || 0 })).catch(() => ({}));
    if (st.word && !wordAt) wordAt = s; if (wordAt && s > wordAt + +(A.after || 4)) break; if (s > +(A.max || 120)) break; await L.sleep(50); }
  await shot('end');
  const rep = await p.evaluate(() => ({ t: window.ARRIVE && ARRIVE.t, way: window.ARRIVE && ARRIVE.way, state: window.ARRIVE && ARRIVE.state, taps: window.ARRIVE && ARRIVE.taps, intro: window.INTRO && INTRO.report && INTRO.report(), say: (document.getElementById('say') || {}).textContent, boot: window.BOOT, stalls: window.__gaps })).catch(e => ({ e: String(e) }));
  const au = await p.evaluate(() => window.__stopRecs ? __stopRecs() : []).catch(() => []), tEnd = Date.now();
  const v = p.video(); await p.close(); const r = { page, extra: A.extra || '', net: +A.net || 0, sec: +sec().toFixed(1), ...rep, tapLag, log, lead: (t0 - tPage) / 1000 };
  if (v && A.video) { const f = await v.path(), ins = ['-i', f], fl = []; let n = 0; for (const a of au) { if (!a.b64 || a.b64.length < 2000) continue; const af = `${out}-a${n}.webm`; fs.writeFileSync(af, Buffer.from(a.b64, 'base64')); ins.push('-i', af); fl.push(`[${n + 1}:a]adelay=${Math.max(0, a.t0 - tPage)}:all=1[a${n}]`); n++; }
    const args = ['-y', '-v', 'error', ...ins]; if (n) args.push('-filter_complex', fl.join(';') + ';' + Array.from({ length: n }, (_, i) => `[a${i}]`).join('') + `amix=inputs=${n}:normalize=0,apad[a]`, '-map', '0:v', '-map', '[a]', '-shortest', '-c:a', 'aac', '-b:a', '128k'); else args.push('-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-shortest', '-c:a', 'aac');
    args.push('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '21', '-r', '25', `${out}.mp4`); try { execFileSync('ffmpeg', args); r.audio = n; } catch (e) { console.log('ffmpeg', String(e).slice(0, 300)); } }
  fs.writeFileSync(out + '.json', JSON.stringify(r, null, 1)); console.log(JSON.stringify({ page, extra: r.extra, net: r.net, t: r.t, way: r.way, state: r.state, intro: r.intro, say: r.say, tapLag, audio: r.audio, lead: r.lead, stalls: r.stalls, err: log.err.slice(0, 5), bad: log.bad.slice(0, 5) }));
  await ctx.close(); await L.closeBrowser(); await srv.close(); if (slow) slow.close();
})().catch(e => { console.error(e); process.exit(1); });
function serveDir(SITE) { process.env.SITE_DIR = SITE; delete require.cache[require.resolve('../test/lib.cjs')]; return require('../test/lib.cjs').serve(0); }
