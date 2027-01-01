#!/usr/bin/env node
/* WAIT: NOBODY THERE (lane n50, 1 Jan 2027). Pretend children in front of the pretend camera (test/person.js, the page's real camera path), whole games without drawing.
     node tools/n3d/wait/check.cjs                          every page, every child
     node tools/n3d/wait/check.cjs t-freeze stepin leaves   only these pages and children
   Children:  stepin  nobody there, steps in at second 20, plays on        leaves  plays, walks out at second 45, comes back at 65
              gone    plays, walks out at second 45 for good (nothing counted yet: quiet end; something counted: the game's own ending)               coop    is there all the time
              tap     nobody in the picture, a finger taps at second 25    face    only a face in the picture (too close)      still   stands still all the time
   What must be true is written at each check below. One line per case: PASS or FAIL with the reason; exit code 1 on any FAIL. Needs Playwright and three.js (THREE_DIR), no internet. */
const L = require('../test/lib.cjs');
const BASE = ['t-wave3', 't-freeze', 't-up', 't-energy', 't-magic'], NN = ['nn-wave', 'nn-freeze', 'nn-up', 'nn-energy'], KIDS = ['stepin', 'leaves', 'gone', 'coop', 'tap', 'face', 'still'];
const GAME = c => /up$/.test(c) ? 'up' : /freeze$/.test(c) ? 'freeze' : /energy$/.test(c) ? 'energy' : 'any';
/* lines that say "you did it" (the list of test/all.cjs and test/empty.cjs) */
const PRAISE = /^(g_kP|g_hP|g_cP|g_j1|g_j2|g_end|v_1P|v_2P|v_3P|v_end|u_row|u_mix|u_allP|held|r_high|r_low|r_lean|r_fast|a_got|a_end|w3_end_w|w3_end_t|w3_p\w*|z_got|z_b[1-6]|(l_)?e_(got|armsP|bounceP|full|b1)|(l_)?t_(?!other|come|tiny|show|part|stop|dance)\w+|magic_t_\w+|magic_e_(more|same|best|kept))$/;
const args = process.argv.slice(2), pages = args.filter(a => /^(t|nn)-/.test(a)), kids = args.filter(a => KIDS.includes(a)), SIZE = args.find(a => /^\d+x\d+$/.test(a)) || '390x844';
const LIST = []; for (const c of pages.length ? pages : [...BASE, ...NN]) for (const k of kids.length ? kids : c === 't-magic' ? ['gone', 'tap', 'face'] /* the Magic moment loads its pictures while it runs and never ends in a run without drawing (also without this helper): its step-in is checked on the real clock, test/empty.cjs --step 20 */ : BASE.includes(c) ? KIDS : ['stepin', 'gone', 'coop']) LIST.push([c, k]);

async function one(c, kid, port) {
  const P = await L.open({ c, size: SIZE, bot: false, wb: '', port }), p = P.p, why = []; let r = {};
  try {
    await L.begin(P); await L.person(P, { game: GAME(c), how: kid === 'still' ? 'still' : 'good', view: 'mid' });
    await p.evaluate(kid => { const W = window.__W = { ev: [], say: [], win: [], signs: [] }, a = __n.api; a.on('wait', d => W.ev.push([+QA.t.toFixed(2), d.k, d.line || (d.k === 'end' ? d.why : '') || '', d.kind || ''])); a.on('say', d => W.say.push([+QA.t.toFixed(2), d.n, d.by || ''])); a.on('win', () => W.win.push(+QA.t.toFixed(2)));
      if (kid === 'face') { const t = a.tracker, f = t.detectForVideo.bind(t); t.detectForVideo = (v, n) => { const q = f(v, n), k = q.landmarks[0]; if (k) q.landmarks[0] = k.map((o, i) => i > 10 ? { ...o, y: 1.2 + i * .01, visibility: .05 } : { ...o, y: .3 + (o.y - k[0].y) * 3, x: .5 + (o.x - k[0].x) * 3 }); return q; }; }   /* too close: the face fills the picture, the shoulders are under its edge */
      let sf = 0; const t0 = QA.tick; QA.tick = dt => { const s = document.getElementById('wsign'); sf = __n.pl.seen ? sf + dt : 0; if (s && !s.hidden && sf > .45) W.signs.push(+QA.t.toFixed(2)); return t0(dt); }; }, kid);   /* she needs a quarter of a second to be sure that somebody is there */
    const until = (t, cap = 420) => p.evaluate(([t, cap]) => QA.until(() => P.n === 'done' || QA.t >= t, cap), [t, cap]), away = v => p.evaluate(v => { QA.away = v; }, v);
    if (kid === 'stepin') { await away(true); await until(20); await away(false); }
    if (kid === 'leaves') { await until(45); await away(true); await until(65); await away(false); }
    if (kid === 'gone') { await until(45); await away(true); }
    if (kid === 'tap') { await away(true); await until(25); r.tapHeld = await p.evaluate(() => { const h = !!__n.api.held; document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return [h, !!__n.api.held]; }); await until(40); r.after = await p.evaluate(() => ({ held: !!__n.api.held, st: WAIT.st })); }
    if (kid === 'tap') await until(150, 150); else await p.evaluate(c => QA.until(() => P.n === 'done', c), 420);
    Object.assign(r, await p.evaluate(() => ({ end: +QA.t.toFixed(0), at: P.n, ended: WAIT.ended, ...__W, seen: [QA.person.seen, QA.person.calls], banners: QA.banners(), overlaps: QA.overlaps(), go: !document.getElementById('go').hidden, endings: [window.ENDS && ENDS.on, window.BYE && BYE.on].some(Boolean), buttons: [...document.querySelectorAll('#go button')].filter(b => !b.hidden).map(b => b.textContent.trim()) })));
    r.errors = P.log.errors.slice(0, 3); r.bad = P.log.bad.slice(0, 3);
  } catch (e) { why.push('the test did not run: ' + String(e.message).split('\n')[0].slice(0, 160)); } finally { await P.close(); }
  if (!why.length) {
    const ev = r.ev, of = k => ev.filter(e => e[1] === k), game = r.say.filter(s => s[2] !== 'wait'), mine = r.say.filter(s => s[2] === 'wait').map(s => s[1]), first = (k, from = 0) => ev.find(e => e[1] === k && e[0] >= from);
    if (r.errors.length) why.push('console error: ' + r.errors[0]); if (r.bad.length) why.push('a file did not load: ' + r.bad[0]); if (r.banners.length) why.push('red banner: ' + r.banners[0]); if (r.overlaps.length) why.push('two lines at once: ' + r.overlaps[0]);
    if (r.signs.length) why.push(`STEP IN stood on the screen while the child was seen for half a second (at ${r.signs[0]} s, ${r.signs.length} pictures)`);
    const inWait = (a, b) => game.filter(s => s[0] > a + .3 && s[0] < b - .05).map(s => s[1]);   /* game lines while the game should stand still */
    if (kid === 'coop' || kid === 'still' || kid === 'face') { if (ev.length) why.push(`a child who is in the picture (${kid}) was treated as nobody: ${ev.slice(0, 3).map(e => e[0] + ' ' + e[1]).join(', ')}`); if (kid !== 'face' && r.at !== 'done') why.push('STUCK: the game did not end'); if (mine.length) why.push('a waiting line for a child who is there: ' + mine.join(' ')); }
    if (kid === 'stepin') { const g = first('gone'), b = first('back');
      if (!g || g[0] > 20) why.push('nobody was there for 20 s and the game did not wait'); else if (g[3] !== 'start') why.push('the wait at the start was not marked as the start'); if (!of('invite').some(e => e[0] < 20)) why.push('no invitation in 20 s of an empty picture');
      if (!b) why.push('the child stepped in at 20 s and was not greeted'); else { if (b[0] > 21.5) why.push(`greeted late: ${b[0]} s`); if (!mine.includes('wait_there')) why.push('no "There you are!"'); if (g) { const t = inWait(g[0], b[0]); if (t.length) why.push('the game talked to the empty room: ' + t.join(' ')); } if (ev.some(e => e[0] > b[0] + .01)) why.push('waited again although the child stayed: ' + ev.filter(e => e[0] > b[0] + .01).map(e => e[0] + ' ' + e[1]).join(', ')); if (game.filter(s => s[0] > b[0]).length < 3) why.push('the game did not go on after the greeting'); }
      if (r.at !== 'done') why.push('STUCK: the game did not end'); if (r.ended) why.push('the game ended as "nobody" although the child played'); }
    if (kid === 'leaves') { const g = first('gone'), b = g && first('back', g[0]);
      if (ev.some(e => e[0] < 45)) why.push('waited before the child left'); if (!g || g[0] > 65) why.push('the child was away for 20 s and the game did not wait'); else { if (g[3] !== 'mid') why.push('the wait in the middle was marked as the start'); if (!of('invite').length) why.push('no invitation');
        if (!b) why.push('the child came back and was not greeted'); else { if (b[0] > 66.5) why.push(`greeted late: ${b[0]} s`); if (!mine.includes('wait_back')) why.push('no "You\'re back with me!"'); const t = inWait(g[0], b[0]); if (t.length) why.push('the game talked to the empty room: ' + t.join(' ')); } }
      if (r.at !== 'done') why.push('STUCK: the game did not end'); if (r.ended) why.push('the game ended as "nobody" although the child came back'); }
    if (kid === 'gone') { const g = first('gone'), e = first('end');
      if (r.at !== 'done') why.push('STUCK: the game did not end'); else if (g && !e) { /* the game's own end came first (a short game): fine when nothing was praised after he left */ } else if (!g) { if (r.end > 45 + 70) why.push(`the child left at 45 s, the game went on without him until ${r.end} s`); } else { if (of('invite').length !== 3) why.push(`${of('invite').length} invitations, not 3`); if (e[0] - g[0] > 56) why.push(`the wait took ${(e[0] - g[0]).toFixed(0)} s`); if (r.ended !== (e[2] || r.ended) || !/^(nobody|left)$/.test(r.ended)) why.push('not marked as ended with nobody or after leaving: ' + r.ended); /* the button "Play again" is not shown in a run without drawing (the engine's own rule): test/empty.cjs looks for it on the real clock */ if (r.endings && r.ended === 'nobody') why.push('an ending show was played although nothing was counted'); const t = inWait(g[0], e[0]);   /* 'left' = the game had counted something of his before he went: its own ending runs and keeps it */ if (t.length) why.push('the game talked to the empty room: ' + t.join(' ')); }
      const e2 = first('end'), pr = r.say.filter(s => s[0] > 47 && PRAISE.test(s[1]) && !(r.ended === 'left' && e2 && s[0] >= e2[0]) /* the ending's true sentence about what he did */).map(s => s[1]); if (pr.length) why.push('praise after the child had left: ' + [...new Set(pr)].join(' ')); if (r.win.some(t => t > 47)) why.push('a win after the child had left'); }
    if (kid === 'tap') { const g = first('gone'), s = first('skip');
      if (!g || g[0] > 25) why.push('nobody was there for 25 s and the game did not wait'); if (!s) why.push('a tap did not end the wait: somebody could be stuck'); else { if (r.after.held || r.after.st) why.push('the game still stood still 15 s after the tap'); if (ev.some(e => e[0] > s[0] + .01 && e[1] !== 'skip')) why.push('she waited again after the tap, with nobody seen in between'); if (!game.some(x => x[0] > s[0])) why.push('the game did not go on after the tap'); } }
  }
  const t = r.ev ? ` [ends ${r.end} s at "${r.at}"${r.ended ? ', ' + r.ended : ''}; wait: ${r.ev.map(e => e[0] + ' ' + e[1] + (e[2] ? ' ' + e[2] : '')).join(', ') || 'none'}]` : '';
  console.log((why.length ? 'FAIL  ' : 'PASS  ') + `wait · ${c} · ${kid} · ${SIZE}` + (why.length ? ': ' + why.join(' · ') : '') + t); if (process.env.V) console.log(JSON.stringify(r)); return why.length;
}
(async () => { const S = await L.serve(0); let bad = 0; for (const [c, k] of LIST) bad += (await one(c, k, S.port)) ? 1 : 0; await S.close(); await L.closeBrowser(); console.log(bad ? `\nWAIT: ${bad} of ${LIST.length} FAIL` : `\nWAIT: ${LIST.length} of ${LIST.length} pass`); process.exit(bad ? 1 : 0); })().catch(e => { console.error('WAIT CRASH', e); process.exit(2); });
