// THE PROOF RUN of Freeze 3 (copy of ../freeze/prove.cjs for eight freezes, 31 Dec 2026; C=t-freeze for the page itself): 24 pretend players through the page's real camera path, whole games, no drawing. node prove.cjs [word in a player's name ...] [--size 1280x720] [--md out.md]
// Each line: the player, what must happen, what happened (the judge's answer for each of the 8 freezes), PASS or FAIL. Exit code 1 on any FAIL.
// i = held like a stone but not danced: the ice star, never gold · G gold star · s so close (silver) · m moved · - not seen (not counted) · d "dance with me first" (not counted)
const L = require('../test/lib.cjs'), argv = process.argv.slice(2), flag = n => { const i = argv.indexOf('--' + n); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; }, SIZE = flag('size') || '390x844', MD = flag('md'), EXTRA = flag('extra') || '';
const cam = (view, spec) => ({ person: { game: 'freeze', how: 'good', view, fps: spec.fps || 18, spec } });
const PLAYERS = [
  ['dances, then holds still (arms up), phone 2.3 m', cam('mid', { hold: 'bear' }), 'G8'],
  ['dances, then holds the star shape, phone 2.3 m', cam('mid', { hold: 'star' }), 'G8'],
  ['dances, then holds the frog shape, phone 3 m (far away)', cam('far', { hold: 'frog' }), 'G8'],
  ['dances, then holds still, far away (3 m)', cam('far', { hold: 'bear' }), 'G8'],
  ['holds, but stops 0.6 s late', cam('mid', { hold: 'bear', react: .6 }), 'G6+'],
  ['holds, slow phone (10 pictures a second, 1 in 10 lost)', cam('mid', { hold: 'bear', fps: 10, drop: .1 }), 'G6+'],
  ['shaky camera (every point shakes 2% of the shoulder width), holds', cam('mid', { hold: 'bear', jit: .02 }), 'G6+'],
  ['very shaky camera and far away (4%), holds', cam('far', { hold: 'bear', jit: .04 }), 'G6+'],
  ['shaky camera (3%), keeps dancing small', cam('mid', { kind: 'moving', dance: 'active', jit: .03 }), 'G0'],
  ['half in the picture: waist up (laptop, leaning back), holds', cam('desk2', { hold: 'bear' }), 'G6+ close', { stay: true }],
  ['half in the picture: head and chest only (close), holds', cam('desk', { hold: 'bear' }), 'G5+ close', { stay: true }],
  ['keeps dancing big through every freeze', cam('mid', { kind: 'moving', dance: 'hype' }), 'G0 m8'],
  ['keeps dancing small (soft bounce)', cam('mid', { kind: 'moving', dance: 'active' }), 'G0'],
  ['keeps shifting weight (a slow walk on the spot)', cam('mid', { kind: 'moving', dance: 'walk' }), 'G1-'],   // the film has quiet moments: one hold may fall into one
  ['body still, one arm keeps waving (clear wave)', cam('mid', { kind: 'wiggle', hold: 'bear', amp: .6 }), 'G0'],
  ['stands still the whole game, never dances', cam('mid', { hold: 'bear', dance: 'sway' }), 'G0 nopraise'],
  ['walks out of the picture when the music starts', cam('mid', { kind: 'gone' }), 'G0 nopraise gone'],
  ['nobody in front of the camera', { person: { game: 'any', how: 'gone' } }, 'G0 nopraise gone'],
  ['plays 3 freezes, then leaves', cam('mid', { hold: 'bear' }), 'G3 leave', { leaveAfter: 3 }],
  ['no camera, no finger on the screen', { finger: true }, 'G0 nopraise'],
  ['no camera: slides a finger to dance, holds it still in the freezes', { finger: 'plays' }, 'G8'],
  ['no camera: the finger never stops sliding', { finger: 'moves' }, 'G0 nopraise'],
  ["the engine's robot (no camera)", { bot: 'good' }, 'G8'],
  ['live voice on (pretended): the freeze call is a game sound, no recorded praise', { ...cam('mid', { hold: 'bear' }), live: true }, 'G8 sting'],
];
const PRAISE = /^(z_p[123]|z_row|z_ptrick|z_got|z_bst|z_bl)/;
(async () => { const S = await L.serve(0), rows = []; let fails = 0;
  for (const [name, who, must, opt = {}] of PLAYERS) { if (argv.length && !argv.every(w => name.includes(w))) continue;
    const P = await L.open({ c: process.env.C || 't-freeze3', size: SIZE, bot: !!who.bot, wb: who.bot || 'good', port: S.port, extra: EXTRA }); let r;
    try { await L.begin(P, false); await P.p.evaluate(() => { __n.api.fire('name', { name: '', by: 'skip' }); }); if (who.person) await L.person(P, who.person);
      if (who.live) await P.p.evaluate(() => { window.__st = 0; __n.api.on('snd', d => { if (d.n === 'fz_sting' || d.n === 'l_freeze') __st++; }); __n.api.fire('voice', { on: true }); });
      if (opt.stay) await P.p.evaluate('window.__stay = 1');
      if (opt.leaveAfter) { await P.p.evaluate(n => QA.until(() => P.n === 'done' || FZ.holds.filter(Boolean).length >= n, 400, 1 / 30), opt.leaveAfter); await P.p.evaluate('QA.away = true'); }
      if (typeof who.finger === 'string') await P.p.evaluate(how => { window.__fg = () => { if (FZ.phase === 'hold' && how === 'plays') return; const t = QA.t; dispatchEvent(new PointerEvent('pointermove', { clientX: innerWidth * (.5 + .3 * Math.sin(t * 4)), clientY: innerHeight * (.5 + .2 * Math.cos(t * 3)) })); }; }, who.finger);
      await P.p.evaluate('QA.until(() => { if (window.__fg) __fg(); { const k = __n.pl.pts, g = document.getElementById("yc2").getContext("2d"), c = g.__cam, m = g.__m, v = __n.api.vid; if (k && c && m && v && __n.pl.seen) { const vw = v.videoWidth, vh = v.videoHeight, sw = Math.hypot((k[11].x - k[12].x) * vw, (k[11].y - k[12].y) * vh), y0 = c.sy - m.y * c.Hp / c.h, y1 = c.sy + c.Hp + m.y * c.Hp / c.h, x0 = c.sx - m.x * c.Wp / c.w, x1 = c.sx + c.Wp + m.x * c.Wp / c.w, nx = k[0].x * vw, ny = k[0].y * vh; window.__hd = window.__hd || { n: 0, out: 0, blur: 0 }; __hd.n++; if (ny - .6 * sw < y0 - 2 && y0 > 1 || ny + .4 * sw > y1 + 2 && y1 < vh - 1 || nx - .4 * sw < x0 - 2 && x0 > 1 || nx + .4 * sw > x1 + 2 && x1 < vw - 1) __hd.out++; if (y0 < -1 || x0 < -1 || y1 > vh + 1 || x1 > vw + 1) __hd.blur++; } } const b = document.querySelector("#scard:not([hidden]) button:not([hidden])"); if (b && window.__stay) b.click(); return P.n === "done"; }, 420, 1 / 30)');
      r = await P.p.evaluate(() => ({ end: +QA.t.toFixed(0), at: P.n, win: QA.count('win'), holds: FZ.holds.map(h => h ? h.out : '?'), top: FZ.holds.map(h => h ? h.maxE + '/' + h.mean + '/' + h.seen : null), why: FZ.holds.map(h => h && h.why || ''), medal: FZ.end && FZ.end.medal, said: QA.say.map(s => s[1]), notes: FZ.log.filter(e => e.k === 'note').map(e => e.text), own: FZ.own, ice: FZ.log.filter(e => e.k === "ice").map(e => [e.i, e.arms, e.legs, e.body, e.tip]), back: QA.say.some(s => s[1] === 'n_down'), gone: FZ.end && FZ.end.gone, first: (FZ.log.find(e => e.k === 'cut') || {}).t, sting: window.__st || 0, hd: window.__hd || null, banners: QA.banners(), overlaps: QA.overlaps(), cov: Object.keys(QA.cov) }));
      r.errors = P.log.errors.slice(0, 2); } finally { await P.close(); }
    const code = r.holds.map(o => ({ star: 'G', almost: 's', notyet: 'm', skip: '-', nodance: 'd', still: 'i' }[o] || '?')).join(''), G = (code.match(/G/g) || []).length, bad = [], m = /G(\d)([+-]?)/.exec(must), need = +m[1];
    if (m[2] === '+' ? G < need : m[2] === '-' ? G > need : G !== need) bad.push(`gold stars ${G}, must be ${need}${m[2] === '+' ? ' or more' : m[2] === '-' ? ' or fewer' : ''}`); if (/m8/.test(must) && !/^[ms]{8}$/.test(code) || /m8/.test(must) && (code.match(/m/g) || []).length < 7 /* one silver may come: "LEGS FROZEN!" where the film's legs really stood */) bad.push('not every freeze was "moved"'); if (/gone/.test(must) && (code || !r.gone)) bad.push('a freeze was judged although nobody was seen');
    if (/nopraise/.test(must) && r.said.some(n => PRAISE.test(n))) bad.push('praise without a star: ' + r.said.filter(n => PRAISE.test(n))); if (/close/.test(must) && +SIZE.split('x')[0] < +SIZE.split('x')[1] && !r.back) bad.push('was not asked to step back'); if (/sting/.test(must) && !(r.sting >= 7 && !r.said.includes('freeze') && !r.said.some(n => PRAISE.test(n)))) bad.push(`live voice: ${r.sting} freeze calls, said ${r.said.join(' ')}`); if (/leave/.test(must) && !(/^GGG-?$/.test(code) && r.gone)) bad.push('after leaving: ' + code);
    if (r.at !== 'done') bad.push('STUCK in ' + r.at); if (r.holds.length !== 8 && !/gone|leave/.test(must)) bad.push('only ' + r.holds.length + ' freezes'); if (G > 0 !== !!r.win) bad.push('win ' + r.win + ' with ' + G + ' stars'); if (r.errors.length) bad.push('error ' + r.errors[0]); if (r.banners.length) bad.push('red banner ' + r.banners[0]); if (r.overlaps.length) bad.push('two lines at once'); r.cov = r.cov.filter(k => !(/close/.test(must) && /button (AGAIN|NEXT) over the player/.test(k)));   /* so close that he fills the picture: the two round buttons lie on his sleeves, never on his face */ if (r.hd && r.hd.out) bad.push(`the picture cut his head ${r.hd.out} of ${r.hd.n} times`); if (r.hd && r.hd.blur) bad.push(`the camera picture did not fill his side ${r.hd.blur} of ${r.hd.n} times`); r.cov = r.cov.filter(k => k !== 'the player off the screen'); /* [n38] his picture always fills his side, so a close player's elbows or feet may go past the edge; his head never may: checked above, every step */ if (r.cov.length) bad.push('layout: ' + r.cov.slice(0, 3).join(', '));
    if (bad.length) fails++; rows.push([name, code, r.medal || 'no medal', r.end, bad]); console.log((bad.length ? 'FAIL' : 'PASS'), name.padEnd(58), code, (r.medal || 'no medal').padEnd(9), `ends ${r.end} s, first freeze ${r.first} s`, r.said.filter(n => !/^(hello2?|music|freeze)$/.test(n)).join(' '), bad.length ? ' <- ' + bad.join('; ') : '', r.hd ? `head checked ${r.hd.n}x` : '', process.env.WHY ? JSON.stringify(r.top) + JSON.stringify(r.why) + JSON.stringify(r.notes) + r.own + JSON.stringify(r.ice) : '');
  }
  if (MD) L.fs.writeFileSync(MD, ['| Player | 8 freezes | Medal | Ends | |', '|---|---|---|---|---|', ...rows.map(r => `| ${r[0]} | \`${r[1]}\` | ${r[2]} | ${r[3]} s | ${r[4].length ? 'FAIL: ' + r[4].join('; ') : 'pass'} |`)].join('\n') + '\n');
  console.log(`${rows.length - fails} of ${rows.length} pass  (${SIZE})`); await L.closeBrowser(); await S.close(); process.exit(fails ? 1 : 0); })().catch(e => { console.error(e); process.exit(2); });
