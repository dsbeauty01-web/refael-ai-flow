// Light effects (live/mods/fx.js): fire the game events by hand on the new girl and look.
//   PORT=8984 node tools/n3d/fx/demo.cjs stills   -> OUT/stills/NN-name.jpg  + OUT/FX-sheet.jpg (labelled)
//   PORT=8984 node tools/n3d/fx/demo.cjs clip     -> OUT/fx-clip.mp4         (150 pictures, 20 a second)
//   PORT=8984 node tools/n3d/fx/demo.cjs perf     -> draw calls, triangles, time of 300 pictures with and without the add-on
//   PORT=8984 node tools/n3d/fx/demo.cjs real     -> a real robot game to its end: what today's own bursts and big words gain, and the true win
// OUT defaults to /dev/shm/out/fx. Software graphics here: it proves the look and the counts, not a phone's speed.
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs'), { spawn } = require('child_process');
const mode = process.argv[2] || 'stills', OUT = process.env.OUT || '/dev/shm/out/fx', PORT = process.env.PORT || 8984, BPS = 76 / 60;   // kid tempo 76 (fx2.json uppulse.kid.tempo)
fs.mkdirSync(OUT + '/stills', { recursive: true });

async function open(cfg, wb = 'still', extra = {}) {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, ...extra }); p.setDefaultTimeout(300000);
  p.on('pageerror', e => console.log('PAGE', e.message, (e.stack || '').slice(0, 400)));
  p.on('console', m => /error|warn/i.test(m.type()) && !/GL Driver|GPU stall|KHR_parallel/.test(m.text()) && console.log('CON', m.text().slice(0, 400)));
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });   // the same sparks every run
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto(`http://127.0.0.1:${PORT}/site/live.html?film=1&bot=1&voice=off&c=${cfg}&wb=${wb}`);
  await p.waitForFunction('window.ready', null, { timeout: 300000 }); await p.addStyleTag({ content: '*{transition:none!important}' });
  /* D.run(sec): the game moves on without drawing; D.draw(): one real picture. Her teaching click is passed on as the beat. */
  await p.evaluate(bps => {
    const n = __n, R0 = n.renderer.render.bind(n.renderer); let seen = LOG.length, bn = 0;
    window.D = {
      t: 0, beats: true, stop: null,
      tick(dt) { step(dt); this.t += dt; for (; seen < LOG.length; seen++) if (LOG[seen][1] === 'tick' && this.beats && !n.api.song()) n.fire('beat', { n: bn++, bps }); },
      run(sec, dt = 1 / 60) { n.renderer.render = () => { }; const end = this.t + sec - 1e-6; while (this.t < end && !(this.stop && this.stop())) this.tick(dt); n.renderer.render = R0; },
      draw() { n.renderer.render = R0; step(1e-5); },
      until(f, max = 400) { this.stop = f; this.run(max, 1 / 30); this.stop = null; return this.t; },
      nextBeat() { const b = bn; this.until(() => bn !== b, 3); }
    };
  }, BPS);
  return { b, p };
}
const shot = async (p, name) => { await p.evaluate('D.draw()'); await p.screenshot({ path: `${OUT}/stills/${name}.jpg`, type: 'jpeg', quality: 90 }); console.log('still', name, JSON.stringify(await p.evaluate('({n:window.FX&&FX.n,calls:stats.calls,tri:stats.tri})'))); };
const fire = (p, name, d = {}) => p.evaluate(([n, d]) => __n.fire(n, d), [name, d]);
const run = (p, s) => p.evaluate(s => D.run(s), s);
/* start the game with a robot that stands still, and go to the part where she shows the move in the game picture */
async function toShow(p) { await p.evaluate('begin(false)'); await p.waitForTimeout(300); await p.evaluate(() => { D.until(() => P.n === 'show', 60); D.run(2.2); }); }
const LABEL = {};

async function stills() {
  let { b, p } = await open('fx2');
  /* 00 before: the same room with the add-on switched off; 01 idle */
  await run(p, 2.5); await p.evaluate('FX.off=true'); await run(p, .1); await shot(p, '00-before'); LABEL['00-before'] = 'BEFORE: today, add-on off';
  await p.evaluate('FX.off=false'); await run(p, 1.2); await shot(p, '01-idle'); LABEL['01-idle'] = 'IDLE: floating dust, lit bulbs, slow breath';
  await toShow(p);
  await p.evaluate('D.nextBeat()'); await run(p, .04); await shot(p, '02-beat'); LABEL['02-beat'] = 'BEAT: ring, floor, bulbs and her back light swell';
  await run(p, .42); await shot(p, '03-between-beats'); LABEL['03-between-beats'] = 'between two beats (for comparison)';
  const lift = async (part, grade, n, name, label, at = .12) => { await fire(p, 'lift', { part, grade, n }); await run(p, at); await shot(p, name); LABEL[name] = label; };
  await run(p, .5); await lift('knees', 'ok', 1, '04-lift-ok-knees', 'LIFT ok, knees: small soft lilac pop');
  await run(p, .8); await lift('hips', 'good', 2, '05-lift-good-hips', 'LIFT good, hips: gold pop, ring, sparks');
  await run(p, .8); await fire(p, 'lift', { part: 'ribs', grade: 'perfect', n: 3 }); await run(p, .05); await shot(p, '06-perfect-gather'); LABEL['06-perfect-gather'] = 'PERFECT ribs, 50 ms: the light gathers (anticipation)';
  await run(p, .06); await shot(p, '07-perfect-impact'); LABEL['07-perfect-impact'] = 'PERFECT ribs, 110 ms: impact, held 60 ms';
  await run(p, .17); await shot(p, '08-perfect-follow'); LABEL['08-perfect-follow'] = 'PERFECT ribs, 280 ms: ring and sparks fly on';
  await run(p, .8); await lift('shoulders', 'perfect', 4, '09-perfect-shoulders', 'PERFECT shoulders: two pops, face stays clear', .16);
  await fire(p, 'streak', { n: 4 }); await run(p, .2); await shot(p, '10-streak4-start'); LABEL['10-streak4-start'] = 'STREAK 4 starts: a hoop of light climbs her';
  await run(p, 1.3); await shot(p, '11-streak4'); LABEL['11-streak4'] = 'STREAK 4: soft aura behind her';
  await lift('head', 'perfect', 5, '12-perfect-head', 'PERFECT head: the pop sits above her head', .16);
  await p.evaluate(() => { const a = __n.api, b0 = a.clock; a.go(() => a.dance('hype', (a.clock - b0) * 1.667), .3); });      // the free dance, so her hands move
  await run(p, .8); await fire(p, 'lift', { part: 'hips', grade: 'perfect', n: 8 }); await fire(p, 'streak', { n: 8 }); await run(p, .24); await shot(p, '13-streak8-start'); LABEL['13-streak8-start'] = 'STREAK 8 starts';
  await run(p, 1.5); await shot(p, '14-streak8'); LABEL['14-streak8'] = 'STREAK 8: bigger pink aura, wisps, ribbons on her hands';
  await run(p, .4); await fire(p, 'lift', { part: 'ribs', grade: 'perfect', n: 16 }); await fire(p, 'streak', { n: 16 }); await run(p, .24); await shot(p, '15-streak16-start'); LABEL['15-streak16-start'] = 'STREAK 16 starts';
  await run(p, 1.6); await shot(p, '16-streak16'); LABEL['16-streak16'] = 'STREAK 16: golden aura, two lights circle her';
  await fire(p, 'miss', { part: 'hips', why: 'late' }); await fire(p, 'streak', { n: 0 }); await run(p, .7); await shot(p, '17-miss'); LABEL['17-miss'] = 'MISS: nothing negative, the lights only settle';
  await run(p, 2.2); await fire(p, 'stepdone', { id: 'knees' }); await run(p, .3); await shot(p, '18-stepdone-a'); LABEL['18-stepdone-a'] = 'STEP DONE, 0.3 s: light sweep, paper poppers';
  await run(p, .5); await shot(p, '19-stepdone-b'); LABEL['19-stepdone-b'] = 'STEP DONE, 0.8 s: golden room, paper falls';
  /* the end of the game, as the game itself does it today (uppulse.js finish), plus the new win event */
  await run(p, 2.5); const win = () => p.evaluate(() => { const a = __n.api; document.getElementById('uui').hidden = true; a.shot = 'alive'; a.gold = 1; a.burst(80, 0, 1.0, .2, 1.7); a.big('12 LIFTS!', '#ffd23f', 2); a.go(a.mover('cheer'), .3); a.smile = 1; __n.fire('win', {}); });
  await win(); await run(p, .35); await shot(p, '20-win-a'); LABEL['20-win-a'] = 'WIN, 0.35 s (with the game\'s own burst and words)';
  await run(p, .75); await shot(p, '21-win-b'); LABEL['21-win-b'] = 'WIN, 1.1 s: rays, paper rain, golden room';
  await run(p, 1.0); await shot(p, '22-win-c'); LABEL['22-win-c'] = 'WIN, 2.1 s';
  await b.close();
  /* today's games, nothing fired by hand: the engine's own burst and big words */
  ({ b, p } = await open('fx2')); await toShow(p);
  await p.evaluate(() => { const a = __n.api; a.big('4 IN A ROW', '#7CFFB2', .8); a.gold = Math.max(a.gold, .4); a.burst(14, 0, 1.0, .3, 1.2); }); await run(p, .16); await shot(p, '23-today-burst'); LABEL['23-today-burst'] = 'TODAY\'S GAME: its own burst and big words get bloom';
  /* a slow phone (level 2) and "reduce motion" */
  await run(p, 1.5); await p.evaluate('FX.level=2'); await fire(p, 'streak', { n: 8 }); await run(p, 1.2); await fire(p, 'lift', { part: 'ribs', grade: 'perfect', n: 9 }); await run(p, .12); await shot(p, '24-slow-phone'); LABEL['24-slow-phone'] = 'SLOW PHONE (level 2): perfect + streak 8, fewer pieces';
  await b.close();
  ({ b, p } = await open('fx2', 'still', { reducedMotion: 'reduce' })); await toShow(p);
  await fire(p, 'streak', { n: 8 }); await run(p, 1.2); await fire(p, 'lift', { part: 'ribs', grade: 'perfect', n: 9 }); await run(p, .12); await shot(p, '25-reduced-motion'); LABEL['25-reduced-motion'] = 'REDUCE MOTION: perfect + streak 8, calm glow only';
  await fire(p, 'win', {}); await run(p, .8); await shot(p, '26-reduced-win'); LABEL['26-reduced-win'] = 'REDUCE MOTION: win = warm golden room, nothing flies';
  await b.close(); fs.writeFileSync(OUT + '/stills/labels.json', JSON.stringify(LABEL, null, 1)); await sheet();
}

/* one labelled picture of every still */
async function sheet() {
  const L = JSON.parse(fs.readFileSync(OUT + '/stills/labels.json', 'utf8')), names = Object.keys(L).sort(), b = await chromium.launch(), cols = 7, w = 286, h = Math.round(w * 844 / 390);
  const p = await b.newPage({ viewport: { width: cols * (w + 10) + 10, height: 800 } });
  const img = n => 'data:image/jpeg;base64,' + fs.readFileSync(`${OUT}/stills/${n}.jpg`).toString('base64');
  await p.setContent(`<body style="margin:0;background:#1d1433;font:600 14px/1.25 system-ui,sans-serif;color:#fff"><h1 style="margin:12px 14px 4px;font-size:22px">Nova light effects (live/mods/fx.js): every event, phone size 390x844, events fired by hand</h1>
    <div style="display:grid;grid-template-columns:repeat(${cols},${w}px);gap:10px;padding:10px">${names.map(n => `<figure style="margin:0;background:#2c2150;border-radius:10px;overflow:hidden"><img src="${img(n)}" style="width:${w}px;height:${h}px;display:block"><figcaption style="padding:7px 9px;height:38px">${L[n].replace(/</g, '&lt;')}</figcaption></figure>`).join('')}</div></body>`);
  await p.waitForTimeout(400); await p.screenshot({ path: OUT + '/FX-sheet.jpg', type: 'jpeg', quality: 86, fullPage: true }); await b.close(); console.log('sheet', OUT + '/FX-sheet.jpg', names.length);
}

/* 150 pictures at 20 a second = 7.5 s: beat, three lifts, streak 4 and 8, miss, step done, win */
async function clip() {
  const { b, p } = await open('fx2'); await toShow(p); const FPS = 20, N = 150;
  const ev = [[.5, 'lift', { part: 'knees', grade: 'ok', n: 1 }], [1.15, 'lift', { part: 'hips', grade: 'good', n: 2 }], [1.8, 'lift', { part: 'ribs', grade: 'perfect', n: 3 }], [2.45, 'lift', { part: 'shoulders', grade: 'perfect', n: 4 }], [2.45, 'streak', { n: 4 }],
    [3.1, 'lift', { part: 'head', grade: 'perfect', n: 8 }], [3.1, 'streak', { n: 8 }], [3.1, 'dance'], [3.9, 'lift', { part: 'hips', grade: 'good', n: 9 }], [4.4, 'miss', { part: 'ribs', why: 'late' }], [4.4, 'streak', { n: 0 }], [5.0, 'stepdone', { id: 'knees' }], [5.9, 'win']];
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '19', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT + '/fx-clip.mp4']);
  let k = 0;
  for (let i = 0; i < N; i++) {
    const t = i / FPS;
    for (; k < ev.length && ev[k][0] <= t + 1e-6; k++) {
      const [, name, d] = ev[k];
      if (name === 'dance') await p.evaluate(() => { const a = __n.api, b0 = a.clock; a.go(() => a.dance('hype', (a.clock - b0) * 1.667), .3); });
      else if (name === 'win') await p.evaluate(() => { const a = __n.api; document.getElementById('uui').hidden = true; a.shot = 'alive'; a.gold = 1; a.burst(80, 0, 1.0, .2, 1.7); a.big('12 LIFTS!', '#ffd23f', 2); a.go(a.mover('cheer'), .3); a.smile = 1; __n.fire('win', {}); });
      else await fire(p, name, d);
    }
    await p.evaluate(f => { D.run(1 / f - 1 / 120, 1 / 120); D.tick(1 / 120); }, FPS);   // 6 small steps, the last one drawn
    const j = await p.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(j)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('clip', OUT + '/fx-clip.mp4', N, 'pictures');
}

/* cost: the same busy 10 seconds (a lift every half second, streak 8, one step done) with and without the add-on */
async function perf() {
  const busy = `(()=>{const G=['perfect','good','ok'],PA=['knees','hips','ribs','shoulders','head'];let i=0;window.BUSY=k=>{if(k===0){__n.fire('streak',{n:8});}if(k%15===0){__n.fire('lift',{part:PA[i%5],grade:G[i%3],n:8+i});i++;}if(k===150)__n.fire('stepdone',{id:'x'});};})()`;
  const res = {};
  for (const cfg of ['groove2', 'fx2', 'groove2', 'fx2']) {
    const { b, p } = await open(cfg); await toShow(p); await p.evaluate(busy); await p.evaluate('D.beats=true');
    const r = await p.evaluate(() => {
      const peak = { calls: 0, tri: 0, n: 0 }, t0 = performance.now(); let own = 0; const m = __n.MODS[0], af = m && m.after;
      if (af) m.after = dt => { const a = performance.now(); af(dt); own += performance.now() - a; };
      for (let k = 0; k < 300; k++) { BUSY(k); D.tick(1 / 30); peak.calls = Math.max(peak.calls, stats.calls); peak.tri = Math.max(peak.tri, stats.tri); if (window.FX) peak.n = Math.max(peak.n, FX.n); }
      const all = performance.now() - t0; __n.renderer.render = () => { }; const t1 = performance.now(); for (let k = 0; k < 300; k++) { BUSY(k); D.tick(1 / 30); } const noDraw = performance.now() - t1;
      return { ms300: Math.round(all), perPicture: +(all / 300).toFixed(2), noDraw300: Math.round(noDraw), fxOwnMsPerPicture: +(own / 300).toFixed(3), peak, geo: stats.geo, tex: stats.tex };
    });
    (res[cfg] = res[cfg] || []).push(r); console.log(cfg, JSON.stringify(r)); await b.close();
  }
  /* idle numbers: nothing fired */
  for (const cfg of ['groove2', 'fx2']) { const { b, p } = await open(cfg); await toShow(p); await p.evaluate('D.draw()'); console.log(cfg, 'quiet', JSON.stringify(await p.evaluate('({calls:stats.calls,tri:stats.tri,geo:stats.geo,tex:stats.tex,n:window.FX&&FX.n})'))); await b.close(); }
  fs.writeFileSync(OUT + '/perf.json', JSON.stringify(res, null, 1));
}

/* a real robot game (good player) to its end, nothing fired by hand except "win" when the game shows its last words */
async function real() {
  const { b, p } = await open('fx2', 'good'); await p.evaluate('begin(false)'); await p.waitForTimeout(300);
  await p.evaluate(() => { window.BIGS = []; __n.api.on('big', d => { BIGS.push([+D.t.toFixed(2), d.t]); window.NEWBIG = d.t; if (/LIFTS/.test(d.t)) __n.fire('win', {}); }); });
  let i = 0;
  for (; ;) { const what = await p.evaluate(() => { window.NEWBIG = null; D.until(() => window.NEWBIG || P.n === 'done', 500); return window.NEWBIG || (P.n === 'done' ? 'END' : 'TIME'); }); if (what === 'END' || what === 'TIME') { console.log('real game:', what, await p.evaluate('JSON.stringify({t:D.t,UP:window.UP,BIGS})')); break; }
    if (i < 6 || /LIFTS/.test(what)) { await run(p, /LIFTS/.test(what) ? .9 : .16); await shot(p, `real-${String(i).padStart(2, '0')}-${what.replace(/[^A-Za-z0-9]+/g, '_')}`); } i++; }
  await b.close();
}
({ stills, clip, perf, real, sheet })[mode]().catch(e => { console.error(e); process.exit(1); });
