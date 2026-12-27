// Independent check of the light effects (live/mods/fx.js) on the published test pages (play.html). 27 Dec 2026.
//   PORT=8993 node tools/n3d/fx/qa.cjs stills t-up     a real robot game; at beat, lift, streak 4/8/16, step done, win: one still WITH and one WITHOUT the add-on
//   PORT=8993 node tools/n3d/fx/qa.cjs perf t-up       draw calls, triangles, time of 300 step() calls, with and without, at level 0 and 2; what the triangles are made of
//   PORT=8993 node tools/n3d/fx/qa.cjs odd t-up        strange event data and 200 lifts in 5 seconds
//   PORT=8993 node tools/n3d/fx/qa.cjs leak t-up       2,000 pictures (BLOCKS=20 for 4,000) of a robot game with extra events; geometries and textures must stay flat
// Results: $OUT/fxqa_<mode>_<page>.json, stills in $OUT/fx/. Then: python3 tools/n3d/fx/qa_read.py $OUT (measures face, wash-out).
// Software graphics here: it proves the look and the counts, not a phone's speed.
process.env.TMPDIR = process.env.TMPDIR || '/dev/shm/tmp';
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
const [mode = 'stills', page = 't-up'] = process.argv.slice(2), OUT = process.env.OUT || '/dev/shm/out/ready', PORT = process.env.PORT || 8993, HTML = process.env.PAGE || 'play.html';
fs.mkdirSync(OUT + '/fx', { recursive: true }); fs.mkdirSync(process.env.TMPDIR, { recursive: true });
const ERR = [];
async function open(cfg) {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.setDefaultTimeout(300000);
  p.on('pageerror', e => ERR.push('PAGE ' + e.message.slice(0, 200)));
  p.on('console', m => { if (/error|warn/i.test(m.type()) && !/GL Driver|GPU stall|KHR_parallel/.test(m.text())) ERR.push('CON ' + m.text().slice(0, 200)); });
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });   // the same sparks every run
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto(`http://127.0.0.1:${PORT}/site/${HTML}?film=1&bot=1&voice=off&c=${cfg}`);
  for (let t = Date.now(); !(await p.evaluate('window.ready === true'));) { if (Date.now() - t > 280000) throw new Error('page not ready'); await new Promise(r => setTimeout(r, 300)); }
  await p.addStyleTag({ content: '*{transition:none!important}' });
  await p.evaluate(() => {
    const n = __n, R0 = n.renderer.render.bind(n.renderer); window.Q = {
      ev: [], seen: 0, R0,
      quiet() { n.renderer.render = () => { }; }, loud() { n.renderer.render = R0; },
      draw() { this.loud(); step(1e-5); },
      run(sec, dt = 1 / 30) { this.quiet(); for (let t = 0; t < sec - 1e-6; t += dt) step(dt); this.loud(); },
      /* the instanced sprite buffer of the add-on: any number that is not a number? */
      bad() { let bad = 0, inst = 0; n.scene.traverse(o => { const g = o.geometry; if (g && g.isInstancedBufferGeometry && g.attributes.a0) { inst = g.instanceCount; const a = g.attributes.a0.data.array; for (let i = 0; i < inst * 13; i++) if (!Number.isFinite(a[i])) bad++; } }); return { bad, inst }; },
      /* where her face is on the screen (css points): centre and half size, from the Head bone */
      face() { const T = n.T, h = new T.Vector3().setFromMatrixPosition(n.B.Head.matrixWorld), top = (n.CFG.fit && n.CFG.fit.top != null ? n.CFG.fit.top : .33); const c = h.clone(); c.y += top * .46; const e = h.clone(); e.y += top; const pr = v => { v.project(n.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }; const a = pr(c), b2 = pr(e), r = Math.abs(a[1] - b2[1]); return [Math.round(a[0] - r * .8), Math.round(a[1] - r * .9), Math.round(r * 1.6), Math.round(r * 1.8)]; },
      rect(id) { const e = document.getElementById(id); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); }
    };
    for (const k of ['beat', 'lift', 'streak', 'stepdone', 'win', 'miss', 'step', 'done', 'big', 'burst']) n.api.on(k, d => Q.ev.push([k, d || {}, +n.now.toFixed(2)]));
  });
  return { b, p };
}
/* one moment: the same picture without and with the add-on */
async function pair(p, name, meta = {}) {
  await p.evaluate('FX.off = true; Q.draw()'); await p.screenshot({ path: `${OUT}/fx/${name}_off.jpg`, type: 'jpeg', quality: 92 });
  await p.evaluate('FX.off = false; Q.draw()'); await p.screenshot({ path: `${OUT}/fx/${name}_on.jpg`, type: 'jpeg', quality: 92 });
  const m = await p.evaluate(() => ({ face: Q.face(), you: Q.rect('you'), youOn: +getComputedStyle(document.getElementById('you')).opacity, say: Q.rect('say'), big: Q.rect('big'), part: P.n, fx: FX.n, gold: +__n.api.gold.toFixed(2), calls: stats.calls, tri: stats.tri, ...Q.bad(), dom: [...document.body.children].filter(e => !['CANVAS', 'SCRIPT', 'IMG', 'STYLE'].includes(e.tagName) && e.getBoundingClientRect().width > 0 && getComputedStyle(e).opacity > 0 && !e.hidden).map(e => e.id || e.tagName) }));
  console.log('still', name, JSON.stringify(m)); return { name, ...meta, ...m };
}

const MODES = {
  async stills() {
    const { b, p } = await open(page), res = []; await p.evaluate('begin(false)'); await p.waitForTimeout(300);
    /* play on (no drawing) to the next event that fits; false when the game is over or the time is up */
    const to = (f, max = 400) => p.evaluate(([f, max]) => { const fit = new Function('e', 'return ' + f); Q.quiet(); let hit = null; for (let t = 0; t < max && !hit && P.n !== 'done'; t += 1 / 30) { step(1 / 30); for (; Q.seen < Q.ev.length; Q.seen++) if (!hit && fit(Q.ev[Q.seen])) hit = Q.ev[Q.seen]; } Q.loud(); return hit; }, [f, max]);
    const after = async (sec, name, ev) => { await p.evaluate(s => Q.run(s, 1 / 60), sec); res.push(await pair(p, `${page}_${name}`, { ev, secAfterEvent: typeof ev[2] === 'number' ? +(await p.evaluate('__n.now') - ev[2]).toFixed(2) : null })); };
    /* the first time each of these happens in the real game, in whatever order the game brings them */
    const WANT = { '1-beat': ["e[0]==='beat'", [.03]], '2-lift': ["e[0]==='lift'", [.12, .15]], '3-streak4': ["e[0]==='streak'&&e[1].n>=4", [.2, 1.2]], '3-streak8': ["e[0]==='streak'&&e[1].n>=8", [.2, 1.2]], '3-streak16': ["e[0]==='streak'&&e[1].n>=16", [.2, 1.2]], '4-stepdone': ["e[0]==='stepdone'", [.25, .35]], '5-win': ["e[0]==='win'", [.3, .7, 1.2]] };
    for (let left = Object.keys(WANT); left.length;) {
      const e = await to(left.map(k => `(${WANT[k][0]})`).join('||'), 900); if (!e) { console.log('the robot game ended without: ' + left.join(', ') + '; part ' + await p.evaluate('P.n')); break; }
      const k = left.find(k => new Function('e', 'return ' + WANT[k][0])(e)); left = left.filter(x => x !== k); let i = 0;
      for (const d of WANT[k][1]) await after(d, k + (i++ ? '-later' + (i - 1) : ''), e);
    }
    const got = await p.evaluate("Q.ev.filter(e=>e[0]==='streak').reduce((m,e)=>Math.max(m,e[1].n),0)");
    /* what the real game did not reach is fired by hand, on her standing pose, so every asked moment has a still */
    for (const s of [4, 8, 16]) { await p.evaluate(s => { __n.fire('lift', { part: 'hips', grade: 'perfect', n: s }); __n.fire('streak', { n: s }); }, s); await after(.2, `6-hand-streak${s}`, ['hand', { n: s }]); await after(1.3, `6-hand-streak${s}-hold`, ['hand', { n: s }]); }
    await p.evaluate("__n.fire('lift',{part:'head',grade:'perfect',n:17})"); await after(.14, '6-hand-lift-head', ['hand']);
    await p.evaluate("__n.fire('lift',{part:'shoulders',grade:'perfect',n:18})"); await after(.14, '6-hand-lift-shoulders', ['hand']);
    await p.evaluate("__n.fire('win',{})"); await after(.3, '6-hand-win', ['hand']); await after(.7, '6-hand-win-1s', ['hand']);
    const count = await p.evaluate("Q.ev.reduce((m,e)=>(m[e[0]]=(m[e[0]]||0)+1,m),{})");
    fs.writeFileSync(`${OUT}/fxqa_stills_${page}.json`, JSON.stringify({ page, maxStreak: got, events: count, res, errors: ERR }, null, 1)); console.log('events', JSON.stringify(count), 'max streak', got, 'errors', JSON.stringify(ERR)); await b.close();
  },

  async perf() {
    const { b, p } = await open(page); await p.evaluate('begin(false)'); await p.waitForTimeout(300);
    await p.evaluate(() => { Q.quiet(); for (let t = 0; t < 200 && !Q.ev.some(e => e[0] === 'lift'); t += 1 / 30) step(1 / 30); Q.loud(); });
    /* what is drawn: every visible mesh, its triangles, and whether it is drawn a second time into the shadow map */
    const parts = await p.evaluate(() => { Q.draw(); const out = []; __n.scene.traverse(o => { if (!o.isMesh && !o.isPoints) return; let v = true; for (let q = o; q; q = q.parent) if (!q.visible) v = false; const g = o.geometry, n = g.index ? g.index.count / 3 : g.attributes.position ? g.attributes.position.count / 3 : 0, inst = o.isInstancedMesh ? o.count : g.isInstancedBufferGeometry ? g.instanceCount : 1; let top = o; while (top.parent && top.parent !== __n.scene) top = top.parent; out.push({ name: (o.name || o.type).slice(0, 24), top: (top.name || top.type).slice(0, 18), tri: Math.round(n * inst), vis: v, shadow: !!o.castShadow, skinned: !!o.isSkinnedMesh, morphs: o.morphTargetInfluences ? o.morphTargetInfluences.length : 0 }); }); const L = __n.api.lights; return { meshes: out, key: { cast: L.key.castShadow, map: L.key.shadow.mapSize.x, auto: __n.renderer.shadowMap.autoUpdate, on: __n.renderer.shadowMap.enabled }, ratio: __n.renderer.getPixelRatio(), stats: { ...stats } }; });
    const rows = [];
    for (const level of [0, 2]) {
      if (level === 2) await p.evaluate(() => { __n.renderer.setPixelRatio(1); __n.api.lights.key.castShadow = false; dispatchEvent(new Event('resize')); });   // what the engine itself does on a slow phone (engine.js, level 1 and 2)
      /* one moment for both counts: a streak of 16 and a perfect lift are on screen, one real picture without and one with the add-on.
         Time: best of 4 runs of 300 step() calls each way (the game moves, nothing is drawn), off, on, off, on ... so warm-up and the machine's mood hit both the same.
         Real 1/60 s steps: with tiny steps the wave game's own history grows and the time climbs by itself. */
      const r = await p.evaluate(level => { FX.off = false; FX.level = level; __n.fire('streak', { n: 16 }); __n.fire('lift', { part: 'hips', grade: 'perfect', n: 16 }); Q.run(.3);
        FX.off = true; Q.draw(); const a = { ...stats }; FX.off = false; Q.draw(); const b = { ...stats }, sprites = FX.n;
        const best = [1e9, 1e9]; Q.quiet(); for (let k = 0; k < 8; k++) { FX.off = !(k % 2); const t0 = performance.now(); for (let i = 0; i < 300; i++) { if (i % 20 === 0) __n.fire('lift', { part: ['knees', 'hips', 'ribs', 'shoulders', 'head'][i / 20 % 5 | 0], grade: 'perfect', n: i }); step(1 / 60); } best[k % 2] = Math.min(best[k % 2], performance.now() - t0); } Q.loud(); FX.off = false;
        return [{ fx: 'off', calls: a.calls, tri: a.tri, geo: a.geo, tex: a.tex, sprites: 0, ms300steps: +best[0].toFixed(1) }, { fx: 'on', calls: b.calls, tri: b.tri, geo: b.geo, tex: b.tex, sprites, ms300steps: +best[1].toFixed(1) }]; }, level);
      for (const x of r) { rows.push({ level, ...x }); console.log(JSON.stringify(rows[rows.length - 1])); }
    }
    fs.writeFileSync(`${OUT}/fxqa_perf_${page}.json`, JSON.stringify({ page, parts, rows, errors: ERR }, null, 1));
    const sum = {}; for (const m of parts.meshes) if (m.vis) { sum[m.top] = sum[m.top] || { tri: 0, shadowTri: 0, meshes: 0 }; sum[m.top].tri += m.tri; sum[m.top].meshes++; if (m.shadow) sum[m.top].shadowTri += m.tri; }
    console.log('drawn now', JSON.stringify(parts.stats), 'key light', JSON.stringify(parts.key), 'ratio', parts.ratio); console.table(sum); console.log('errors', JSON.stringify(ERR)); await b.close();
  },

  async odd() {
    const { b, p } = await open(page); await p.evaluate('begin(false)'); await p.waitForTimeout(300); await p.evaluate('Q.run(6)');
    const ODD = [['lift', undefined], ['lift', {}], ['lift', { part: null }], ['lift', { part: 'zzz', grade: 'perfect', n: 1 }], ['lift', { part: 'Head', grade: 'nope', n: -3 }], ['lift', { part: 'toString', grade: 'toString', n: 1e15 }], ['lift', { part: 'constructor', grade: '__proto__' }], ['lift', { part: 7, grade: 7, n: 'x' }], ['lift', { part: 'hips', grade: 'perfect', n: Infinity }],
      ['streak', undefined], ['streak', {}], ['streak', { n: 1e12 }], ['streak', { n: -5 }], ['streak', { n: 'abc' }], ['streak', { n: NaN }], ['streak', { n: Infinity }], ['streak', { n: 16 }], ['streak', { n: 0 }],
      ['miss', undefined], ['miss', { part: 'zzz', why: 7 }], ['stepdone', undefined], ['stepdone', { id: null }], ['win', undefined], ['step', { id: 'x', i: 1e9, of: -1 }],
      ['beat', undefined], ['beat', { n: 'x', bps: 'fast' }], ['beat', { n: 1e12, bps: -3 }], ['beat', { n: -1, bps: 0 }], ['beat', { n: 2, bps: 1e9 }], ['beat', { n: 3, bps: NaN }], ['beat', { n: 3, bps: Infinity }], ['beat', { n: 4, bps: 1e-9 }],
      ['burst', undefined], ['burst', {}], ['burst', { n: 1e9, x: 1e9, y: -1e9, z: NaN, pw: 1e9 }], ['burst', { n: -1, x: 'a' }], ['big', undefined], ['big', { t: 12345, c: 7 }], ['big', { t: 'x'.repeat(5000) }], ['snd', undefined], ['snd', { n: 'tick' }], ['start', undefined], ['done', undefined]];
    const res = [];
    for (const [name, d] of ODD) {
      const before = ERR.length, r = await p.evaluate(([name, d, has]) => { let threw = ''; try { has ? __n.fire(name, d) : __n.fire(name); } catch (e) { threw = String(e); } try { Q.run(.5, 1 / 30); Q.draw(); } catch (e) { threw += ' step: ' + e; } return { threw, ...Q.bad(), fx: FX.n, pulse: FX.pulse, gold: __n.api.gold }; }, [name, d === undefined ? null : JSON.parse(JSON.stringify(d, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? String(v) : v), (k, v) => v === 'NaN' ? NaN : v === 'Infinity' ? Infinity : v), d !== undefined]);
      const ok = !r.threw && r.bad === 0 && ERR.length === before && Number.isFinite(r.gold) && r.gold <= 1; res.push({ name, d: JSON.stringify(d), ok, ...r, said: ERR.slice(before) }); console.log((ok ? 'pass ' : 'FAIL ') + name + ' ' + JSON.stringify(d) + (ok ? '' : '  ' + JSON.stringify({ ...r, said: ERR.slice(before) })));
    }
    /* after all of that, a calm second: is anything stuck? (a normal beat first, so the tempo is sane again) */
    await p.evaluate("__n.fire('beat',{n:1,bps:1.27}); __n.fire('streak',{n:0}); Q.run(14)"); const calm = await p.evaluate('({ ...Q.bad(), fx: FX.n, gold: __n.api.gold, pulse: FX.pulse })'); await p.evaluate('Q.draw()'); await p.screenshot({ path: `${OUT}/fx/${page}_odd_after.jpg`, type: 'jpeg', quality: 90 });
    /* 200 lifts in 5 seconds */
    const before = ERR.length, storm = await p.evaluate(() => { let max = 0, bad = 0, threw = ''; const PARTS = ['knees', 'hips', 'ribs', 'shoulders', 'head'], t0 = performance.now(); Q.quiet(); try { for (let i = 0; i < 300; i++) { if (i % 3 !== 2) { __n.fire('lift', { part: PARTS[i % 5], grade: i % 2 ? 'perfect' : 'good', n: i }); __n.fire('streak', { n: i }); } step(1 / 60); max = Math.max(max, FX.n); bad += Q.bad().bad; } } catch (e) { threw = String(e); } const ms = performance.now() - t0; Q.loud(); Q.draw(); return { lifts: 200, seconds: 5, maxSprites: max, cap: FX.max, bad, threw, msFor300Steps: +ms.toFixed(0), calls: stats.calls, gold: __n.api.gold }; });
    await p.screenshot({ path: `${OUT}/fx/${page}_odd_storm.jpg`, type: 'jpeg', quality: 90 }); storm.ok = !storm.threw && !storm.bad && storm.maxSprites <= storm.cap && ERR.length === before;
    await p.evaluate('FX.off=true;Q.draw()'); await p.screenshot({ path: `${OUT}/fx/${page}_odd_storm_off.jpg`, type: 'jpeg', quality: 90 });
    const m = await p.evaluate('({face:Q.face()})');
    console.log('calm after', JSON.stringify(calm)); console.log((storm.ok ? 'pass ' : 'FAIL ') + '200 lifts in 5 s ' + JSON.stringify(storm));
    fs.writeFileSync(`${OUT}/fxqa_odd_${page}.json`, JSON.stringify({ page, res, calm, storm, face: m.face, errors: ERR }, null, 1)); console.log(res.filter(r => !r.ok).length ? 'FAILED ' + res.filter(r => !r.ok).length : 'ALL ' + res.length + ' ODD EVENTS OK'); await b.close();
  },

  async leak() {
    const { b, p } = await open(page); await p.evaluate('begin(false)'); await p.waitForTimeout(300);
    const rows = [];
    const NB = +(process.env.BLOCKS || 10); for (let k = 0; k < NB; k++) rows.push(await p.evaluate(k => { const PARTS = ['knees', 'hips', 'ribs', 'shoulders', 'head']; for (let i = 0; i < 200; i++) { const j = k * 200 + i; if (j % 10 === 9) Q.loud(); else Q.quiet();     /* every tenth picture is really drawn (software graphics); all 2,000 run the game and the add-ons */
        if (j % 25 === 0) { __n.fire('lift', { part: PARTS[j / 25 % 5 | 0], grade: 'perfect', n: j / 25 }); __n.fire('streak', { n: j / 25 % 20 }); } if (j % 400 === 399) __n.fire('stepdone', {}); if (j % 1000 === 999) __n.fire('win', {}); step(1 / 30); }
      Q.draw(); const i = __n.renderer.info; return { pictures: (k + 1) * 200, part: P.n, geo: i.memory.geometries, tex: i.memory.textures, programs: i.programs.length, calls: stats.calls, tri: stats.tri, sprites: FX.n, nodes: document.getElementsByTagName('*').length, heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null }; }, k)), console.log(JSON.stringify(rows[rows.length - 1]));
    /* flat = the same counts through the whole second half. One step up earlier is the friend (extras add-on) coming on stage for the first time: 5 objects, 4 pictures, once. */
    const a = rows[NB >> 1], z = rows[NB - 1], flat = rows.slice(NB >> 1).every(r => r.geo === z.geo && r.tex === z.tex && r.programs === z.programs); console.log((flat ? 'pass ' : 'FAIL ') + page + ` geometries ${a.geo} -> ${z.geo}, textures ${a.tex} -> ${z.tex}, programs ${a.programs} -> ${z.programs}, page nodes ${a.nodes} -> ${z.nodes}, heap ${a.heapMB} -> ${z.heapMB} MB; errors ${JSON.stringify(ERR)}`);
    await p.screenshot({ path: `${OUT}/fx/${page}_leak_end.jpg`, type: 'jpeg', quality: 90 });
    fs.writeFileSync(`${OUT}/fxqa_leak_${page}.json`, JSON.stringify({ page, flat, rows, errors: ERR }, null, 1)); await b.close();
  }
};
MODES[mode]().then(() => process.exit(0), e => { console.error('FAILED', e); process.exit(1); });
