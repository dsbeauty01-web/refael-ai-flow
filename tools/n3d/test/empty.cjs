#!/usr/bin/env node
/* EMPTY ROOM WITH A MOVING PICTURE (lane n46 BUGS, 31 Dec 2026). The truth law, checked with the REAL tracker on the REAL clock:
   the camera is on, nobody is in the picture, something in the picture moves. A game may wait and invite. It may not praise, count, add or win.
     node tools/n3d/test/empty.cjs                         every game, this checkout, Chromium's moving test pattern as the camera
     node tools/n3d/test/empty.cjs rio-up t-up             only these pages
     node tools/n3d/test/empty.cjs --live                  the published site (SITE=https://refael-ai-flow.lovable.app/n3d)
     node tools/n3d/test/empty.cjs --cam room              the drawn empty room film (made once by ffmpeg: a room, a swinging lamp, a running television, camera noise)
     node tools/n3d/test/empty.cjs --sec 150 --film DIR    seconds of play for each page; a film of each run and a still every 15 s
     node tools/n3d/test/empty.cjs --tap near              also tap "Play right here" (and its like) when a game offers it, as the product manager did
   One line per page: PASS or FAIL with the reason; exit code 1 on any FAIL. Results: $OUT/empty.json (default /dev/shm/out/qa).
   Needs: Playwright, ffmpeg for --cam room, the internet for the tracker (jsdelivr) and for --live. three.js comes from THREE_DIR for this checkout. Nothing is posted anywhere. */
const L = require('./lib.cjs'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const argv = process.argv.slice(2), flag = (n, d) => { const i = argv.indexOf('--' + n); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v; }, has = n => { const i = argv.indexOf('--' + n); if (i < 0) return false; argv.splice(i, 1); return true; };
const LIVE = has('live'), CAM = flag('cam', 'pattern'), SEC = +flag('sec', 150), FILM = flag('film', ''), SIZE = flag('size', '384x693'), TAP = flag('tap', 'near'), OUT = process.env.OUT || '/dev/shm/out/qa', SITE = (process.env.SITE || 'https://refael-ai-flow.lovable.app/n3d').replace(/\/$/, '');
const ALL = ['rio-up', 't-up', 'nn-up', 't-wave3', 'nn-wave', 't-freeze', 'nn-freeze', 't-energy', 'nn-energy'], PAGES = argv.length ? argv : ALL, [W, H] = SIZE.split('x').map(Number);
/* lines that say "I saw you" or "you did it". With nobody there none of them may be heard. Rio: his praise, "There you are!", "Hey, you're back!". Nova: the list of all.cjs, and her "there you are" lines. */
const CLAIM = /^(p_\w+|d_yes|d_keep|end_y|end_t|there|back|near|g_kP|g_hP|g_cP|g_j1|g_j2|g_end|v_1P|v_2P|v_3P|v_end|u_k[12]|u_h[12]|u_r[12]|u_s[12]|u_d[12]|u_row|u_mix|u_allP|u_flip|u_bigger|u_jamBeat|u_jamBig|u_jam1|held|r_high|r_low|r_lean|r_fast|a_got|a_end|c_wow|c_yes|w_p[123]|w_fur2?|w_you|w_got|w_fast|(l_)?e_(got|armsP|bounceP|full|b1)|(l_)?t_(?!other|come|tiny|show|part)\w+)$/;
/* the drawn empty room: no person, no face, no figure. A lamp swings, a television picture runs, the camera has noise and breathes a little. */
function room() { const f = path.join(process.env.TMPDIR, 'n46-empty-room.mjpeg'); if (fs.existsSync(f) && fs.statSync(f).size > 1e5) return f;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'color=c=0x8a7a66:s=640x480:r=20:d=30', '-f', 'lavfi', '-i', 'testsrc2=s=150x96:r=20:d=30', '-filter_complex',
    "[0]drawbox=x=0:y=330:w=640:h=150:c=0x5b4634:t=fill,drawbox=x=60:y=250:w=230:h=110:c=0x3d5a73:t=fill,drawbox=x=40:y=220:w=270:h=50:c=0x466a88:t=fill,drawbox=x=420:y=120:w=170:h=120:c=0x222222:t=fill,drawbox=x=470:y=240:w=70:h=95:c=0x3a2a1e:t=fill,drawbox=x=120:y=40:w=110:h=140:c=0xd9e6f2:t=fill,drawbox=x=120:y=108:w=110:h=4:c=0x6b5a48:t=fill,drawbox=x=173:y=40:w=4:h=140:c=0x6b5a48:t=fill[bg];[bg][1]overlay=430:132[tv];[tv]drawbox=x='330+40*sin(t*2.1)':y=0:w=3:h=90:c=0x222222:t=fill,drawbox=x='316+40*sin(t*2.1)':y=88:w=32:h=22:c=0xffe9a8:t=fill,noise=alls=9:allf=t,eq=brightness='0.03*sin(t*1.3)',format=yuvj420p",
    '-q:v', '4', '-f', 'mjpeg', f]); return f; }
const say = (ok, t) => console.log((ok ? 'PASS  ' : 'FAIL  ') + t);
async function one(c, port) {
  const args = [...L.ARGS, '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--mute-audio', ...(CAM === 'room' ? ['--use-file-for-fake-video-capture=' + room()] : [])];
  const b = await L.chromium.launch({ args, ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1' } } : {}) }), dir = FILM && path.join(FILM, `${c}-${CAM}`); if (dir) fs.mkdirSync(dir, { recursive: true });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, permissions: ['camera'], hasTouch: true, ...(dir ? { recordVideo: { dir, size: { width: W, height: H } } } : {}) }), p = await ctx.newPage(), err = [], bad = []; p.setDefaultTimeout(240000);
  p.on('pageerror', e => err.push('PAGE ' + e.message.slice(0, 160))); p.on('console', m => { if (m.type() === 'error' && !/GL Driver|GPU stall|ReadPixels|KHR_parallel/.test(m.text())) err.push(m.text().slice(0, 160)); }); p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url().slice(-80)); });
  if (!LIVE) await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync((process.env.THREE_DIR || '/dev/shm/t/package/') + r.request().url().split('three@0.188.0/')[1]) }));
  const R = { page: c, cam: CAM, where: LIVE ? SITE : 'this checkout' };
  try {
    await p.goto(LIVE ? `${SITE}/play.html?c=${c}` : `http://127.0.0.1:${port}/site/play.html?c=${c}`); await p.waitForFunction('window.ready === true', null, { timeout: 240000 });
    await p.evaluate(() => { const E = window.__E = { say: [], ev: [], sign: [], taps: [], n: 0, seen: 0, pts: 0, t0: performance.now() }, t = () => +((performance.now() - E.t0) / 1000).toFixed(1), a = __n.api;
      a.on('say', d => E.say.push([t(), d.n])); a.on('sign', d => E.sign.push([t(), d.t])); a.on('big', d => E.sign.push([t(), d.t])); for (const k of ['lift', 'stepdone', 'win', 'held', 'level', 'streak']) a.on(k, d => { if (k === 'held' && !(d && d.good)) return; if (k === 'streak' && !(d && d.n)) return; E.ev.push([t(), k, d && (d.part || d.id || d.n || '')]); });
      a.on('rioup', d => { if (d.k === 'song grows') E.ev.push([t(), 'song grows', d.level]); if (d.k === 'high five') E.ev.push([t(), 'high five', '']); });
      setInterval(() => { E.n++; if (__n.pl.src === 'cam' && __n.pl.seen) E.seen++; if (__n.pl.pts) E.pts++; }, 250); });
    await p.click('#cam'); let src = ''; for (let i = 0; i < 150 && src !== 'cam'; i++) { await p.waitForTimeout(1000); src = await p.evaluate('__n.api.started ? __n.pl.src : ""'); } R.camera = src === 'cam'; await p.evaluate('__E.n = __E.seen = __E.pts = 0; __E.t0 = performance.now()');
    const t0 = Date.now(); let shot = 0, done = false; while ((Date.now() - t0) / 1000 < SEC && !done) { await p.waitForTimeout(1000);
      if (TAP === 'near') { const t = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && !b.disabled && /^(play right here|play close|stay here)$/i.test(b.textContent.trim())); if (b) { b.click(); __E.taps.push([+((performance.now() - __E.t0) / 1000).toFixed(1), b.textContent.trim()]); } return !!b; }); if (t) await p.waitForTimeout(300); }
      if (dir && (Date.now() - t0) / 1000 >= shot) { await p.screenshot({ path: path.join(dir, `at-${String(shot).padStart(3, '0')}s.jpg`), type: 'jpeg', quality: 80 }).catch(() => { }); shot += 15; }
      done = await p.evaluate('typeof P !== "undefined" && P.n === "done"'); }
    Object.assign(R, await p.evaluate(() => ({ ...__E, t0: undefined, part: typeof P !== 'undefined' ? P.n : '', src: __n.pl.src, score: window.score, rio: window.RUP ? { step: RUP.step, level: RUP.level, hits: RUP.hits, good: Object.keys(RUP.good), near: RUP.near } : undefined, banners: [...document.querySelectorAll('[role=alert]')].filter(e => !e.hidden && e.textContent.trim() && getComputedStyle(e).display !== 'none').map(e => e.textContent.trim().slice(0, 120)), buttons: [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.textContent.trim()).filter(Boolean) })));
    R.sec = Math.round((Date.now() - t0) / 1000); R.ended = done; if (dir) await p.screenshot({ path: path.join(dir, 'last.jpg'), type: 'jpeg', quality: 80 }).catch(() => { });
  } catch (e) { R.crash = String(e.message).split('\n')[0].slice(0, 200); }
  R.errors = err.slice(0, 5); R.bad = bad.slice(0, 5); await ctx.close().catch(() => { }); await b.close().catch(() => { }); if (dir) { const v = fs.readdirSync(dir).find(f => f.endsWith('.webm') && f !== 'film.webm'); if (v) { fs.renameSync(path.join(dir, v), path.join(dir, 'film.webm')); R.film = path.join(dir, 'film.webm'); } }
  /* the verdict */
  const why = []; if (R.crash) why.push('the test did not run: ' + R.crash); else { if (!R.camera) why.push('the camera did not come on'); const body = R.n ? R.seen / R.n : 0; R.body = +body.toFixed(3);
    if (body > .03) why.push(`the tracker took the picture for a body in ${Math.round(body * 100)} % of the time`);
    const claim = [...new Set(R.say.map(s => s[1]).filter(n => CLAIM.test(n)))]; if (claim.length) why.push('a line that claims to have seen the player: ' + claim.join(' '));
    const ev = R.ev.map(e => e[1] + (e[2] !== '' && e[2] != null ? ' ' + e[2] : '')); if (ev.length) why.push('counted or added with nobody there: ' + [...new Set(ev)].slice(0, 8).join(', '));
    const sg = [...new Set(R.sign.map(s => s[1]).filter(t => /^\+ |GREAT|YOU DANCED|YOU MADE|WOW|YES!/.test(t || '')))]; if (sg.length) why.push('a sign that praises or adds: ' + sg.join(' | '));
    if (R.banners && R.banners.length) why.push('red banner: ' + R.banners[0]); if (R.errors.length) why.push('console error: ' + R.errors[0]); }
  R.why = why; say(!why.length, `empty room with a moving picture (${CAM}) · ${c} · ${LIVE ? 'published site' : 'this checkout'} · ${SIZE}: ` + (why.length ? why.join(' · ') : `nothing praised, counted or added in ${R.sec} s`) + (R.crash ? '' : ` [body seen ${Math.round((R.body || 0) * 100)} %, lines: ${R.say.map(s => s[1]).join(' ') || 'none'}, signs: ${[...new Set(R.sign.map(s => String(s[1]).replace(/\n/g, ' ')))].join(' | ') || 'none'}, taps: ${R.taps.map(t => t[1]).join(', ') || 'none'}, ends at "${R.part}"${R.rio ? ', Rio step ' + R.rio.step + ' level ' + R.rio.level : ''}]`));
  return R;
}
(async () => { fs.mkdirSync(OUT, { recursive: true }); const S = LIVE ? null : await L.serve(0), res = []; for (const c of PAGES) res.push(await one(c, S && S.port)); if (S) await S.close();
  const f = path.join(OUT, 'empty.json'), old = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : {}; old[`${LIVE ? 'live' : 'local'}-${CAM}`] = { at: new Date().toISOString(), res }; fs.writeFileSync(f, JSON.stringify(old, null, 1));
  const n = res.filter(r => r.why.length).length; console.log(n ? `\nEMPTY ROOM: ${n} of ${res.length} FAIL` : `\nEMPTY ROOM: ${res.length} of ${res.length} pass`); process.exit(n ? 1 : 0); })().catch(e => { console.error('EMPTY CRASH', e); process.exit(2); });
