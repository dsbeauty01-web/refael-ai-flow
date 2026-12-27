// Cue lab: pretend players you can SEE, stills of every cue moment, and the distance of every light from the body part it belongs to.
//   NODE_PATH=/opt/npm-tools/node_modules PORT=8984 node tools/n3d/cues/lab.cjs shots <player|all> <out folder> [cfg=t-up]
//   ... lab.cjs timing <player> [cfg]      -> does the closing cue land on the click? how late is the "it counted" flash?
//   ... lab.cjs perf [cfg] [WxH]           -> draw calls and ms a picture
//   ... lab.cjs fall <case|all> <out> [cfg]-> the fallbacks: nobody, dark, too close, too far, left the picture, finger
// One browser at a time. Players are in PLAYERS below; the page side is player.js. Results: <out>/<player>.json + stills; make the sheet with sheet.py.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const HERE = __dirname, PORT = process.env.PORT || 8984, SITE = process.env.SITE || 'site', [cmd = 'shots', a1 = 'all', a2 = '/dev/shm/out/cues/run', a3] = process.argv.slice(2);
const PHONE = [390, 844], LAP = [1280, 720];
const miss = { 'knees': [[1, 'good'], [3, 'down']], 'ribs': [[1, 'good'], [3, 'down']], 'hips': [[2, 'small'], [1, 'late']] };
/* cam = the camera picture; sw = shoulder width as a part of the camera height; shY = where the shoulders are */
const PLAYERS = {
  stand:      { view: PHONE, vw: 480, vh: 640, sw: .100, shY: .54, build: 'adult', note: 'adult standing 2.5 m, phone' },
  far:        { view: PHONE, vw: 480, vh: 640, sw: .060, shY: .50, build: 'adult', note: 'adult far and small (4 m), phone' },
  child:      { view: PHONE, vw: 480, vh: 640, sw: .075, shY: .66, build: 'child', note: 'small child 2.5 m, phone' },
  childFar:   { view: PHONE, vw: 480, vh: 640, sw: .050, shY: .60, build: 'child', note: 'small child far (3.7 m), phone' },
  tall:       { view: PHONE, vw: 480, vh: 640, sw: .125, shY: .47, build: 'adult', note: 'tall adult, fills the phone picture' },
  offL:       { view: PHONE, vw: 480, vh: 640, sw: .095, shY: .54, cx: .27, build: 'adult', note: 'standing, left of the middle' },
  offR:       { view: PHONE, vw: 480, vh: 640, sw: .095, shY: .54, cx: .73, build: 'adult', note: 'standing, right of the middle' },
  lean:       { view: PHONE, vw: 480, vh: 640, sw: .100, shY: .54, lean: .22, build: 'adult', note: 'standing, leaning' },
  desk43:     { view: LAP, vw: 640, vh: 480, sw: .46, shY: .74, vd: 'desk', build: 'adult', note: 'sitting close, laptop camera 4:3' },
  desk169:    { view: LAP, vw: 1280, vh: 720, sw: .46, shY: .74, vd: 'desk', build: 'adult', note: 'sitting close, laptop camera 16:9' },
  deskL:      { view: LAP, vw: 1280, vh: 720, sw: .42, shY: .74, cx: .34, vd: 'desk', build: 'adult', note: 'sitting, left of the middle, 16:9' },
  deskR:      { view: LAP, vw: 640, vh: 480, sw: .42, shY: .74, cx: .68, vd: 'desk', build: 'adult', note: 'sitting, right of the middle, 4:3' },
  deskLean:   { view: LAP, vw: 1280, vh: 720, sw: .44, shY: .74, lean: .16, vd: 'desk', build: 'adult', note: 'sitting, leaning, 16:9' },
  deskChild:  { view: LAP, vw: 1280, vh: 720, sw: .34, shY: .80, vd: 'desk', build: 'child', note: 'small child at the laptop, 16:9' },
  standLap:   { view: LAP, vw: 1280, vh: 720, sw: .170, shY: .30, build: 'adult', note: 'adult standing 2.5 m back from a laptop, 16:9' },
  childLap:   { view: LAP, vw: 640, vh: 480, sw: .125, shY: .50, cx: .62, build: 'child', note: 'child standing back from a laptop, a bit to the side, 4:3' },
};
for (const k in PLAYERS) { const p = PLAYERS[k]; p.plan = miss; if (p.vd) p.vview = "desk"; }
/* extra players, not in 'all': one who stops, and two clean ones for the films */
PLAYERS.deskStop = { ...PLAYERS.desk169, plan: { ribs: [[2, 'good'], [7, 'still']] }, note: 'sitting, stops after two lifts' };
PLAYERS.show = { ...PLAYERS.stand, plan: {}, note: 'adult standing 2.5 m, phone, every lift on the click (for the film)' }; PLAYERS.showDesk = { ...PLAYERS.desk169, plan: {}, note: 'sitting at a laptop, every lift on the click (for the film)' };
const W = '__n.wv', frac = `(${W}.beat-Math.floor(${W}.beat))`, on = `${W}.st.task&&${W}.st.from<1e8`;
const mid = `${frac}>.55&&${frac}<.62`, pm = p => [`p-${p}`, `${on}&&${W}.st.task.parts[0]==='${p}'&&${W}.st.task.parts.length===1&&${W}.st.n>=1&&${mid}`, 0];
const MOMENTS = [
  ['1-countin', `${W}.st.task&&${W}.st.from>1e8&&(document.getElementById('big').textContent==='READY'||${W}.st.cin===2)`, .12],
  ['2-midrise', `${on}&&${mid}`, 0],
  ['3-top', `${on}&&${W}.beat>${W}.st.from+.99&&${frac}<.04`, 0],
  ['4-counted', `${on}&&${W}.st.n>=1&&${W}.clock-${W}.st.flash<.04`, .07],
  ['5-miss', `window.EVL&&EVL.length&&EVL[EVL.length-1][1]==='miss'&&${W}.clock-EVL[EVL.length-1][0]<.05`, .07],
  ['6-near', `${on}&&${W}.clock-${W}.st.near<.04`, .05],
  pm('hips'), pm('ribs'), pm('shoulders'), pm('head'),
  ['7-choose', `!document.getElementById('upick').hidden&&${W}.clock-${W}.st.taskT>1.2`, 0],
  ['9-two', `${on}&&${W}.st.task.parts.length===2&&${W}.st.n>=1&&${mid}`, 0],
  ['a-all', `${on}&&${W}.st.task.parts==='all'&&!${W}.st.jam&&${W}.st.n>=2&&${mid}`, 0],
  ['8-dance', `${W}.st.jam&&${W}.st.jam.counts>=6&&${frac}<.09`, 0],
];
async function open(view, cfg, query = '') {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: view[0], height: view[1] } }), errs = []; p.setDefaultTimeout(300000);
  p.on('pageerror', e => errs.push(e.message.slice(0, 300))); p.on('console', m => m.type() === 'error' && !/GL Driver|404/.test(m.text()) && errs.push(m.text().slice(0, 300)));
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto(`http://127.0.0.1:${PORT}/${SITE}/play.html?film=1&voice=off&c=${cfg}${query}`);
  await p.waitForFunction('window.ready', null, { timeout: 240000 }); await p.addStyleTag({ content: '*{transition:none!important}' });
  await p.addScriptTag({ path: path.join(HERE, 'player.js') }); await p.addScriptTag({ path: path.join(HERE, 'measure.js') });
  return { b, p, errs };
}
async function start(p, spec) {
  await p.evaluate('begin(false)'); await p.waitForTimeout(300);
  await p.evaluate(spec => {
    const s = { ...spec, view: spec.vview || 'full' }, M = window.PLY = makePlayer(s); __n.fake(M.video, { detectForVideo() { const r = M.landmarker.detectForVideo(); M.paint(); return r; } }); M.watch();
    window.TT = 0; window.R0 = __n.renderer.render; window.EVL = []; window.DETLOG = []; window.CUE = {};
    for (const n of ['lift', 'miss', 'near', 'streak', 'step', 'stepdone', 'win', 'cue', 'lost', 'found', 'wave', 'sign']) __n.api.on(n, d => EVL.push([+__n.wv.clock.toFixed(3), n, d && (d.id || d.part || d.k || d.n || ''), d && d.grade || '', +(__n.wv.beat).toFixed(3)]));
    window.runAny = (conds, cap) => { const F = conds.map(c => c && new Function('return ' + c)), T1 = TT + cap; __n.renderer.render = () => { }; let hit = -1;
      while (TT < T1 && P.n !== 'done' && hit < 0) { step(1 / 30); TT += 1 / 30; if (window.AUTO) AUTO(); for (let i = 0; i < F.length; i++) if (F[i] && F[i]()) { hit = i; break; } }
      __n.renderer.render = R0; return hit; };
    window.more = s => { __n.renderer.render = () => { }; for (let i = 0; i < Math.round(s * 60); i++) { step(1 / 60); TT += 1 / 60; } __n.renderer.render = R0; step(1e-4); };
    window.runUntil = (cond, cap, more) => { const f = new Function('return ' + cond), T1 = TT + cap; __n.renderer.render = () => { }; let ok = false;
      while (TT < T1 && P.n !== 'done') { step(1 / 30); TT += 1 / 30; if (window.AUTO) AUTO(); if (f()) { ok = true; break; } }
      if (ok) for (let i = 0; i < Math.round(more * 60); i++) { step(1 / 60); TT += 1 / 60; }
      __n.renderer.render = R0; step(1e-4); return ok; };
  }, spec);
}
const grab = async (p, file) => { await p.screenshot({ path: file + '.jpg', type: 'jpeg', quality: 88 }); const d = await p.evaluate(() => document.getElementById('yc').toDataURL('image/png')); fs.writeFileSync(file + '.you.png', Buffer.from(d.split(',')[1], 'base64')); };

async function shots(name, out, cfg) {
  const spec = PLAYERS[name], { b, p, errs } = await open(spec.view, cfg), res = { player: name, note: spec.note, view: spec.view, cam: [spec.vw, spec.vh], moments: {} };
  try {
    await start(p, spec);
    /* the choose step: the pretend player taps two parts a moment after the still */
    await p.evaluate(() => { window.AUTO = () => { const k = document.getElementById('upick'); if (k && !k.hidden && window.PICKOK && __n.wv.st.picks.length < 2) for (const b of k.querySelectorAll('button')) if (['RIBS', 'SHOULDERS'].includes(b.textContent.trim().split(/\s/)[0]) && !b.classList.contains('on') && b.style.display !== 'none') b.click(); }; });
    const pend = MOMENTS.map(m => m[1]);
    for (;;) {
      const i = await p.evaluate(c => runAny(c, 420), pend); if (i < 0) break;
      const [m, , more] = MOMENTS[i]; pend[i] = null; await p.evaluate(s => more(s), more);
      await grab(p, path.join(out, `${name}_${m}`)); res.moments[m] = await p.evaluate('CUEM.measure()');
      if (m === '7-choose') await p.evaluate('window.PICKOK = true');
    }
    for (const [m] of MOMENTS) if (!res.moments[m]) res.moments[m] = null;
    await p.evaluate(() => runUntil('false', 400, 0));
    Object.assign(res, await p.evaluate(() => ({ end: +TT.toFixed(1), at: P.n, UP: window.UP, notes: (window.NOTES || []).join(','), steps: (window.STEPS || []).map(x => x.slice(0, 5).join(' ')), ev: EVL, det: window.DETLOG.length, counts: (window.COUNTS || []).join(''), early: (window.COUNTS || []).filter(c => c[0] === 'E').length, sure: (window.COUNTS || []).filter(c => c[0] === 'G').length })));
    res.errs = errs;
  } finally { await b.close().catch(() => { }); }
  fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify(res));
  const rows = Object.entries(res.moments).filter(([, v]) => v).map(([m, v]) => m + ' you:' + Object.entries(v.you.lights || {}).map(([k, l]) => `${k} ${l.pct}%`).join(' ') + ' | nova:' + Object.entries(v.nova.lights || {}).map(([k, l]) => `${k} ${l.pct}%`).join(' ') + (v.you.sign ? ' | sign: ' + v.you.sign : ''));
  console.log(`== ${name} (${spec.note}) end ${res.end}s at ${res.at} UP ${JSON.stringify(res.UP)} lifts shown at once ${res.early}, after the sure look ${res.sure} errs ${errs.length ? errs[0] : 0}\n   steps: ${res.steps.join(' | ')}\n   ` + rows.join('\n   ') + '\n   missing: ' + Object.entries(res.moments).filter(([, v]) => !v).map(x => x[0]).join(','));
}

/* does the closing cue land on the click, and how soon after a counted lift does the player see it? stepped at 60 pictures a second */
async function timing(name, cfg) {
  const spec = PLAYERS[name], { b, p, errs } = await open(spec.view, cfg);
  try {
    await start(p, spec);
    await p.evaluate(([c]) => runUntil(c, 150, 0), [`${on}&&${W}.beat>${W}.st.from+.5`]);
    const r = await p.evaluate(() => {
      const g = __n.wv, L = [], dt = 1 / 60; __n.renderer.render = () => { }; let lastN = g.st.total, k0 = Math.floor(g.beat + .02), n0 = EVL.length;
      for (let i = 0; i < 60 * 14 && g.st.task; i++) {
        step(dt); const c = CUEM.rings(), b = g.beat, k = Math.floor(b + .02), ev = EVL.slice(n0).filter(e => e[1] === 'lift' || e[1] === 'near' || e[1] === 'miss'); n0 = EVL.length;
        L.push({ t: g.clock, b, click: k !== k0, you: c.you, nova: c.nova, ev: ev.map(e => e[1])[0] || '', fb: CUEM.flashOn() }); k0 = k;
      }
      __n.renderer.render = R0; return L;
    });
    /* ring: the picture where it is smallest (landed), against the picture of the click */
    const clicks = r.map((x, i) => x.click ? i : -1).filter(i => i > 0), out = { ringYou: [], ringNova: [], fb: [], verdictAfterClick: [] };
    for (const key of ['you', 'nova']) for (const c of clicks) {
      const lo = Math.max(0, c - 30), hi = Math.min(r.length - 1, c + 12); let min = 1e9, j = -1;
      for (let i = lo; i <= hi; i++) if (r[i][key] != null && r[i][key] < min) min = r[i][key];
      for (let i = lo; i <= hi; i++) if (r[i][key] != null && r[i][key] <= min + 1e-6) { j = i; break; }           // the first picture on which the ring is as small as it gets
      if (j >= 0) out[key === 'you' ? 'ringYou' : 'ringNova'].push(j - c);
    }
    r.forEach((x, i) => { if (x.ev === 'lift') { let j = i; while (j < r.length && !r[j].fb) j++; out.fb.push(j - i); out.verdictAfterClick.push(+((x.b - Math.round(x.b - .3)) * (r[1].t - r[0].t) / (r[1].b - r[0].b)).toFixed(3)); } });
    console.log(`timing ${name}: pictures are 1/60 s. ring lands (pictures before(-)/after(+) the click) You ${JSON.stringify(out.ringYou)} Nova ${JSON.stringify(out.ringNova)} | counted lift -> flash on the body (pictures) ${JSON.stringify(out.fb)} | verdict after the click (s) ${JSON.stringify(out.verdictAfterClick)} errs ${errs.length}`);
    return out;
  } finally { await b.close().catch(() => { }); }
}

async function perf(cfg, size) {
  const view = (size || '390x844').split('x').map(Number), { b, p } = await open(view, cfg);
  try {
    await start(p, PLAYERS[view[0] > view[1] ? 'desk43' : 'stand']);
    await p.evaluate(([c]) => runUntil(c, 150, 0), [`${on}&&${W}.st.n>=1`]);
    const r = await p.evaluate(() => { const g = __n.wv, I = __n.renderer.info; let calls = 0, tri = 0, n = 0; const t0 = performance.now(); __n.renderer.render = () => { };
      for (let i = 0; i < 300; i++) step(1 / 30); const ms = (performance.now() - t0) / 300;
      __n.renderer.render = function (...a) { R0.apply(this, a); calls += I.render.calls; tri += I.render.triangles; };        // a picture is several render calls: add them up
      for (let i = 0; i < 5; i++) { step(1 / 30); n++; } __n.renderer.render = R0;
      const y0 = performance.now(), yc = document.getElementById('yc').getContext('2d'); for (let i = 0; i < 300; i++) g.drawYou(yc, PLY.video); const you = (performance.now() - y0) / 300;
      return { calls: calls / n, tri: Math.round(tri / n), msNoDraw: +ms.toFixed(2), youMs: +you.toFixed(3), mods: __n.MODS.length }; });
    console.log('perf', cfg, view.join('x'), JSON.stringify(r)); return r;
  } finally { await b.close().catch(() => { }); }
}

/* fallbacks: what the player sees when the camera cannot do its job */
const FALL = {
  nobody:   { view: PHONE, spec: { ...PLAYERS.stand, gone: [[0, 1e9]] }, at: [9, 30, 60], note: 'camera on, nobody there' },
  left:     { view: PHONE, spec: { ...PLAYERS.stand, gone: [[30, 52]] }, at: [29, 33, 45, 56], note: 'the player walks out for 22 s and comes back' },
  dark:     { view: PHONE, spec: { ...PLAYERS.stand, vis: 'veryDark' }, at: [9, 30], note: 'too dark: the tracker is unsure of everything' },
  dim:      { view: PHONE, spec: { ...PLAYERS.stand, vis: 'dark' }, at: [20, 60], note: 'dim room' },
  close:    { view: PHONE, spec: { ...PLAYERS.stand, sw: .30, shY: .60, vview: 'desk' }, at: [9, 30], note: 'standing too close to the phone: only the top half' },
  tooFar:   { view: PHONE, spec: { ...PLAYERS.stand, sw: .028, shY: .46 }, at: [9, 30], note: 'much too far: a tiny body' },
  noKnees:  { view: PHONE, spec: { ...PLAYERS.stand, sw: .24, shY: .42 }, at: [9, 22, 40], note: 'hips in the picture, knees and feet cut off' },
  desk:     { view: LAP, spec: PLAYERS.desk43, at: [9, 22, 40], note: 'laptop: top half only (desk play)' },
  finger:   { view: PHONE, spec: null, at: [9, 22, 40], note: 'no camera: finger mode' },
};
async function fall(name, out, cfg) {
  const F = FALL[name], { b, p, errs } = await open(F.view, cfg), res = { case: name, note: F.note, at: {} };
  try {
    if (F.spec) await start(p, F.spec);
    else { await p.evaluate('begin(false)'); await p.evaluate(() => { window.TT = 0; window.R0 = __n.renderer.render; window.EVL = []; for (const n of ['lift', 'miss', 'step', 'stepdone', 'win', 'sign', 'lost', 'found']) __n.api.on(n, d => EVL.push([+__n.wv.clock.toFixed(2), n, d && (d.id || d.part || d.k || '')])); window.runUntil = (c, cap) => { const T1 = TT + cap; __n.renderer.render = () => { }; while (TT < T1 && P.n !== 'done') { step(1 / 30); TT += 1 / 30; } __n.renderer.render = R0; step(1e-4); }; }); }
    for (const t of F.at) { await p.evaluate(t => runUntil('false', t - TT, 0), t); await grab(p, path.join(out, `fall_${name}_${t}`)); res.at[t] = await p.evaluate(() => ({ part: P.n, sign: window.CUEM && CUEM.sign(), say: document.getElementById('say').textContent, sayOn: +getComputedStyle(document.getElementById('say')).opacity > .5, big: document.getElementById('big').textContent, task: __n.wv.st.task && (__n.wv.st.task.parts + ' ' + __n.wv.st.task.mode), desk: !!__n.wv.st.desk, src: __n.pl.src, seen: __n.pl.seen })); }
    await p.evaluate(() => runUntil('false', 420 - TT, 0));
    Object.assign(res, await p.evaluate(() => ({ end: +TT.toFixed(1), part: P.n, UP: window.UP, notes: (window.NOTES || []).join(','), steps: (window.STEPS || []).map(x => x.slice(0, 5).join(' ')), ev: EVL.filter(e => e[1] !== 'lift' && e[1] !== 'streak' && e[1] !== 'cue').map(e => e.slice(0, 3).join(' ')).slice(0, 60) })));
    res.errs = errs;
  } finally { await b.close().catch(() => { }); }
  fs.writeFileSync(path.join(out, 'fall_' + name + '.json'), JSON.stringify(res));
  console.log(`== fall ${name} (${F.note}) ends ${res.end}s at "${res.part}" UP ${JSON.stringify(res.UP)} notes ${res.notes} errs ${errs.length ? errs[0] : 0}\n   ` + Object.entries(res.at).map(([t, v]) => `${t}s ${JSON.stringify(v)}`).join('\n   ') + `\n   steps: ${res.steps.join(' | ')}\n   ev: ${(res.ev || []).join(', ')}`);
}

/* a short film from page pictures (the clock is stepped, so it is exact): node lab.cjs clip <player> <out.mp4> [cfg] [seconds=15] ["start test"] */
async function clip(name, out, cfg, secs = 15, from) {
  const spec = PLAYERS[name], { b, p, errs } = await open(spec.view, cfg), dir = out.replace(/\.mp4$/, '') + '_frames'; fs.mkdirSync(dir, { recursive: true });
  try {
    await start(p, spec);
    await p.evaluate(() => { window.AUTO = () => { const k = document.getElementById('upick'); if (k && !k.hidden && __n.wv.st.picks.length < 2 && __n.wv.clock - __n.wv.st.taskT > 1.5) for (const b of k.querySelectorAll('button')) if (['RIBS', 'SHOULDERS'].includes(b.textContent.trim()) && !b.classList.contains('on')) b.click(); }; });
    await p.evaluate(([c]) => runUntil(c, 300, 0), [from || `${W}.st.task&&${W}.st.cin===1`]);
    for (let i = 0; i < secs * 30; i++) { await p.evaluate(() => { step(1 / 30); TT += 1 / 30; if (window.AUTO) AUTO(); }); await p.screenshot({ path: path.join(dir, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 86 }); }
  } finally { await b.close().catch(() => { }); }
  require('child_process').execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${dir}/%04d.jpg -vf "pad=ceil(iw/2)*2:ceil(ih/2)*2" -c:v libx264 -pix_fmt yuv420p -crf 21 ${out}`);
  console.log('clip', out, fs.statSync(out).size, 'bytes, page errors', errs.length);
}

(async () => {
  if (cmd === 'clip') return clip(a1, a2, a3 || 't-up', +(process.argv[6] || 15), process.argv[7]);
  if (cmd === 'shots') { fs.mkdirSync(a2, { recursive: true }); for (const n of a1 === 'all' ? Object.keys(PLAYERS) : a1.split(',')) await shots(n, a2, a3 || 't-up'); }
  else if (cmd === 'timing') for (const n of a1.split(',')) await timing(n, process.argv[4] || 't-up');
  else if (cmd === 'perf') await perf(a1 === 'all' ? 't-up' : a1, process.argv[4]);
  else if (cmd === 'fall') { fs.mkdirSync(a2, { recursive: true }); for (const n of a1 === 'all' ? Object.keys(FALL) : a1.split(',')) await fall(n, a2, a3 || 't-up'); }
})();
module.exports = { PLAYERS };
