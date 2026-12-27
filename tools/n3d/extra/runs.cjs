// the runs behind x.cjs: all | stills | clip | perf
const fs = require('fs');
const ex = r => r.extra.split(' | ').filter(x => /enter/.test(x)).length;

/* every base page and every -x page, good players and wrong players */
exports.all = async ({ robot }) => {
  const rows = [], T = async (page, wb, cam, want, note) => { const r = await robot(page, wb, cam, true), n = ex(r), fin = r.at === 'done', ok = r.errs === 0 && (want.fin == null || fin === want.fin) && (want.extra ? n > 0 : n === 0); rows.push([ok ? 'PASS' : 'FAIL', page, note, fin ? 'finished ' + r.end + ' s' : 'stopped at ' + r.at + ' ' + r.end + ' s', n + ' extras', r.friends || '-', 'errors ' + r.errs]); console.log(rows[rows.length - 1].join(' | ')); if (process.env.V) console.log('   ', r.extra); };
  /* base pages: unchanged, must still finish, and the add-on is not there */
  await T('uppulse', 'good', 'none', { fin: true }, 'base, good robot'); await T('groove2', 'good', 'none', { fin: true }, 'base, good robot'); await T('wave', 'good', 'none', { fin: true }, 'base, good robot'); await T('nova', 'good', 'none', { fin: true }, 'base, robot');
  /* -x pages, a child who does it: finishes and earns the extra */
  await T('uppulse-x', 'good', 'none', { fin: true, extra: 1 }, 'good robot'); await T('groove2-x', 'good', 'none', { fin: true, extra: 1 }, 'good robot'); await T('uppulse-x', 'whole', 'none', { fin: true, extra: 1 }, 'whole-body bounce (counts in kid mode)');
  await T('wave-x', 'good', 'none', { fin: true, extra: 1 }, 'good robot'); await T('wave-x', 'slow', 'none', { fin: true, extra: 1 }, 'slow robot');
  await T('nova-x', 'good', 'none', { fin: true, extra: 1 }, 'robot: holds freeze 1, moves in freeze 2'); await T('nova-x', 'good', 'still', { fin: true, extra: 1 }, 'camera path: stands like a statue');
  await T('energy-x', 'good', 'none', { fin: true, extra: 1 }, 'robot dances'); await T('energy-x', 'good', 'shake', { fin: true, extra: 1 }, 'camera path: never stops moving');
  /* the wrong way, standing still, or only tapping NEXT: no extra, nothing negative */
  await T('uppulse-x', 'reversed', 'none', { extra: 0 }, 'WRONG WAY: down on the count'); await T('uppulse-x', 'still', 'none', { extra: 0 }, 'STILL'); await T('uppulse-x', 'next', 'none', { fin: true, extra: 0 }, 'only taps NEXT');
  await T('wave-x', 'both', 'none', { extra: 0 }, 'WRONG WAY: both arms together'); await T('wave-x', 'still', 'none', { extra: 0 }, 'STILL'); await T('wave-x', 'next', 'none', { fin: true, extra: 0 }, 'only taps NEXT');
  await T('nova-x', 'good', 'shake', { fin: true, extra: 0 }, 'WRONG WAY: moves in every freeze (camera path)'); await T('nova-x', 'good', 'finger', { fin: true, extra: 0 }, 'no camera: a hold cannot be proven');
  await T('energy-x', 'good', 'still', { fin: true, extra: 0 }, 'STILL (camera path)'); await T('energy-x', 'good', 'finger', { fin: true, extra: 0 }, 'no camera, no touch');
  const bad = rows.filter(r => r[0] !== 'PASS').length; console.log(`\n${rows.length - bad}/${rows.length} pass`); fs.writeFileSync((process.env.OUT || '/dev/shm/out/extra') + '/robots.txt', rows.map(r => r.join(' | ')).join('\n') + `\n${rows.length - bad}/${rows.length} pass\n`);
};

/* labelled stills, one row per game */
exports.stills = async ({ open, begin, fakeCam, shot, OUT, chromium }) => {
  const L = {}, S = async (p, name, label) => { await shot(p, name); L[name] = label; }, ev = (p, f, a) => p.evaluate(f, a), until = (p, c, more = 0) => p.evaluate(([c, m]) => { D.until(new Function('return ' + c), 400); if (m) D.run(m, 1 / 60); }, [c, more]), run = (p, s) => p.evaluate(s => D.run(s, 1 / 60), s);
  const only = process.env.ONLY || 'up wave freeze energy friends';
  if (only.includes('up')) {
    let { b, p } = await open('uppulse-x', 'good'); await begin(p);
    await until(p, '__n.wv.st.row>=3'); await S(p, 'a1-up-before', 'UP GROOVE · 3 clean lifts in a row: nothing yet');
    await until(p, 'EXTRA.A.on', .45); await S(p, 'a2-up-enter', '4 in a row → BOP pops up in his corner (new friend!)');
    await run(p, 1.5); await S(p, 'a3-up-bounce', 'Bop bounces on the count with them; each lift = a hop');
    await until(p, 'EXTRA.A.grow>1.08', .9); await S(p, 'a4-up-jam', 'final dance, 16 in a row → Bop GROWS and glows');
    await b.close(); ({ b, p } = await open('uppulse-x', 'reversed')); await begin(p); await until(p, '(window.COUNTS||[]).length>=8'); await S(p, 'a5-up-wrong', 'WRONG WAY (down on the count): no Bop, no bad words'); await b.close();
    ({ b, p } = await open('groove2-x', 'good')); await begin(p); await until(p, 'EXTRA.A.on', 1.4); await S(p, 'a6-up-new-girl', 'the same on the new girl (groove2-x)'); await b.close();
  }
  if (only.includes('wave')) {
    const { b, p } = await open('wave-x', 'good'); await begin(p);
    await until(p, "P.n==='turn'&&__n.wv.st.animal&&__n.wv.st.caught>=1", 1.2); await S(p, 'b1-wave-before', 'WAVE · the child sends the wave back...');
    await until(p, 'EXTRA.A.on', .75); await S(p, 'b2-wave-enter', '...sent back for real → PIP hops in between them');
    await until(p, 'EXTRA.A.t>1.35'); await S(p, 'b3-wave-pass', 'Pip passes YOUR wave on, at your speed (light in the fur)');
    await until(p, 'EXTRA.log.some(x=>/passed/.test(x[1]))', .35); await S(p, 'b4-wave-cheer', 'the wave jumps off his hand: sparks, a hop, hands up');
    await until(p, 'EXTRA.log.some(x=>/train/.test(x[1]))', .7); await S(p, 'b5-wave-train-a', 'WIN → wave train: first through YOUR animal...');
    await until(p, 'EXTRA.A.t>.9'); await S(p, 'b6-wave-train-b', '...then through Pip, then to Nova'); await b.close();
    const o = await open('wave-x', 'both'); await begin(o.p); await o.p.evaluate(() => D.run(75)); await S(o.p, 'b7-wave-wrong', 'WRONG WAY (both arms together): no Pip'); await o.b.close();
  }
  if (only.includes('freeze')) {
    const { b, p } = await open('nova-x', 'good'); await begin(p);
    await until(p, "P.n==='hold'", 1.6); await S(p, 'c1-freeze-hold', 'FREEZE · the child holds a shape');
    await until(p, 'EXTRA.A.on', .6); await S(p, 'c2-freeze-statue', 'held (measured) → MIMI appears as an ICE STATUE of that shape');
    await until(p, 'EXTRA.A.t>1.33'); await S(p, 'c3-freeze-crack', 'the ice cracks...');
    await run(p, 1.2); await S(p, 'c4-freeze-twin', '...and she is alive: she copies every move');
    await until(p, "P.n==='hold'&&P.i===2", 4.3); await S(p, 'c5-freeze-moved', 'freeze 2, the child MOVED: no Mimi, only Nova\'s kind line'); await b.close();
  }
  if (only.includes('energy')) {
    let { b, p } = await open('energy-x', 'good'); await begin(p);
    await until(p, 'EXTRA.game.charge>.55'); await S(p, 'd1-energy-charge', 'ENERGY · the child\'s moves fill the bar and light the room');
    await until(p, 'EXTRA.A.on', .5); await S(p, 'd2-energy-full', 'full → FULL POWER! LUMI bursts out');
    await run(p, 2.6); await S(p, 'd3-energy-mirror', 'Lumi is the child\'s glowing twin: she dances their moves');
    await until(p, "P.n==='done'", .6); await S(p, 'd5-energy-end', 'the end: the friends shelf'); await b.close();
    ({ b, p } = await open('energy-x', 'good', { nobot: true })); await begin(p); await fakeCam(p, 'still'); await until(p, "P.n==='dance'&&P.i===2", 6); await S(p, 'd4-energy-still', 'STANDING STILL: the bar stays empty, no Lumi'); await b.close();
  }
  if (only.includes('friends')) {
    let { b, p } = await open('uppulse-x', 'good'); await p.evaluate('D.draw()'); await S(p, 'e1-friends-first', 'FRIENDS · first visit: four to find'); await b.close();
    ({ b, p } = await open('uppulse-x', 'good', { friends: '{"pip":{"n":2},"mimi":{"n":1},"lumi":{"n":4}}' })); await p.evaluate('D.draw()'); await S(p, 'e2-friends-some', 'a later visit: kept on this phone only');
    await begin(p); await until(p, 'EXTRA.A.on', .5); await S(p, 'e3-friends-new', 'a new one joins the shelf');
    await b.close(); for (const [n, name, label, more] of [[1, 'e4-visit2', 'visit 2: Bop wears a party hat and waves (HI AGAIN!)', .55], [2, 'e5-visit3', 'visit 3: a crown and a full spin (TA-DA!)', .5], [3, 'e6-visit4', 'visit 4: a bow, he hops in from the side (MISSED YOU!)', .7]]) { ({ b, p } = await open('uppulse-x', 'good', { friends: `{"bop":{"n":${n}}}` })); await begin(p); await until(p, 'EXTRA.A.on', more); await S(p, name, label); await b.close(); }
    ({ b, p } = await open('nova-x', 'good', { friends: '{"mimi":{"n":2}}' })); await begin(p); await until(p, 'EXTRA.A.on', .7); await S(p, 'e7-visit3-ice', 'the same in Freeze: the ice statue wears the crown'); await b.close();
    ({ b, p } = await open('uppulse-x', 'good', { q: '&xlv=2' })); await begin(p); await until(p, 'EXTRA.A.on', 1.2); await S(p, 'e8-slow-phone', 'SLOW PHONE (level 2): one short fur layer, fewer sparks'); await b.close();
    ({ b, p } = await open('uppulse-x', 'good', { page: { reducedMotion: 'reduce' } })); await begin(p); await until(p, 'EXTRA.A.on', .5); await S(p, 'e9-reduced', 'REDUCE MOTION: calm, no hops, few sparks'); await b.close();
  }
  const f = OUT + '/stills/labels.json', old = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; fs.writeFileSync(f, JSON.stringify({ ...old, ...L }, null, 1)); await exports.sheet({ OUT, chromium });
};
exports.sheet = async ({ OUT, chromium }) => {
  const L = JSON.parse(fs.readFileSync(OUT + '/stills/labels.json', 'utf8')), b = await chromium.launch(), w = 250, h = Math.round(w * 844 / 390), rows = { a: 'UP GROOVE · Bop', b: 'WAVE · Pip', c: 'FREEZE · Mimi', d: 'ENERGY · Lumi', e: "NOVA'S FRIENDS" };
  const img = n => 'data:image/jpeg;base64,' + fs.readFileSync(`${OUT}/stills/${n}.jpg`).toString('base64'), p = await b.newPage({ viewport: { width: 9 * (w + 10) + 30, height: 800 } });
  await p.setContent(`<body style="margin:0;background:#1d1433;font:600 13px/1.25 system-ui,sans-serif;color:#fff;padding:10px 14px"><h1 style="margin:6px 0 2px;font-size:22px">Nova extras (live/mods/extra.js): one earned reward per game · phone size 390x844 · robot players, nothing fired by hand</h1>
   ${Object.keys(rows).map(r => `<h2 style="margin:12px 0 6px;font-size:17px;color:#ffd23f">${rows[r]}</h2><div style="display:flex;gap:10px">${Object.keys(L).filter(n => n[0] === r).sort().map(n => `<figure style="margin:0;width:${w}px;background:#2c2150;border-radius:10px;overflow:hidden"><img src="${img(n)}" style="width:${w}px;height:${h}px;display:block"><figcaption style="padding:6px 8px;height:48px">${L[n].replace(/</g, '&lt;')}</figcaption></figure>`).join('')}</div>`).join('')}</body>`);
  await p.waitForTimeout(500); await p.screenshot({ path: OUT + '/EXTRA-sheet.jpg', type: 'jpeg', quality: 84, fullPage: true }); await b.close(); console.log('sheet', OUT + '/EXTRA-sheet.jpg');
};

/* one short film per game: found by a first silent run, then filmed from one second before the extra */
exports.clip = async ({ open, begin, fakeCam, OUT, spawn }, game) => {
  const G = { up: ['uppulse-x', 'good', 'EXTRA.A.on&&EXTRA.A.grow>1.05', 3.2], wave: ['wave-x', 'good', 'EXTRA.A.on', 1.2], freeze: ['nova-x', 'good', 'EXTRA.A.on', 1.4], energy: ['energy-x', 'good', 'EXTRA.A.on', 2.2] }[game], FPS = 20, N = +(process.env.N || 150);
  let { b, p } = await open(G[0], G[1]); await begin(p); const t0 = await p.evaluate(c => D.until(new Function('return ' + c), 400), G[2]); await b.close();
  ({ b, p } = await open(G[0], G[1])); await begin(p); await p.evaluate(t => D.until(() => D.t >= t, 400), t0 - G[3]);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${OUT}/extra-${game}.mp4`]);
  for (let i = 0; i < N; i++) { await p.evaluate(() => { D.run(2 / 60 - 1e-4, 1 / 60); D.tick(1 / 60); }); const j = await p.screenshot({ type: 'jpeg', quality: 90 }); if (!ff.stdin.write(j)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('clip', `${OUT}/extra-${game}.mp4`, N, 'pictures from', (t0 - G[3]).toFixed(1), 's', await p.evaluate("EXTRA.log.map(x=>x.join(' ')).join(' | ')")); await b.close();
};

/* cost: draw calls, triangles, and the time of one picture (game step alone, and step + draw) */
exports.perf = async ({ open, begin }) => {
  const M = async (cfg, cond, label, wb = 'good') => {
    const { b, p } = await open(cfg, wb); await begin(p); await p.evaluate(c => D.until(new Function('return ' + c), 400), cond); await p.evaluate(() => D.run(.8, 1 / 60));
    const r = await p.evaluate(() => { const n = __n, R0 = n.renderer.render; D.draw(); const st = { ...stats }; n.renderer.render = () => { }; let t = performance.now(); for (let i = 0; i < 90; i++) step(1 / 60); const up = (performance.now() - t) / 90; n.renderer.render = R0; t = performance.now(); for (let i = 0; i < 40; i++) step(1 / 60); n.renderer.getContext().finish(); const all = (performance.now() - t) / 40; return { calls: st.calls, tri: st.tri, step_ms: +up.toFixed(2), step_draw_ms: +all.toFixed(1), on: !!(window.EXTRA && EXTRA.A.on) }; });
    console.log(label.padEnd(46), JSON.stringify(r)); await b.close(); return r;
  };
  await M('groove2', "P.n==='show'&&D.t>19", 'groove2 (base)'); await M('fx2', "P.n==='show'&&D.t>19", 'fx2 (base + light effects)', 'still'); await M('groove2-x', "P.n==='show'&&D.t>30&&!EXTRA.A.on", 'groove2-x, no extra on screen'); await M('groove2-x', 'EXTRA.A.on', 'groove2-x, Bop on screen');
  await M('uppulse', "P.n==='show'&&D.t>30", 'uppulse (base)'); await M('uppulse-x', "P.n==='show'&&D.t>30&&!EXTRA.A.on", 'uppulse-x, no extra on screen'); await M('uppulse-x', 'EXTRA.A.on', 'uppulse-x, Bop on screen');
  await M('wave', "P.n==='turn'&&__n.wv.st.animal", 'wave (base, the animal is out)'); await M('wave-x', "P.n==='turn'&&__n.wv.st.animal&&!EXTRA.A.on", 'wave-x, no extra on screen'); await M('wave-x', 'EXTRA.A.on', 'wave-x, Pip on screen');
  await M('nova', "P.n==='hold'", 'nova (base, freeze)'); await M('nova-x', "P.n==='hold'&&!EXTRA.A.on", 'nova-x, no extra on screen'); await M('nova-x', 'EXTRA.A.on', 'nova-x, Mimi on screen');
  await M('energy-x', "P.n==='dance'&&!EXTRA.A.on", 'energy-x, charging'); await M('energy-x', 'EXTRA.A.on', 'energy-x, Lumi on screen');
};
