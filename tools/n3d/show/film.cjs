// SHOW (lane n51, 1 Jan 2027): one film per KIND OF CHILD of a game's ending, for the owner. Free.
// Each visit: the last seconds of the game (drawn picture by picture), then the whole ending to the buttons. Then the same child's next visit.
// Built on the ending film tool of lane n47 (tools/n3d/ends/film.cjs): same pretend players, same test clock, nothing invented.
// The sound track is rebuilt (this machine has no sound card): the game's own sound record (engine LOG + 'snd' events) and the ending's own record (ENDS.snd).
//   node tools/n3d/show/film.cjs <page> <out.mp4> kid=cooperative|wild|still|gone [visits="first visit,second visit"] [lead=10] [tail=2] [size=384x693] [dpr=2] [fps=20]
// kid: cooperative = plays well (how "good").
//      wild        = moves in most freezes (holds only the ones in holds=3,6), walks out of the picture once (away=62-74 s of the game) and comes back,
//                    does the last move late (visit 1) or not at all (visit 2).
//      still       = stands still the whole game, never dances.      gone = nobody in the picture.
const L = require('../test/lib.cjs'), { fs, path } = L, { spawnSync } = require('child_process');
const A = Object.fromEntries(process.argv.slice(4).map(a => { const i = a.indexOf('='); return [a.slice(0, i), a.slice(i + 1)]; })), page = process.argv[2], out = process.argv[3];
const [w, h] = (A.size || '384x693').split('x').map(Number), dpr = +(A.dpr || 2), fps = +(A.fps || 20), lead = +(A.lead || 10), tail = +(A.tail || 2), kid = A.kid || 'cooperative';
const NAME = { cooperative: 'a child who plays well', wild: 'a very active child', still: 'a child who stood still', gone: 'nobody in the picture' }[kid];
const HOLDS = (A.holds || '3,6').split(',').map(Number), AWAY = (A.away || '62-74').split('-').map(Number);
/* page side: the last move of the ending (stands still), and the wild child */
const PAGE = () => {
  window.__mover = () => { const v = QA.person.video, A = 4 / 3, sw = .085, y0 = .34, at = (x, y, vis = .93) => ({ x: .5 + x * sw / A, y: y0 - y * sw, z: 0, visibility: vis }); const k = Array.from({ length: 33 }, () => at(0, 0));
    k[0] = at(0, 1.05); k[7] = at(-.2, 1); k[8] = at(.2, 1); k[11] = at(-.5, 0); k[12] = at(.5, 0); k[13] = at(-.8, -.7); k[14] = at(.8, -.7); k[15] = at(-.75, -1.3); k[16] = at(.75, -1.3); k[23] = at(-.3, -1.6); k[24] = at(.3, -1.6); k[25] = at(-.3, -2.6); k[26] = at(.3, -2.6); k[27] = at(-.3, -3.6); k[28] = at(.3, -3.6);
    for (const [a, c] of [[17, 15], [19, 15], [21, 15], [18, 16], [20, 16], [22, 16], [29, 27], [31, 27], [30, 28], [32, 28]]) k[a] = { ...k[c] };
    const g = v.getContext && v.getContext('2d'); QA.person.paint = () => { if (g && window.__paintKid) window.__paintKid(g, v.width, v.height, k); }; __n.fake(v, { detectForVideo() { return { landmarks: [k] }; } }); };
  /* the wild child: two pretend players of the test library, one that never stops and one that holds; which one answers is chosen freeze by freeze */
  window.__wild = (films, holds, away) => { let fakeV = null, fakeD = null; const f0 = __n.fake; __n.fake = (v, d) => { fakeV = v; fakeD = d; return f0(v, d); };
    QA.setPerson({ game: 'freeze', how: 'good', view: 'mid', fps: 18, spec: { hold: 'star', dance: 'hype', react: .9 } }, films); __n.fake = f0; const holder = fakeD, Pn = QA.person;
    const mover = makePlayer({ kind: 'moving', dance: 'hype', game: 'freeze', view: 'mid', fps: 1000 }, films); let n = 0, was = '', last = null, lastT = -9;
    const g = fakeV.getContext('2d'); Pn.paint = () => { if (window.__paintKid) window.__paintKid(g, fakeV.width, fakeV.height, QA.away ? null : last); };
    f0(fakeV, { detectForVideo(v, now) { const p = window.P.n; if (p === 'hold' && was !== 'hold') n++; was = p; QA.away = QA.t > away[0] && QA.t < away[1]; window.__wildN = n;
      const t = __n.now; if (t - lastT >= 1 / 18 - 1e-4) { lastT = t; if (QA.away) last = null; else if (p === 'hold' && !holds.includes(n)) { const r = mover.landmarker.detectForVideo(mover.video, now); last = r.landmarks[0] || null; } else { const r = holder.detectForVideo(v, now); last = r.landmarks[0] || null; } }
      return { landmarks: last ? [last] : [] }; } }); };
  /* the caption of the film, in the corner (the film tool's own, not part of the game) */
  window.__cap = t => { let e = document.getElementById('showcap'); if (!e) { e = document.createElement('div'); e.id = 'showcap'; e.style.cssText = 'position:fixed;z-index:99;left:6px;bottom:6px;background:#000c;color:#fff;font:700 12px/1.25 system-ui,sans-serif;padding:6px 9px;border-radius:8px;pointer-events:none;text-align:left;visibility:visible!important'; document.body.append(e); } e.innerHTML = t; };
  /* the game's own sound record, on the film's clock */
  window.__gs = []; const api = __n.api; api.on('snd', d => { if (d && d.n) __gs.push({ t: QA.t, k: 'snd', n: d.n, g: d.g == null ? 1 : d.g }); }); api.on('under', d => __gs.push({ t: QA.t, k: 'under', v: d.k })); const sg = api.songGain; api.songGain = (k, s) => { __gs.push({ t: QA.t, k: 'gain', v: k }); return sg(k, s); }; window.__dclock = __n.now - QA.t;
};
const paintSrc = () => { const s = fs.readFileSync(path.join(__dirname, '../test/person.js'), 'utf8'), a = s.indexOf('function paint('), b = s.indexOf('QA.setPerson ='); return 'window.__paintKid = (() => { const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]]; ' + s.slice(a, b) + ' return paint; })();'; };
(async () => {
  const srv = await L.serve(0), D = out + '.d'; fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true }); const b = await L.browser([]);
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr }); let n = 0; const rep = [], sound = [], game = []; let mem = null;
  const films = L.fs.readdirSync(path.join(__dirname, '../games/lm')).filter(f => f.endsWith('-mid.json')).reduce((o, f) => (o[f.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(__dirname, '../games/lm', f))), o), {});
  const open = async (c, m) => { const p = await c.newPage(), log = { errors: [], bad: [] }; p.setDefaultTimeout(180000); p.on('pageerror', e => log.errors.push('PAGE ' + e.message.slice(0, 200))); p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/GL Driver|GPU stall|ReadPixels|KHR_parallel|INFO|XNNPACK/.test(t)) log.errors.push(t.slice(0, 200)); }); p.on('response', r => { if (r.status() >= 400 && !/\/mp\//.test(r.url())) log.bad.push(r.status() + ' ' + r.url().slice(-80)); });
    await p.addInitScript(m => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; try { sessionStorage.setItem('nova.door.v1', JSON.stringify({ name: 'Rafi' })); if (m !== undefined && !sessionStorage.getItem('__seed')) { sessionStorage.setItem('__seed', '1'); if (m) localStorage.setItem('nova.memory.v1', m); else localStorage.removeItem('nova.memory.v1'); } } catch (e) { } }, m);
    await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync((process.env.THREE_DIR || '/dev/shm/t/package/') + r.request().url().split('three@0.188.0/')[1]) }));
    await p.route('**/mp/**', r => r.fulfill({ status: 404, body: '' })); await p.route('**/npm/@mediapipe/**', r => r.abort());
    await p.goto(`http://127.0.0.1:${srv.port}/site/play.html?film=1&voice=off&c=${page}${A.extra || ''}`); await p.waitForFunction('window.ready === true', null, { timeout: 180000 }); await L.hooks(p); const P = { p, ctx: c, log };
    await p.addScriptTag({ content: paintSrc() }); await p.addScriptTag({ path: path.join(__dirname, '../games/bench_page.js') }); await p.evaluate(PAGE); const auto = await p.evaluate('__n.CFG.start === "auto"'); if (!auto) await L.begin(P);
    if (kid === 'wild') await p.evaluate(([f, hd, aw]) => __wild(f, hd, aw), [films, HOLDS, AWAY]);
    else await L.person(P, kid === 'cooperative' ? { game: 'freeze', how: 'good', view: 'mid', fps: 18 } : kid === 'still' ? { game: 'freeze', how: 'still', view: 'mid', fps: 18 } : { game: 'freeze', how: 'gone', view: 'mid', fps: 18 });
    return { p, log }; };
  const visit = async (label, i) => {
    /* 1. how long is this child's game? One whole game without drawing, on a copy of what the device remembers (thrown away) */
    const c2 = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }), m = await open(c2, mem || ''); await m.p.evaluate(c => QA.until(() => P.n === 'done' || window.ENDS && ENDS.on, c, 1 / 30), 420);   /* the ending itself begins a moment of real time after 'done' */ const T = await m.p.evaluate('QA.t'); await c2.close();
    /* 2. the real visit: without drawing until `lead` seconds before the ending, then picture by picture */
    const { p, log } = await open(ctx, i === 1 ? '' : undefined); await p.evaluate(t => QA.until(() => QA.t >= t || P.n === 'done' || window.ENDS && ENDS.on, 420, 1 / 30), T - lead);
    await p.evaluate(t => __cap(t), `${label}<br><span style="font-weight:500;opacity:.85">${NAME}</span>`); const f0 = n, t0 = await p.evaluate('QA.t'); let moved = false, endAt = 0, endF = -1;
    for (let k = 0; k < fps * 80; k++) { const s = await p.evaluate(dt => { QA.tick(dt); QA.draw(); const E = window.ENDS; return E && E.on ? { on: 1, t: E.t, beat: E.beat, move: E.move, tm: (E.log.find(x => x[1] === 'move') || [0])[0] } : { on: 0 }; }, 1 / fps); await p.screenshot({ path: `${D}/${String(++n).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 90 });
      if (s.on && endF < 0) { endF = n - 1 - Math.round(s.t * fps); await p.evaluate(() => { const e = document.getElementById('showcap'); e.style.bottom = 'auto'; e.style.top = '6px'; }); }   /* in the ending the corner at the top is the free one */
      const when = kid === 'wild' ? (i === 1 ? 3.3 : 1e9) : kid === 'cooperative' ? 1.75 : 1e9;   /* the last move: at once, late, or not at all. The still child stands anyway; nobody is nobody */
      if (s.on && s.move === 'wait' && !moved && s.t - s.tm > when) { moved = true; await p.evaluate(() => window.__mover()); }
      if (s.on && s.beat === 'buttons' && !endAt) endAt = s.t + tail; if (endAt && s.t >= endAt) break; }
    const r = await p.evaluate(() => ({ snd: ENDS.snd, log: ENDS.log, said: ENDS.said, times: ENDS.times, kind: ENDS.kind, move: ENDS.move, R: (({ pose, ribbon, ...x }) => x)(ENDS.R || {}), M: ENDS.M && { kind: ENDS.M.kind, last: ENDS.M.last, best: ENDS.M.best }, prom: ENDS.prom && ENDS.prom.words, mem: localStorage.getItem('nova.memory.v1'), ban: QA.banners(), gs: __gs, LOG: window.LOG, dclock: __dclock, song: __n.CFG.song, voice: __n.CFG.voice || './voice/', FZ: window.FZ && { stars: FZ.stars, silvers: FZ.silvers, of: FZ.of }, ev: QA.ev.filter(e => /^(held|freeze)$/.test(e[1])).map(e => [e[0], e[1], e[2].good, e[2].still, e[2].almost]), say: QA.say, big: QA.big, wildN: window.__wildN }));
    /* the next visit is another day */
    mem = await p.evaluate(() => { const D = 864e5, m = JSON.parse(localStorage.getItem('nova.memory.v1') || 'null'); if (!m) return ''; const day = t => new Date(new Date(t).getTime() - D).toDateString(); m.first -= D; for (const s of m.sessions) s.t -= D; for (const g in m.games || {}) { const G = m.games[g]; if (G.day) G.day = day(G.day); for (const x of G.shelf || []) if (x.day) x.day = day(x.day); } const s = JSON.stringify(m); localStorage.setItem('nova.memory.v1', s); return s; });
    const at = f0 / fps - t0; /* film second = game second + at */ sound.push({ at: endF / fps, snd: r.snd });
    game.push({ at, from: t0, endT: (endF - f0) / fps + t0, gs: r.gs, LOG: r.LOG.map(e => [e[0] - r.dclock, ...e.slice(1)]), song: r.song, voice: r.voice });
    rep.push({ label, kid, gameSec: +T.toFixed(1), film: [+(f0 / fps).toFixed(1), +(n / fps).toFixed(1)], endingAt: +(endF / fps).toFixed(1), kind: r.kind, R: r.R, M: r.M, prom: r.prom, move: r.move, times: r.times, beats: r.log, said: r.said, FZ: r.FZ, held: r.ev, lastSay: r.say.filter(s => s[0] > t0 - 1), lastBig: r.big.filter(s => s[0] > t0 - 1), allBig: [...new Set(r.big.map(x => x[1]))], wildN: r.wildN, games: r.mem && JSON.parse(r.mem).games && Object.fromEntries(Object.entries(JSON.parse(r.mem).games).map(([k, g]) => [k, { ...g, shelf: (g.shelf || []).length }])), err: log.errors.slice(0, 4), bad: log.bad.slice(0, 4), ban: r.ban }); await p.close(); };
  const V = (A.visits || 'first visit,second visit').split(','); for (let i = 0; i < V.length; i++) await visit(V[i], i + 1);
  await ctx.close(); await L.closeBrowser(); await srv.close();
  fs.writeFileSync(D + '/s.json', JSON.stringify({ sound, game, dur: n / fps })); fs.writeFileSync(out.replace(/\.mp4$/, '.json'), JSON.stringify(rep, null, 1));
  const m = spawnSync('python3', [path.join(__dirname, 'sound.py'), D + '/s.json', D + '/s.wav'], { encoding: 'utf8' }); console.log('sound', (m.stdout || '').trim(), (m.stderr || '').slice(-600));
  const f = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', D + '/%05d.jpg', '-i', D + '/s.wav', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-r', String(fps), '-c:v', 'libx264', '-crf', '22', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', out], { encoding: 'utf8' }); console.log(f.status ? f.stderr.slice(-300) : `film ${out} ${(n / fps).toFixed(1)} s`);
  for (const r of rep) console.log(JSON.stringify(r));
  if (!A.keep) for (const x of fs.readdirSync(D)) if (/\.jpg$/.test(x) && !(+x.slice(0, 5) % (fps * 2) === 1)) fs.unlinkSync(D + '/' + x);
})().catch(e => { console.error('CRASH', e); process.exit(2); });
