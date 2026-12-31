// Films the arrival and the ending in REAL time (lane n40 MAGIC). Stills at given seconds, an mp4 on wish, and the measured times.
//   node tools/n3d/arrive/film.cjs <page> [key=value ...]
//   size=390x844  dpr=1  cpu=1 (4 = four times slowed processor)  load=0 (s the body file takes: 3, 10, 30; "fail" = it never comes)
//   extra="&arrive=a&visit=back"  stills=0.4,1,2,4,6  until=here|buttons|<seconds>  video=1  out=/dev/shm/magic/out/name  calm=1 (reduce motion)  tap=1 (tap a spark, wakes the sound)
//   mem='{"...": ...}' (saved play put on the device before the page loads)  leave=12 (close the page after 12 s of play, then open it again)  play=finger (tap the play button)
const L = require('../test/lib.cjs'), { fs, path } = L, { execFileSync } = require('child_process');
const A = Object.fromEntries(process.argv.slice(3).map(a => { const i = a.indexOf('='); return [a.slice(0, i), a.slice(i + 1)]; })), page = process.argv[2] || 'magic-demo';
const [w, h] = (A.size || '390x844').split('x').map(Number), out = A.out || '/dev/shm/magic/out/' + page, stills = (A.stills || '').split(',').filter(Boolean).map(Number);
(async () => {
  fs.mkdirSync(path.dirname(out), { recursive: true }); const srv = await L.serve(0), b = await L.browser(['--mute-audio']);
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +(A.dpr || 1), reducedMotion: A.calm ? 'reduce' : 'no-preference', hasTouch: w < 600, recordVideo: A.video ? { dir: out + '-v', size: { width: w, height: h } } : undefined });
  const names = []; const run = async (tag, mem) => { const p = await ctx.newPage(), log = { err: [], bad: [] }; p.on('pageerror', e => log.err.push(e.message.slice(0, 160))); p.on('console', m => { if (m.type() === 'error' && !/GL Driver|GPU stall|ReadPixels/.test(m.text())) log.err.push(m.text().slice(0, 160)); }); p.on('response', r => { if (r.status() >= 400) log.bad.push(r.status() + ' ' + r.url().slice(-60)); });
    await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync((process.env.THREE_DIR || '/dev/shm/t/package/') + r.request().url().split('three@0.188.0/')[1]) }));
    await p.route('**/npm/@mediapipe/**', r => r.abort());
    if (A.load) await p.route('**/*.glb', async r => { if (A.load === 'fail') return r.fulfill({ status: 404, body: 'gone' }); await L.sleep(+A.load * 1000); r.continue(); });
    if (mem !== undefined) await p.addInitScript(([k, m]) => { try { if (!sessionStorage.getItem('__seeded')) { sessionStorage.setItem('__seeded', '1'); if (m) localStorage.setItem(k, m); } } catch (e) { } }, [/^magic-demo/.test(page) ? 'nova.memory.demo' : 'nova.memory.v1', mem]);
    if (+A.cpu > 1) { const c = await ctx.newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: +A.cpu }); }
    const t0 = Date.now(), sec = () => (Date.now() - t0) / 1000, shot = async n => { const f = `${out}${tag}-${n}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 80 }).then(() => names.push(f)).catch(() => { }); };
    await p.goto(`http://127.0.0.1:${srv.port}/site/play.html?c=${page}${A.extra || ''}`, { waitUntil: 'commit' });
    const ENT = (typeof A.enter === 'string' && A.enter.includes(',') ? A.enter : '0.05,0.3,0.5,0.7,0.9,1.1,1.5,2.2,3.5').split(',').map(Number), BYE_ = [0.4, 1.9, 4.2, 6, 8.2, 10.8, 13.2, 13.6, 14.3, 15.6]; let bIn = 0, bBye = 0; const todo = stills.slice(); let tapped = false, played = false, end = +A.until || 0, endAt = 0;
    for (;;) { const s = sec(); while (todo.length && s >= todo[0]) await shot(('t' + todo.shift().toFixed(1)).replace('.', '_'));
      const st = await p.evaluate(() => ({ a: window.ARRIVE ? ARRIVE.state : '', go: document.body.classList.contains('arvgo'), bye: window.BYE ? BYE.step : '', started: !!(window.__n && __n.api && __n.api.started), ready: !!window.ready })).catch(() => ({}));
      if (A.enter && st.a === 'in' && !bIn) { bIn = 1; const b0 = Date.now(); for (const d of ENT) { while ((Date.now() - b0) / 1000 < d) await L.sleep(15); await shot('in' + String(d).replace('.', '_')); } }
      if (A.bye && st.bye === 'peak' && !bBye) { bBye = 1; const b0 = Date.now(); for (const d of BYE_) { while ((Date.now() - b0) / 1000 < d) await L.sleep(30); await shot('bye' + String(d).replace('.', '_')); } }
      if (A.tap && !tapped && s > +A.tap) { tapped = true; await p.mouse.click(w / 2, h * .3); }
      if (A.play && !played && (st.go || st.ready && st.a === 'here' && /bot=/.test(A.extra || ''))) { played = true; await L.sleep(+(A.playAfter || 1) * 1000); await shot('go'); await p.click(A.play === 'cam' ? '#cam' : '#nocam').catch(() => { }); }
      if (A.leave && st.started && !endAt) endAt = s + +A.leave;
      if (endAt && s > endAt) break;
      if (A.until === 'here' && st.go) { await L.sleep(700); break; } if (A.until === 'buttons' && st.bye === 'buttons') { await L.sleep(900); break; } if (A.until === 'fail' && st.a === 'fail') { await L.sleep(600); break; }
      if (end && s > end || s > (+A.max || 150)) break; await L.sleep(60); }
    await shot('end'); if (A.grown) { await p.click('#byeb .p').catch(() => { }); await L.sleep(500); await shot('grown'); }
    const rep = await p.evaluate(() => ({ t: window.ARRIVE && ARRIVE.t, way: window.ARRIVE && ARRIVE.way, state: window.ARRIVE && ARRIVE.state, taps: window.ARRIVE && ARRIVE.taps, bye: window.BYE && { step: BYE.step, log: BYE.log, said: BYE.res && BYE.res.said, tiles: BYE.res && BYE.res.tiles, newStk: BYE.res && BYE.res.newStk, prom: BYE.prom }, mem: (() => { try { return JSON.parse(localStorage.getItem(/c=magic-demo/.test(location.search) ? 'nova.memory.demo' : 'nova.memory.v1')); } catch (e) { return null; } })(), say: document.getElementById('say') && document.getElementById('say').textContent, boot: window.BOOT })).catch(e => ({ e: String(e) }));
    rep.byeUrl = await p.evaluate(async () => { try { const V = ARRIVE.voice, p = Object.assign({}, V.pick('b_bye')[0], { id: 'b_bye' }); await V.ready(p); return (p.url || 'stand-in').split('/live/')[1] || p.url || 'stand-in'; } catch (e) { return String(e).slice(0, 80); } }).catch(() => '');
    const v = p.video(); await p.close(); if (v && A.video) { const f = await v.path(); try { execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', f, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', '-movflags', '+faststart', `${out}${tag}.mp4`]); } catch (e) { console.log('ffmpeg', String(e).slice(0, 200)); } }
    return { tag, sec: +sec().toFixed(1), ...rep, log }; };
  const r = [await run('', A.mem)]; if (A.leave) r.push(await run('-again'));
  fs.writeFileSync(out + '.json', JSON.stringify(r, null, 1)); if (A.sheet && names.length) { try { execFileSync('python3', [path.join(__dirname, 'sheet.py'), out + '-sheet.jpg', String(Math.min(names.length, w > h ? 4 : 7)), String((w > h ? 420 : 215) / (w * +(A.dpr || 1))), ...names]); } catch (e) { console.log('sheet', String(e).slice(0, 200)); } } for (const x of r) console.log(JSON.stringify({ tag: x.tag, sec: x.sec, t: x.t, way: x.way, state: x.state, taps: x.taps, bye: x.bye && { step: x.bye.step, said: x.bye.said, newStk: x.bye.newStk, prom: x.bye.prom, log: x.bye.log }, say: x.say, byeVoice: x.byeUrl, sessions: x.mem && x.mem.sessions && x.mem.sessions.length, promise: x.mem && x.mem.promise, stickers: x.mem && x.mem.stickers, stats: x.mem && x.mem.stats, err: x.log.err.slice(0, 6), bad: x.log.bad.slice(0, 6) }));
  await ctx.close(); await L.closeBrowser(); await srv.close();
})().catch(e => { console.error(e); process.exit(1); });
