#!/usr/bin/env node
/* Proof that the page t-up-talk, as shipped (no voice address), is the page t-up plus ONE line for grown-ups.
   Both pages are opened on play.html with the robot player and a fixed random seed, stepped through the same 120 pictures,
   and compared: the picture of the start screen, the picture after 4 s of the game, every recorded line that started, the game part,
   the parts on the screen, what is kept on the phone, and every camera, microphone or network door.
   Run:  NODE_PATH=/opt/npm-tools/node_modules PORT=8992 node tools/n3d/brain/same.cjs      Out: $OUT/same-*.png, same-result.json */
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const PORT = process.env.PORT || 8992, OUT = process.env.OUT || '/dev/shm/out/brain', FRAMES = +(process.env.FRAMES || 120); fs.mkdirSync(OUT, { recursive: true });
function init() {
  let a = 20261227; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  window.__doors = []; const md = navigator.mediaDevices; if (md && md.getUserMedia) { const r = md.getUserMedia.bind(md); md.getUserMedia = c => { __doors.push('getUserMedia'); return r(c); }; }
  for (const k of ['WebSocket', 'RTCPeerConnection', 'EventSource', 'MediaRecorder']) { const K = window[k]; if (K) window[k] = new Proxy(K, { construct(t, a) { __doors.push(k); return new t(...a); } }); }
}
async function one(name) {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }), p = await ctx.newPage(), req = [], errs = []; p.setDefaultTimeout(300000);
  p.on('pageerror', e => errs.push(e.message)); p.on('request', r => req.push(r.url().replace(/^https?:\/\/[^/]+/, '').replace(/\?.*$/, '')));
  await p.addInitScript(init);
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.route('**/npm/@mediapipe/**', r => r.abort());
  await p.goto(`http://127.0.0.1:${PORT}/site/play.html?c=${name}&film=1&bot=1`); await p.waitForFunction('window.ready === true', null, { timeout: 300000 });
  await p.addStyleTag({ content: '*{transition:none!important}' });   /* both pages alike: fades run in real time and would make two stills differ by chance */
  const s0 = path.join(OUT, `same-${name}-start.png`), s1 = path.join(OUT, `same-${name}-game.png`); await p.screenshot({ path: s0 });
  const start = await p.evaluate(() => ({ go: [...document.getElementById('go').children].map(e => e.tagName + '#' + e.id + (e.hidden ? ':hidden' : '')), goBox: ['cam', 'nocam'].map(i => { const r = document.getElementById(i).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(','); }), line: (document.getElementById('boff') || {}).textContent || '', lineBox: document.getElementById('boff') ? (r => [r.x, r.y, r.width, r.height].map(Math.round))(document.getElementById('boff').getBoundingClientRect()) : null }));
  await p.evaluate(() => begin(false)); await p.waitForFunction('__n.api.started', null, { timeout: 60000 });
  await p.evaluate(n => { for (let i = 0; i < n; i++) step(1 / 30); }, FRAMES); await new Promise(r => setTimeout(r, 1200));   /* the caption and the camera tile fade in real time (CSS): let them finish */
  await p.screenshot({ path: s1 });
  const st = await p.evaluate(() => ({ lines: window.LOG.map(l => l.join(' ')), part: P.n + ' ' + P.i, clock: +__n.now.toFixed(3), body: [...document.body.children].map(e => e.tagName + '#' + e.id + (e.hidden ? ':hidden' : '')), shown: [...document.querySelectorAll('body > *')].filter(e => e.id && e.id[0] === 'b' && e.id !== 'big' && !e.hidden && getComputedStyle(e).display !== 'none').map(e => e.id), kept: Object.keys(localStorage).sort(), doors: window.__doors, mods: __n.MODS.map(m => Object.keys(m).sort().join('+')), say: document.getElementById('say').textContent, brain: window.__brain ? { off: !!__brain.off, mode: __brain.S.mode } : null }));
  await b.close(); return { name, s0, s1, start, st, req: [...new Set(req)].sort(), errs };
}
(async () => {
  const A = await one('t-up'), B = await one('t-up-talk'), R = { checks: [] }, check = (n, ok, d = '') => { R.checks.push({ name: n, ok: !!ok, detail: String(d) }); console.log((ok ? 'PASS  ' : 'FAIL  ') + n + (d !== '' ? '   [' + d + ']' : '')); };
  const diff = (a, b, box) => JSON.parse(execFileSync('python3', ['-I', '-c', `
import sys, json
from PIL import Image, ImageChops
a = Image.open(sys.argv[1]).convert('RGB'); b = Image.open(sys.argv[2]).convert('RGB'); d = ImageChops.difference(a, b); bb = d.getbbox()
box = json.loads(sys.argv[3]); out = 0
if bb:
    px = d.load()
    for y in range(bb[1], bb[3]):
        for x in range(bb[0], bb[2]):
            if max(px[x, y]) > 8:
                if not (box and box[0] - 1 <= x <= box[0] + box[2] + 1 and box[1] - 1 <= y <= box[1] + box[3] + 1): out += 1
print(json.dumps({'bbox': bb, 'outside': out}))`, a, b, JSON.stringify(box || null)]).toString());
  const d0 = diff(A.s0, B.s0, B.start.lineBox), d1 = diff(A.s1, B.s1, null);
  check('t-up-talk has the one line for grown-ups on the start screen, t-up has none', /live voice is off/i.test(B.start.line) && !A.start.line, B.start.line);
  check('start screen: the two pictures differ only inside the box of that line', d0.outside === 0 && d0.bbox, `changed area ${JSON.stringify(d0.bbox)}, line box ${JSON.stringify(B.start.lineBox)}, changed pixels outside it ${d0.outside}`);
  check('start buttons sit at the same place', A.start.goBox.join(' ') === B.start.goBox.join(' '), A.start.goBox.join(' '));
  check(`after ${FRAMES} pictures of the game the two screens are the same picture`, d1.outside === 0, `pixels that differ: ${d1.outside}${d1.bbox ? ', area ' + JSON.stringify(d1.bbox) : ''}`);
  check('the same recorded lines and sounds started at the same times', A.st.lines.length > 0 && A.st.lines.join('|') === B.st.lines.join('|'), `${A.st.lines.length} sounds: ${A.st.lines.slice(0, 6).join(' · ')}`);
  check('same game part, same clock, same words on the screen', A.st.part === B.st.part && A.st.clock === B.st.clock && A.st.say === B.st.say, `${B.st.part} at ${B.st.clock} s`);
  check('no badge, no button, no banner from the brain on the screen', B.st.shown.length === 0 && A.st.shown.length === 0, B.st.shown.join(','));
  check('nothing new is kept on the phone', A.st.kept.join() === B.st.kept.join(), 'keys: ' + (B.st.kept.join(', ') || 'none'));
  check('no microphone, no socket, no other door opened on either page', A.st.doors.length === 0 && B.st.doors.length === 0, 'opened: ' + (B.st.doors.join(',') || 'none'));
  const extra = B.req.filter(u => !A.req.includes(u)), gone = A.req.filter(u => !B.req.includes(u));
  check('the only extra files loaded are the page json and the brain add-on', extra.sort().join() === '/site/live/mods/brain.js,/site/live/t-up-talk.json' && gone.join() === '/site/live/t-up.json', 'extra: ' + extra.join(', '));
  check('the brain add-on adds no per-picture work when it is off', B.st.mods.length === A.st.mods.length + 1 && B.st.mods[B.st.mods.length - 1] === '' && B.st.brain && B.st.brain.off, 'hooks of the last add-on: "' + B.st.mods[B.st.mods.length - 1] + '"');
  check('no page errors', A.errs.length === 0 && B.errs.length === 0, [...A.errs, ...B.errs].join(' | '));
  /* the files themselves: t-up.json and engine.js are byte for byte what the joined branch has */
  try { const g = a => execFileSync('git', a, { cwd: path.join(__dirname, '../../..') }).toString().trim(), base = process.env.BASE || 'fe75e77'; const ch = g(['diff', '--name-only', base, '--', 'public/n3d/live/t-up.json', 'public/n3d/live/engine.js', 'public/n3d/play.html', 'public/n3d/live.html', 'public/n3d/live/uppulse.js', 'public/n3d/live/mods/guard.js', 'public/n3d/live/mods/look.js', 'public/n3d/live/mods/fx.js', 'public/n3d/live/mods/extra.js']);
    check('t-up.json, engine.js, play.html, the game and the other add-ons are unchanged since the joined branch (' + base + ')', ch === '', ch || 'no file differs'); } catch (e) { check('git comparison ran', false, e.message); }
  const j = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../public/n3d/live/t-up.json'), 'utf8')), k = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../public/n3d/live/t-up-talk.json'), 'utf8')), kb = k.brain; delete k.brain; k.mods = k.mods.filter(m => m !== 'brain');
  check('t-up-talk.json is t-up.json plus "brain" in mods and an empty "brain" block', JSON.stringify(j) === JSON.stringify(k) && kb && !kb.agentId && !kb.signedUrl, JSON.stringify(kb));
  const bad = R.checks.filter(c => !c.ok); R.summary = { passed: R.checks.length - bad.length, failed: bad.length, when: new Date().toISOString() }; R.stills = [A.s0, B.s0, A.s1, B.s1];
  fs.writeFileSync(path.join(OUT, 'same-result.json'), JSON.stringify(R, null, 1)); fs.writeFileSync(path.join(OUT, 'same-log.txt'), R.checks.map(c => (c.ok ? 'PASS  ' : 'FAIL  ') + c.name + (c.detail ? '   [' + c.detail + ']' : '')).join('\n') + `\n== ${R.summary.passed} passed, ${R.summary.failed} failed ==\n`);
  console.log(`== ${R.summary.passed} passed, ${R.summary.failed} failed ==`); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
