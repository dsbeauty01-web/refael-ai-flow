// Test bench for the Up Groove seeing: pretend children in front of the phone camera, pushed through the page's real camera path.
//   NODE_PATH=/opt/npm-tools/node_modules PORT=8983 CFG=groove2 node bench.cjs [name or part of a name ...] [--json out.json] [--md out.md] [--shots folder]
//   PAGE=play.html CFG=t-up BOP=1 ...: the published test page; prints how often the friend (Bop) came
//   --old <git commit>: judge with the game file and page script of that commit (for a "before" table at any time)
// Body points: lm/<film>-<view>.json, made once by bench_lm.py (MediaPipe on real dance films, as a phone would see a child).
// Players and what they stand for are in the PLAYERS list below. The page side is bench_page.js.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const HERE = __dirname, LM = path.join(HERE, 'lm'), argv = process.argv.slice(2);
const flag = n => { const i = argv.indexOf('--' + n); return i < 0 ? null : argv.splice(i, 2)[1]; };
const OLD = flag('old'), JSON_OUT = flag('json'), MD_OUT = flag('md'), SHOTS = flag('shots'), CAP = +(flag('cap') || 700), LABEL = flag('label') || '';
const CFG = process.env.CFG || 'groove2', PORT = process.env.PORT || 8978;
const old = f => require('child_process').execSync(`git -C ${HERE} show ${OLD}:public/n3d/live/${f}`, { maxBuffer: 1e8 });

/* kind: yes = a child who really does it (must get through); no = must not pass. Times in seconds, sizes in shoulder widths. */
const kid = { src: 'model', bias: .04, sd: .08, amp: .8, leak: .3 };
const PLAYERS = [
  // --- real film, her bounce put on the count ---
  ['film hype, 2.3 m', 'yes', { src: 'film', film: 'hype', view: 'mid', bias: .02, sd: .05 }],
  ['film hype, small and far (0.6)', 'yes', { src: 'film', film: 'hype', view: 'far', bias: .02, sd: .05 }],
  ['film hype, near', 'yes', { src: 'film', film: 'hype', view: 'near', bias: .02, sd: .05 }],
  ['film hype, dark and far', 'yes', { src: 'film', film: 'hype', view: 'fardark', bias: .02, sd: .05 }],
  ['film hype, ankles hidden', 'yes', { src: 'film', film: 'hype', view: 'feet', bias: .02, sd: .05 }],
  ['film active (small bounce), 2.3 m', 'yes', { src: 'film', film: 'active', view: 'mid', bias: .02, sd: .05 }],
  ['film active, to the side, 12 pictures/s', 'yes', { src: 'film', film: 'active', view: 'off', bias: .02, sd: .05, fps: 12 }],
  // --- children built on a real tracked standing film ---
  ['child, clean timing', 'yes', { ...kid, bias: 0, sd: .04, amp: 1, leak: .1 }],
  ['child, usual (a bit late, uneven)', 'yes', { ...kid }],
  ['child, usual, dances in the intro too', 'yes', { ...kid, intro: 'dance' }],
  ['child, small and far (0.6)', 'yes', { ...kid, view: 'far' }],
  ['child, near', 'yes', { ...kid, view: 'near' }],
  ['child, to the side', 'yes', { ...kid, view: 'off' }],
  ['child, 12 pictures/s', 'yes', { ...kid, fps: 12 }],
  ['child, 10 pictures/s, 12% lost', 'yes', { ...kid, fps: 10, drop: .12 }],
  ['child, shaky tracker (x2)', 'yes', { ...kid, jit: .02 }],
  ['child, ankles hidden', 'yes', { ...kid, view: 'feet' }],
  ['child, dim room (low confidence)', 'yes', { ...kid, view: 'dark', vis: 'low', jit: .012 }],
  ['child, small moves (half size)', 'yes', { ...kid, amp: .45 }],
  ['child, big moves, loose timing', 'yes', { ...kid, amp: 1.5, sd: .11, leak: .6 }],
  ['child, slow phone (0.2 s late)', 'yes', { ...kid, lat: .20 }],
  ['child, only bounces the knees', 'soft', { ...kid, parts: 'knees' }],
  // --- must not pass ---
  ['film standing (sway)', 'no', { src: 'film', film: 'sway', view: 'mid', tempo: 'own', intro: 'dance' }],
  ['film shifting weight', 'no', { src: 'film', film: 'walk', view: 'mid', tempo: 'own', intro: 'dance' }],
  ['standing, shaky tracker (x2)', 'no', { ...kid, parts: 'none', jit: .02 }],
  ['standing, dark and far', 'no', { ...kid, parts: 'none', view: 'fardark', jit: .01 }],
  ['standing, ankles hidden', 'no', { ...kid, parts: 'none', view: 'feet' }],
  ['standing, dim room, 10 pictures/s', 'no', { ...kid, parts: 'none', view: 'dark', vis: 'low', jit: .012, fps: 10, drop: .1 }],
  ['walking on the spot', 'no', { ...kid, parts: 'walk', amp: 1 }],
  ['arms only', 'no', { ...kid, parts: 'arms', amp: 1 }],
  ['down on the beat', 'no', { ...kid, phase: .5 }],
  ['film hype, down on the beat', 'no', { src: 'film', film: 'hype', view: 'mid', phase: .5, bias: .02, sd: .05 }],
  ['half tempo', 'no', { ...kid, tempo: .5 }],
  ['double tempo', 'no', { ...kid, tempo: 2 }],
  ['only the wrong part', 'no', { ...kid, parts: 'wrong', leak: 0 }],
  ['film hype, her own tempo (not on the beat)', 'no', { src: 'film', film: 'hype', view: 'mid', tempo: 'own' }],
].map(([name, kind, spec], i) => ({ name, kind, spec: { seed: 101 + i * 7, ...spec } }));

async function run(pl, shots) {
  let r_ = null;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(300000);
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  if (OLD) for (const [f, t] of [['uppulse.js', 'text/javascript'], [CFG + '.json', 'application/json']]) await p.route('**/live/' + f, r => r.fulfill({ contentType: t, body: old(f) }));
  await p.goto(`http://127.0.0.1:${PORT}/site/${process.env.PAGE || 'live.html'}?film=1&voice=off&c=${CFG}`);
  await p.waitForFunction('window.ready', null, { timeout: 120000 });
  await p.addStyleTag({ content: '*{transition:none!important}' });
  await p.addScriptTag({ path: path.join(HERE, 'bench_page.js') });
  const s = { ...pl.spec, detlog: !!process.env.DET }, need = [...new Set([`${s.film || 'sway'}-${s.view || 'mid'}`, `sway-${s.view || 'mid'}`])], data = {};
  for (const n of need) data[n] = JSON.parse(fs.readFileSync(path.join(LM, n + '.json'), 'utf8'));
  await p.evaluate('begin(false)'); await p.waitForTimeout(300);
  await p.evaluate(([spec, data, cap]) => {
    const B = window.BP = makeBench(spec, data); __n.fake(B.video, B.landmarker);
    const R0 = __n.renderer.render, dt = 1 / (spec.fps || 30); window.TT = 0; window.EV = []; if (spec.detlog) window.DETLOG = [];
    for (const n of ['lift', 'miss', 'streak', 'step', 'stepdone', 'win']) __n.api.on(n, d => EV.push([+TT.toFixed(2), n, d]));
    window.runTo = to => { __n.renderer.render = () => { }; while (TT < to && P.n !== 'done' && TT < cap) { step(dt); TT += dt; B.tick(); } __n.renderer.render = R0; return P.n === 'done' || TT >= cap; };
  }, [s, data, CAP]);
  let end = false, t = 0, i = 0;
  while (!end) {
    t += shots ? 6 : 9999; end = await p.evaluate(x => runTo(x), t);
    if (shots) { await p.evaluate('BP.paint();step(1/60)'); await p.screenshot({ path: path.join(shots, `${pl.name.replace(/[^a-z0-9]+/gi, '_')}_${String(i++).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 84 }); }
  }
  const r = await p.evaluate(() => ({
    end: +TT.toFixed(1), at: P.n, UP: window.UP || null, steps: window.STEPS || [], counts: (window.COUNTS || []).join(''), notes: window.NOTES || [], calib: window.CALIB || null,
    stuck: BP.stuck, info: BP.info, calls: BP.calls, blank: BP.blank, ev: EV.reduce((a, e) => (a[e[1]] = (a[e[1]] || 0) + 1, a), {}), det: window.DETLOG || null, bop: (window.EXTRA && EXTRA.log || []).filter(x => /enter/.test(x.join(' '))).length
  }));
  r_ = r; r_.errs = errs;
  } finally { await b.close().catch(() => { }); }
  return r_;
}

/* one line of plain facts for a run */
function sum(pl, r) {
  const rounds = r.steps.filter(s => s[1] === 'with' || s[1] === 'alone' || s[1] === 'skip'), pass = rounds.filter(s => s[2] === 'done'), sec = pass.map(s => s[3]).sort((a, b) => a - b);
  const G = (r.counts.match(/G/g) || []).length, N = r.counts.replace(/w/g, '').length;
  return {
    name: pl.name, kind: pl.kind, lifts: rounds.reduce((a, s) => a + (+s[4] || 0), 0), pass: pass.length, of: rounds.length || 12, helped: rounds.filter(s => s[2] === 'helped').length, moved: rounds.filter(s => s[2] === 'moved').length,
    typ: sec.length ? sec[sec.length >> 1] : null, worst: sec.length ? sec[sec.length - 1] : null, longest: rounds.reduce((a, s) => Math.max(a, s[3]), 0),
    per100: N ? Math.round(100 * G / N) : 0, counts: N, stuck: r.stuck, end: r.end, done: r.at === 'done', jam: r.UP && r.UP.jam ? `${r.UP.jam.hits}/${r.UP.jam.counts}` : '', errs: r.errs.length, notes: r.notes.join(',')
  };
}
function table(rows) {
  const L = [], f = (v, n) => String(v ?? '').padEnd(n).slice(0, Math.max(n, String(v ?? '').length));
  const head = k => L.push('', k === 'no' ? '| Must NOT pass | lifts counted | steps passed by mistake (of tried) | lifts per 100 counts | she moved on kindly | game ended at |' : '| Player who does it | lifts counted | steps passed | helped / moved on | seconds per step: usual, longest | game ended at |', '|---|---|---|---|---|---|');
  let last = '';
  for (const r of rows) {
    const k = r.kind === 'no' ? 'no' : 'yes'; if (k !== last) head(last = k);
    const endAt = (r.done ? Math.round(r.end) + ' s' : 'NOT finished (' + Math.round(r.end) + ' s)') + (r.stuck ? `, a grown-up pressed NEXT ${r.stuck}x` : '') + (r.errs ? ' PAGE ERROR' : '');
    if (k === 'no') L.push(`| ${r.name} | ${r.lifts} | ${r.pass + r.helped} of ${r.of} | ${r.per100} | ${r.moved} | ${endAt} |`);
    else L.push(`| ${r.name}${r.kind === 'soft' ? ' (soft pass by design)' : ''} | ${r.lifts} | ${r.pass} of ${r.of} | ${r.helped} / ${r.moved} | ${r.typ ?? '-'}, ${r.longest || '-'} | ${endAt} |`);
  }
  return L.join('\n');
}

(async () => {
  const want = argv.filter(a => !a.startsWith('--')), list = PLAYERS.filter(p => !want.length || want.some(w => p.name.includes(w)));
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const rows = [], raw = {};
  for (const pl of list) {
    const t0 = Date.now(); let r = null;
    for (let n = 0; n < 3 && !r; n++) r = await run(pl, SHOTS).catch(e => (console.log('   run broke, again:', e.message.slice(0, 80)), null));   // the browser can be killed when memory is short
    if (!r) continue; raw[pl.name] = r; const s = sum(pl, r); rows.push(s);
    console.log(`${s.kind.padEnd(4)} ${s.name.padEnd(44)} lifts ${String(s.lifts).padStart(3)} pass ${s.pass}/${s.of} help ${s.helped} moved ${s.moved} typ ${s.typ ?? '-'} long ${s.longest} G% ${s.per100} end ${s.end}${s.done ? '' : ' NOT-DONE'} stuck ${s.stuck} jam ${s.jam}${r.bop != null && process.env.BOP ? ' friend came ' + r.bop + 'x' : ''} ${s.errs ? 'ERR ' + r.errs[0] : ''} [${((Date.now() - t0) / 1000).toFixed(1)}s]`);
    if (process.env.V) console.log('   ', r.steps.map(x => x.join(' ')).join(' | '), '\n   ', r.counts, '\n   ', JSON.stringify(r.calib), r.notes.join(','), JSON.stringify(r.info), JSON.stringify(r.ev), '');
  }
  if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify({ label: LABEL, cfg: CFG, rows, raw }));
  const md = table(rows); if (MD_OUT) fs.writeFileSync(MD_OUT, md + '\n'); else console.log(md);
})();
