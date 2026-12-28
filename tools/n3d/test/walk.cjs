#!/usr/bin/env node
/* PLAY IT LIKE A REAL PERSON (QA lane, 27 Dec 2026): a drawn pretend child in front of a pretend camera walks the whole path, stills every few seconds.
     PORT=8985 node tools/n3d/test/walk.cjs <scene> <page> [WxH]        scenes: well badly nothing nobody away buttons resize finger slow door doorsilent chatall nocam
     PORT=8985 [FPS=20] node tools/n3d/test/walk.cjs clip <page> [WxH] [from s] [seconds]     -> OUT/Nova-<game>.mp4 (page frames, the pretend child in the You box)
   Stills: $OUT/walk/<page>-<size>-<scene>-<nn>-<second>s-<part>.jpg (default OUT=/dev/shm/out/qa). A contact sheet per run: ...-sheet.jpg (needs python3 + Pillow).
   Each run ends with one JSON line: what she said and when, quiet stretches over 8 s, lines on top of each other, things covering each other, red banners, errors. */
const L = require('./lib.cjs'), { GAME } = require('./one.cjs'), { spawnSync } = require('child_process'), fs = require('fs');
const [scene = 'well', c = 't-up', size = '390x844', A4, A5] = process.argv.slice(2), OUT = process.env.OUT || '/dev/shm/out/qa', DIR = OUT + '/walk', port = process.env.PORT || 8985; fs.mkdirSync(DIR, { recursive: true });
try { if (fs.readFileSync((process.env.TMPDIR || '/dev/shm/tmp-qa') + '/walk-skip', 'utf8').split('\n').filter(Boolean).some(l => l.split(' ').every(w => `${scene} ${c} ${size}`.includes(w)))) { console.log('skipped (walk-skip file)'); process.exit(0); } } catch (e) { }
const game = GAME[c] || 'any', tag = `${c}-${size}-${scene}`; let n = 0; const shots = [];
const S = P => ({ P, p: P.p,
  go: (sec, dt) => P.p.evaluate(([s, d]) => QA.run(s, d || 1 / 30), [sec, dt]),
  until: (f, max = 400) => P.p.evaluate(([f, m]) => QA.until(f, m), [typeof f === 'function' ? '(' + f.toString() + ')()' : f, max]),
  async shot(label = '') { const i = await P.p.evaluate('[QA.t, P.n]'), f = `${DIR}/${tag}-${String(n++).padStart(2, '0')}-${Math.round(i[0])}s-${i[1]}${label ? '-' + label : ''}.jpg`; await L.still(P, f); shots.push(f); return f; },
  async film(sec, every, label) { const end = (await P.p.evaluate('QA.t')) + sec; while ((await P.p.evaluate('QA.t')) < end - 1e-3 && (await P.p.evaluate('P.n')) !== 'done') { await this.go(every); await this.shot(label); } },
  click: sel => P.p.evaluate(s => { const e = document.querySelector(s); if (!e) return 'no ' + s; const st = getComputedStyle(e); if (e.hidden || e.disabled || st.display === 'none' || (e.parentNode && e.parentNode.hidden)) return 'hidden ' + s; e.click(); return 'ok'; }, sel),
  info: () => P.p.evaluate(() => ({ t: +QA.t.toFixed(1), part: P.n, seen: __n.pl.seen, src: __n.pl.src, say: document.getElementById('say').style.opacity > 0 ? document.getElementById('say').textContent : '', big: +getComputedStyle(big).opacity > .05 ? big.textContent : '', badge: window.CHAT ? CHAT.state : '', covers: QA.covers(QA.boxes()) })) });
async function end(P, extra = {}) {
  const r = await P.p.evaluate(() => ({ end: +QA.t.toFixed(0), at: P.n, win: QA.count('win'), said: QA.say.map(s => `${s[0].toFixed(0)}:${s[1]}`).join(' '), big: QA.big.map(b => `${b[0].toFixed(0)}:${b[1]}`).join(' | '), quiet: QA.quiets(8), overlaps: QA.overlaps(.3), cov: QA.cov, banners: QA.banners(), chat: window.CHAT ? CHAT.lines.slice(-8) : null, lifts: QA.ev.filter(e => e[1] === 'lift').length, miss: QA.count('miss') }));
  r.errors = P.log.errors.slice(0, 5); r.warns = P.log.warns.slice(0, 3); r.bad = P.log.bad.slice(0, 5); Object.assign(r, extra); console.log(tag, JSON.stringify(r));
  if (shots.length) { const cols = size === '390x844' ? 6 : 3; spawnSync('python3', ['-c', `
import sys,math
from PIL import Image,ImageDraw
F=sys.argv[2:]; cols=int(sys.argv[1]); ims=[Image.open(f) for f in F]; sc=(260/ims[0].width) if ims[0].width<600 else (640/ims[0].width)
ims=[im.resize((int(im.width*sc),int(im.height*sc))) for im in ims]; w,h=ims[0].size; per=cols*(3 if w<300 else 3)
for s in range(0,len(ims),per):
    part=ims[s:s+per]; rows=math.ceil(len(part)/cols); W=Image.new('RGB',(cols*w,rows*(h+16)),'#111'); d=ImageDraw.Draw(W)
    for i,im in enumerate(part):
        x,y=(i%cols)*w,(i//cols)*(h+16); W.paste(im.resize((w,h)),(x,y+16)); d.text((x+3,y+2),F[s+i].split('${scene}-')[-1][:-4][:int(w/6.2)],fill='#fff')
    W.save('${DIR}/${tag}-sheet%d.jpg'%(s//per),quality=78)
`, String(cols), ...shots]); console.log('sheets:', `${DIR}/${tag}-sheet*.jpg`, shots.length, 'stills'); }
  await P.close(); await L.closeBrowser();
}
const cam = (P, how, o = {}) => L.person(P, { game, how, view: o.view || 'mid', fps: o.fps || 18, spec: o.spec });

const SCENES = {
  /* a whole game, played well / badly / standing still / nobody there: a still every few seconds */
  async well(o = {}) { const P = await L.open({ c, size, bot: false, port }), s = S(P); await s.shot('start-screen'); await L.begin(P); await cam(P, o.how || 'good', o); let i = 0; while ((await P.p.evaluate('P.n')) !== 'done' && i++ < 45) { await s.go(o.every || 6, o.dt); await s.shot(); } await end(P); },
  badly() { return SCENES.well({ how: 'bad', every: 9 }); }, nothing() { return SCENES.well({ how: 'still', every: 9 }); }, nobody() { return SCENES.well({ how: 'gone', every: 12 }); },
  desk() { return SCENES.well({ view: game === 'up' ? 'desk' : 'desk2', every: 8 }); }, desknear() { return SCENES.well({ view: 'desk', every: 10 }); },
  /* few pictures a second: the page draws 6 times a second and the camera gives 6 pictures a second */
  slow() { return SCENES.well({ fps: 6, dt: 1 / 6, every: 9 }); },
  /* plays, walks out for 20 s, comes back, plays on */
  async away() { const P = await L.open({ c, size, bot: false, port }), s = S(P); await L.begin(P); await cam(P, 'good'); await s.go(22); await s.shot('playing'); await P.p.evaluate('QA.away = true'); const a0 = await P.p.evaluate('QA.say.length');
    for (let i = 0; i < 4; i++) { await s.go(5); await s.shot('gone'); } const gone = await P.p.evaluate(a => QA.say.slice(a).map(s => s[1]).join(' '), a0), badge = (await s.info()).badge; await P.p.evaluate('QA.away = false'); const b0 = await P.p.evaluate('QA.say.length');
    for (let i = 0; i < 3; i++) { await s.go(3); await s.shot('back'); } const back = await P.p.evaluate(a => QA.say.slice(a).map(s => s[1]).join(' '), b0); await s.until(() => P.n === 'done', 400); await s.shot('end'); await end(P, { saidWhileGone: gone, badgeWhileGone: badge, saidWhenBack: back }); },
  /* Again / Next / Home at odd moments: while she talks, twice in a row, ten times fast, on the last step, after the end */
  async buttons() { const P = await L.open({ c, size, bot: false, port }), s = S(P), log = []; await L.begin(P); await cam(P, 'good'); const B = { again: '#uui button:not(.n), #ui button:not(.n)', next: '#uui button.n, #ui button.n' };
    const press = async (k, why) => { const r = await s.click(B[k].split(', ')[0]) === 'ok' ? 'ok' : await s.click(B[k].split(', ')[1]); const i = await s.info(); log.push(`${i.t}s ${i.part} ${k} (${why}): ${r}`); return r; };
    await s.go(1.5); await press('next', 'during her hello'); await press('again', 'during her hello'); await s.go(1); await s.shot('pressed-in-hello');
    await s.until(() => __n.api.talking && QA.t > 9, 60); await press('again', 'while she talks'); await s.go(.4); await s.shot('again-while-talking'); await s.go(4); await s.shot();
    await press('again', 'twice in a row'); await press('again', 'twice in a row'); await s.go(5); await s.shot('again-twice');
    await press('next', 'while showing'); await s.go(.3); await press('next', 'again 0.3 s later'); await s.go(5); await s.shot('next-twice');
    for (let i = 0; i < 10; i++) { await press('next', 'ten times fast'); await s.go(.15); } await s.go(4); await s.shot('next-x10'); const afterTen = await s.info();
    for (let i = 0; i < 30 && (await P.p.evaluate('P.n')) !== 'done'; i++) { await s.go(3); await press(i % 2 ? 'next' : 'again', 'every 3 s to the end'); if (i % 4 === 0) await s.shot(); }
    await s.until(() => P.n === 'done', 300); await s.go(2); await s.shot('end'); await press('next', 'after the end'); await press('again', 'after the end'); await s.go(3); await s.shot('pressed-after-end');
    await end(P, { presses: log.filter((l, i) => i < 24 || i > log.length - 4), afterTen: afterTen.part }); },
  /* the window changes size in the middle: phone upright -> phone on its side -> laptop -> small -> back */
  async resize() { const P = await L.open({ c, size, bot: false, port }), s = S(P), res = {}; await L.begin(P); await cam(P, 'good'); await s.go(18); await s.shot('before');
    for (const [w, h] of [[844, 390], [1280, 720], [320, 568], [768, 1024], size.split('x').map(Number)]) { await P.p.setViewportSize({ width: w, height: h }); await P.p.waitForTimeout(200); await s.go(7); const f = await s.shot(`${w}x${h}`), i = await s.info(); res[`${w}x${h}`] = i.covers; }
    await s.until(() => P.n === 'done', 400); await end(P, { coversAfterResize: res }); },
  /* no camera: finger mode. The finger moves about, taps what can be tapped */
  async finger() { const P = await L.open({ c, size, bot: false, port }), s = S(P), [w, h] = size.split('x').map(Number); await L.begin(P); await s.go(3); await s.shot('finger-start'); let i = 0;
    while ((await P.p.evaluate('P.n')) !== 'done' && i++ < 40) { for (let k = 0; k < 6; k++) { await P.p.mouse.move(w * (.2 + .6 * ((i * 7 + k * 3) % 10) / 10), h * (.25 + .5 * ((i * 3 + k * 5) % 10) / 10)); await s.go(.6); } if (i % 3 === 0) { await P.p.mouse.click(w / 2, h * .45); } await s.go(4); await s.shot(); }
    await end(P, { src: await P.p.evaluate('__n.pl.src').catch(() => '') }); },
  /* the door: hello, name typed, games, one picked. Then again in silence. */
  async door() { const P = await L.open({ c: 'home', size, bot: false, port }), s = S(P); await s.shot('start-screen'); await L.begin(P); for (let i = 0; i < 3; i++) { await s.go(1.6); await s.shot(); } await P.p.fill('#din', 'Noa'); await s.shot('typing'); await P.p.click('#dok'); for (let i = 0; i < 6; i++) { await s.go(2); await s.shot(); }
    const d = await P.p.evaluate(() => ({ step: DOOR.step, name: DOOR.mem.name, log: DOOR.log.map(e => e.join(' ')).join(' | ') })); await P.p.evaluate(() => { window.__doorGo = u => { window.WENT = u; }; }); await P.p.click('#dgames button[data-g=freeze]'); for (let i = 0; i < 3; i++) { await s.go(1.5); await s.shot('picked'); } await end(P, { door: d, went: await P.p.evaluate('window.WENT || ""') }); },
  async doorsilent() { const P = await L.open({ c: 'home', size, bot: false, port }), s = S(P); await L.begin(P); for (let i = 0; i < 9; i++) { await s.go(8); await s.shot('silent'); } await P.p.click('#dskip'); for (let i = 0; i < 12; i++) { await s.go(8); await s.shot('silent-games'); } const d = await P.p.evaluate(() => ({ step: DOOR.step, log: DOOR.log.map(e => e.join(' ')).join(' | ') })); await end(P, { door: d }); },
  /* every chat button, a still after each, in the middle of the game */
  async chatall() { const P = await L.open({ c, size, bot: false, port }), s = S(P), res = []; await L.begin(P); await cam(P, 'good'); await s.go(c === 'home' ? 6 : 14); await s.click('#copen'); await s.go(.2); await s.shot('chat-open'); res.push(['open', (await s.info()).covers]);
    const btns = await P.p.evaluate(() => [...document.querySelectorAll('#cq button')].map(b => b.dataset.i)); await P.p.evaluate(() => { window.__doorGo = u => { window.WENT = (window.WENT || '') + ' ' + u; }; });
    for (const b of btns) { if (await P.p.evaluate('cbox.hidden')) await s.click('#copen'); await s.click(`#cq button[data-i=${b}]`); await s.go(.5); const f = await s.shot('chat-' + b), i = await s.info(); res.push([b, (await P.p.evaluate('CHAT.lines.slice(-1)[0]')), i.covers.filter(k => /cbox|face/.test(k))]); await s.go(4); }
    for (const t of ['hello nova', 'i dont get it', 'faster!!', 'מה עושים', 'bye', 'asdf', 'up', '<b>x</b>']) { if (await P.p.evaluate('P.n === "done" || cbox.hidden')) break; await P.p.fill('#cin', t); await s.click('#csend'); await s.go(.4); res.push(['typed ' + t, await P.p.evaluate('CHAT.lines.slice(-1)[0]')]); await s.go(3); } await s.shot('chat-typed'); await s.go(6); await s.shot('later');
    await end(P, { chatRuns: res, went: await P.p.evaluate('window.WENT || ""') }); },
  /* the camera is refused: the page's own camera call fails. What does the child see? */
  async nocam() { const P = await L.open({ c, size, bot: false, port, args: ['--use-fake-device-for-media-stream', '--deny-permission-prompts'] }), s = S(P); await s.shot('start-screen'); await P.p.evaluate(() => { begin(true); }); await P.p.waitForTimeout(2500); const a = await P.p.evaluate(() => ({ started: __n.api.started, src: __n.pl.src, go: !document.getElementById('go').hidden, cam: document.getElementById('cam').textContent }));
    for (let i = 0; i < 5; i++) { await s.go(5); await s.shot('refused'); } const i = await s.info(); await end(P, { afterRefusal: a, badge: i.badge, anyWordAboutCamera: await P.p.evaluate(() => /camera/i.test(document.body.innerText) ? document.body.innerText.match(/[^\n]*camera[^\n]*/i)[0] : '') }); },
  /* a short film of the page: frames every 0.1 s of game time, the pretend child in the You box */
  async clip() { const FPS = c === 'home' ? 10 : +(process.env.FPS || 10), from = +(A4 || 20), secs = +(A5 || 15), fd = `${OUT}/frames-${c}`; fs.rmSync(fd, { recursive: true, force: true }); fs.mkdirSync(fd, { recursive: true }); const P = await L.open({ c, size, bot: false, port }), s = S(P); await L.begin(P);
    if (c === 'home') { await s.go(Math.max(0, from)); let k = 0; const fr = async sec => { for (let i = 0; i < sec * 10; i++) { await s.go(.1); await L.still(P, `${fd}/f${String(k++).padStart(4, '0')}.jpg`); } }; await fr(4.5); await P.p.fill('#din', 'Noa'); await fr(.8); await P.p.click('#dok'); await fr(6.2); await P.p.evaluate(() => { window.__doorGo = () => { }; }); await P.p.click('#dgames button[data-g=wave]'); await fr(3.5); }
    else { await cam(P, 'good'); await s.go(from); for (let i = 0; i < secs * FPS; i++) { await s.go(1 / FPS); await L.still(P, `${fd}/f${String(i).padStart(4, '0')}.jpg`); } }
    const name = { 't-up': 'Nova-up', 't-wave': 'Nova-wave', 't-freeze': 'Nova-freeze', 't-energy': 'Nova-energy', home: 'Nova-door' }[c] || 'Nova-' + c, f = `${OUT}/${name}${size === '390x844' ? '' : '-' + size}.mp4`;
    const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', `${fd}/f%04d.jpg`, '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-r', String(Math.max(20, FPS)), f]); console.log('clip', f, r.status === 0 ? 'ok' : String(r.stderr).slice(0, 300)); fs.rmSync(fd, { recursive: true, force: true }); await end(P); },
};
(SCENES[scene] ? SCENES[scene]() : Promise.reject(new Error('no scene ' + scene))).catch(async e => { console.error('WALK CRASH', tag, e); await L.closeBrowser(); process.exit(2); });
